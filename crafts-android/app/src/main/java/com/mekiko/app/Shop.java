package com.mekiko.app;

import android.content.Context;
import android.content.SharedPreferences;

import com.android.billingclient.api.AcknowledgePurchaseParams;
import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClient.BillingResponseCode;
import com.android.billingclient.api.BillingClient.ProductType;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.PendingPurchasesParams;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.android.billingclient.api.QueryPurchasesParams;

import org.json.JSONArray;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Google Play purchases. Google keeps what the account bought, so a new phone gets it back by itself.
 * Products (one-time, never consumed): no_ads and pattern_&lt;id&gt; (list: node crafts-android/products.cjs).
 */
class Shop {
    private final MainActivity app;
    private final BillingClient play;
    private final Map<String, ProductDetails> known = new ConcurrentHashMap<>();
    private volatile boolean started;

    Shop(MainActivity a) {
        app = a;
        play = BillingClient.newBuilder(a).enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build()).enableAutoServiceReconnection().setListener((r, list) -> {
            int c = r.getResponseCode();
            if (c == BillingResponseCode.OK || c == BillingResponseCode.ITEM_ALREADY_OWNED) refresh();
            else say(c == BillingResponseCode.USER_CANCELED || c == BillingResponseCode.ERROR ? "buyFail" : "noPlay");
            if (c == BillingResponseCode.OK && list != null) for (Purchase p : list) if (p.getPurchaseState() == Purchase.PurchaseState.PENDING) say("buyWait");
        }).build();
    }

    // The store's reviewers cannot buy anything, so one secret code opens everything. The app holds only its SHA-256 (reviewHash in
    // keystore.properties). The hash is remembered, not a yes: a new code in a later version ends the old one.
    private SharedPreferences prefs() { return app.getSharedPreferences("shop", Context.MODE_PRIVATE); }
    private boolean reviewed() { String h = app.getString(R.string.review_hash); return !h.isEmpty() && h.equals(prefs().getString("review", "")); }
    boolean review(String code) {
        try {
            StringBuilder h = new StringBuilder();
            for (byte b : MessageDigest.getInstance("SHA-256").digest(code.trim().toUpperCase(Locale.ROOT).getBytes(StandardCharsets.UTF_8))) h.append(String.format(Locale.ROOT, "%02x", b));
            if (!h.toString().equals(app.getString(R.string.review_hash))) return false;
            prefs().edit().putString("review", h.toString()).apply();
            refresh();
            return true;
        } catch (NoSuchAlgorithmException e) { return false; }
    }

    void start() { started = true; refresh(); want("no_ads"); }
    void close() { play.endConnection(); }
    private void say(String k) { app.js("CRAFTS.playSay('" + k + "')"); }

    // one connection attempt at a time; whoever asks meanwhile waits for the same answer
    private final List<Runnable[]> waiting = new ArrayList<>();
    private void connect(Runnable then, Runnable failed) {
        if (play.isReady()) { then.run(); return; }
        synchronized (waiting) { waiting.add(new Runnable[]{then, failed}); if (waiting.size() > 1) return; }
        play.startConnection(new BillingClientStateListener() {
            @Override public void onBillingSetupFinished(BillingResult r) { answer(r.getResponseCode() == BillingResponseCode.OK ? 0 : 1); }
            @Override public void onBillingServiceDisconnected() { answer(1); }
        });
    }
    private void answer(int which) {
        List<Runnable[]> all;
        synchronized (waiting) { all = new ArrayList<>(waiting); waiting.clear(); }
        for (Runnable[] w : all) w[which].run();
    }

    /** Tells the page everything this Google account owns. When Play does not answer, nothing changes. */
    void refresh() {
        if (started && reviewed()) { app.setAdFree(true); app.js("CRAFTS.playOwned(['all'])"); return; }
        if (started) connect(this::read, () -> { });
    }
    private void read() {
        play.queryPurchasesAsync(QueryPurchasesParams.newBuilder().setProductType(ProductType.INAPP).build(), (r, list) -> {
            if (r.getResponseCode() != BillingResponseCode.OK) return;
            JSONArray own = new JSONArray();
            boolean clean = false;
            for (Purchase p : list) {
                if (p.getPurchaseState() != Purchase.PurchaseState.PURCHASED) continue;
                for (String id : p.getProducts()) { own.put(id); clean |= id.equals("no_ads"); }
                // Google gives the money back after three days when a purchase is not acknowledged
                if (!p.isAcknowledged()) play.acknowledgePurchase(AcknowledgePurchaseParams.newBuilder().setPurchaseToken(p.getPurchaseToken()).build(), x -> { });
            }
            app.setAdFree(clean);
            app.js("CRAFTS.playOwned(" + own + ")");
        });
    }

    String price(String id) {
        ProductDetails d = known.get(id);
        ProductDetails.OneTimePurchaseOfferDetails o = d == null ? null : d.getOneTimePurchaseOfferDetails();
        return o == null ? "" : o.getFormattedPrice();
    }

    void want(String id) { if (!known.containsKey(id)) find(id, () -> app.js("CRAFTS.playPrices()"), () -> { }); }

    private void find(String id, Runnable then, Runnable failed) {
        if (known.containsKey(id)) { then.run(); return; }
        connect(() -> play.queryProductDetailsAsync(QueryProductDetailsParams.newBuilder().setProductList(List.of(
            QueryProductDetailsParams.Product.newBuilder().setProductId(id).setProductType(ProductType.INAPP).build())).build(), (r, res) -> {
                for (ProductDetails d : res.getProductDetailsList()) known.put(d.getProductId(), d);
                (known.containsKey(id) ? then : failed).run();
            }), failed);
    }

    void buy(String id) {
        find(id, () -> app.runOnUiThread(() -> {
            BillingFlowParams.ProductDetailsParams.Builder p = BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(known.get(id));
            BillingResult r = play.launchBillingFlow(app, BillingFlowParams.newBuilder().setProductDetailsParamsList(List.of(p.build())).build());
            if (r.getResponseCode() != BillingResponseCode.OK && r.getResponseCode() != BillingResponseCode.ITEM_ALREADY_OWNED) say("noPlay");
        }), () -> say("noPlay"));
    }
}
