package com.mekiko.app;

import com.google.android.gms.ads.LoadAdError;
import com.google.android.gms.ads.AdListener;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.print.PrintAttributes;
import android.print.PrintManager;
import androidx.core.content.FileProvider;
import android.app.AlertDialog;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ClipData;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.util.Base64;
import android.view.Gravity;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.window.OnBackInvokedDispatcher;

import com.google.android.gms.ads.AdRequest;
import com.google.android.gms.ads.AdSize;
import com.google.android.gms.ads.AdView;
import com.google.android.gms.ads.MobileAds;
import com.google.android.ump.ConsentInformation;
import com.google.android.ump.ConsentRequestParameters;
import com.google.android.ump.UserMessagingPlatform;

import org.json.JSONException;
import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** One screen: a banner, the web page from the app's own files, a banner. No server: work stays on the phone and in the user's Google backup. */
public class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net", HOME = "https://" + HOST + "/app/index.html";
    private static final int OPEN = 1, SAVE = 2, ASK_NOTES = 3, ASK_MIC = 4;
    static volatile boolean visible;

    private WebView web;
    private Shop shop;
    private Voice voice;
    private String micLang;
    private FrameLayout top, bottom;
    private final List<AdView> ads = new ArrayList<>();
    private boolean adsStarted, adFree, typing, busy, topFull, bottomFull;
    private volatile String go = "";
    private boolean pageReady;
    private volatile boolean adOptions;
    private ConsentInformation consent;
    private ValueCallback<Uri[]> chooser;
    private FileOutputStream autoOut, saveOut;
    private String saveName;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        adFree = getPreferences(MODE_PRIVATE).getBoolean("adFree", false);
        if (state == null) follow(getIntent());
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        top = slot();
        bottom = slot();
        int gap = Math.round(8 * getResources().getDisplayMetrics().density);
        top.setPadding(0, 0, 0, gap);
        bottom.setPadding(0, gap, 0, 0);
        root.addView(top);
        web = new WebView(this);
        root.addView(web, new LinearLayout.LayoutParams(-1, 0, 1));
        root.addView(bottom);
        root.setOnApplyWindowInsetsListener((v, in) -> {
            if (Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets i = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(i.left, i.top, i.right, i.bottom);
                typing = in.isVisible(WindowInsets.Type.ime());
                showAds();
            } else v.setPadding(in.getSystemWindowInsetLeft(), in.getSystemWindowInsetTop(), in.getSystemWindowInsetRight(), in.getSystemWindowInsetBottom());
            return in;
        });
        setContentView(root);

        shop = new Shop(this);
        voice = new Voice(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        web.addJavascriptInterface(new Bridge(), "CraftsNative");
        web.setWebViewClient(new Pages());
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> done, FileChooserParams p) { return choose(done, p); }
        });
        if ((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0) WebView.setWebContentsDebuggingEnabled(true);
        web.loadUrl(HOME);
        oldWeb();
        if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::back);
        if (!adFree) askConsent();
    }

    /** A tap on a reminder: the page opens what the reminder was about, as soon as it is loaded. */
    private void follow(Intent i) { String g = i == null || (i.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0 ? null : i.getStringExtra("go"); if (g != null) { i.removeExtra("go"); go = g; if (pageReady) sendGo(); } }
    private void sendGo() { if (!go.isEmpty()) { js("CRAFTS.follow(" + JSONObject.quote(go) + ")"); go = ""; } }
    @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); follow(i); }
    @Override public void onRequestPermissionsResult(int code, String[] names, int[] answers) { super.onRequestPermissionsResult(code, names, answers); if (code == ASK_NOTES) js("CRAFTS.notesAnswer()"); if (code == ASK_MIC) { if (answers.length > 0 && answers[0] == PackageManager.PERMISSION_GRANTED) voice.listen(micLang); else js("CRAFTS.noEar()"); } }

    /** The page needs a web component from 2023 or newer; an older one would show a broken page without a word. */
    private void oldWeb() {
        PackageInfo p = Build.VERSION.SDK_INT >= 26 ? WebView.getCurrentWebViewPackage() : null;
        int v = 111;
        try { if (p != null) v = Integer.parseInt(p.versionName.split("\\.")[0]); } catch (RuntimeException ignored) { }
        if (v >= 111) return;
        new AlertDialog.Builder(this).setMessage(R.string.old_web).setPositiveButton("Google Play", (d, w) -> {
            try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("https://play.google.com/store/apps/details?id=" + p.packageName))); } catch (RuntimeException ignored) { }
        }).setNegativeButton(android.R.string.cancel, null).show();
    }

    private FrameLayout slot() { FrameLayout f = new FrameLayout(this); f.setVisibility(View.GONE); return f; }

    void js(String code) { runOnUiThread(() -> { if (web != null) web.evaluateJavascript(code, null); }); }

    /** The page closes its own window or screen first; when nothing is left to close, the app goes to the background. */
    private void back() { web.evaluateJavascript("!!(window.CRAFTS&&CRAFTS.back&&CRAFTS.back())", r -> { if (!"true".equals(r)) moveTaskToBack(true); }); }
    // Android 12 and older; newer phones use the callback registered in onCreate
    @SuppressLint("GestureBackNavigation") @SuppressWarnings("deprecation") @Override public void onBackPressed() { back(); }

    @Override protected void onResume() { super.onResume(); visible = true; web.onResume(); js("window.CRAFTS&&CRAFTS.fromWidget&&CRAFTS.fromWidget()"); shop.refresh(); for (AdView a : ads) a.resume(); }
    @Override protected void onPause() { visible = false; voice.rest(); for (AdView a : ads) a.pause(); super.onPause(); }
    @Override protected void onDestroy() { for (AdView a : ads) a.destroy(); shop.close(); voice.close(); WebView w = web; web = null; w.destroy(); super.onDestroy(); }

    // ---- the page comes from the app itself; every other address opens in the browser
    private class Pages extends WebViewClient {
        @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            if (!HOST.equals(u.getHost())) return null;
            String path = u.getPath() == null ? "" : u.getPath();
            try {
                if (path.equals("/app/auto/backup.bin")) return reply("application/octet-stream", new FileInputStream(auto("backup.bin")));
                if (path.startsWith("/app/") && !path.contains("..")) return reply(mime(path), getAssets().open("www/" + path.substring(5)));
            } catch (IOException ignored) { }
            return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", new HashMap<>(), new ByteArrayInputStream(new byte[0]));
        }
        @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            if (HOST.equals(r.getUrl().getHost())) return false;
            try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); } catch (RuntimeException ignored) { }
            return true;
        }
        @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { recreate(); return true; }
    }
    private static WebResourceResponse reply(String type, InputStream in) {
        Map<String, String> h = new HashMap<>();
        h.put("Cache-Control", "no-store");
        return new WebResourceResponse(type, type.startsWith("text/") ? "utf-8" : null, 200, "OK", h, in);
    }
    private static String mime(String p) {
        if (p.endsWith(".html")) return "text/html";
        if (p.endsWith(".js")) return "text/javascript";
        if (p.endsWith(".css")) return "text/css";
        if (p.endsWith(".webp")) return "image/webp";
        if (p.endsWith(".woff2")) return "font/woff2";
        if (p.endsWith(".json")) return "application/json";
        if (p.endsWith(".svg")) return "image/svg+xml";
        if (p.endsWith(".webmanifest")) return "application/manifest+json";
        return "application/octet-stream";
    }

    // ---- choosing and saving files
    private boolean choose(ValueCallback<Uri[]> done, WebChromeClient.FileChooserParams p) {
        if (chooser != null) chooser.onReceiveValue(null);
        chooser = done;
        List<String> types = new ArrayList<>();
        for (String a : p.getAcceptTypes()) for (String t : a.split(",")) if (t.contains("/")) types.add(t.trim());
        Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType(types.size() == 1 ? types.get(0) : "*/*");
        if (types.size() > 1) i.putExtra(Intent.EXTRA_MIME_TYPES, types.toArray(new String[0]));
        i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, p.getMode() == WebChromeClient.FileChooserParams.MODE_OPEN_MULTIPLE);
        try { startActivityForResult(i, OPEN); } catch (RuntimeException e) { chooser = null; return false; }
        return true;
    }
    @Override protected void onActivityResult(int code, int result, Intent data) {
        super.onActivityResult(code, result, data);
        if (code == OPEN && chooser != null) {
            List<Uri> out = new ArrayList<>();
            if (result == RESULT_OK && data != null) {
                ClipData c = data.getClipData();
                if (c != null) for (int i = 0; i < c.getItemCount(); i++) out.add(c.getItemAt(i).getUri());
                else if (data.getData() != null) out.add(data.getData());
            }
            chooser.onReceiveValue(out.isEmpty() ? null : out.toArray(new Uri[0]));
            chooser = null;
        }
        if (code == SAVE) {
            Uri to = result == RESULT_OK && data != null ? data.getData() : null;
            File from = new File(getCacheDir(), "save.tmp");
            new Thread(() -> {
                boolean ok = false;
                if (to != null) try (InputStream in = new FileInputStream(from); OutputStream os = getContentResolver().openOutputStream(to, "wt")) {
                    byte[] b = new byte[65536];
                    for (int n; (n = in.read(b)) > 0; ) os.write(b, 0, n);
                    ok = true;
                } catch (IOException | RuntimeException ignored) { }
                from.delete();
                js("CRAFTS.nativeSaved(" + ok + ")");
            }).start();
        }
    }

    // ---- the copy that Android puts in the user's Google account (see res/xml/backup.xml)
    private File auto(String name) { File d = new File(getFilesDir(), "auto"); d.mkdirs(); return new File(d, name); }
    private JSONObject info() {
        JSONObject o = new JSONObject();
        File f = auto("backup.bin");
        try {
            File i = auto("info.json");
            if (i.exists()) { byte[] b = new byte[(int) i.length()]; try (InputStream in = new FileInputStream(i)) { if (in.read(b) == b.length) o = new JSONObject(new String(b, StandardCharsets.UTF_8)); } }
        } catch (IOException | JSONException ignored) { }
        try { o.put("size", f.exists() ? f.length() : 0); o.put("adOptions", adOptions); } catch (JSONException ignored) { }
        return o;
    }

    /** What the page can call (crafts/extra.js). These run outside the main thread. */
    private class Bridge {
        @JavascriptInterface public String autoInfo() { return info().toString(); }
        @JavascriptInterface public synchronized boolean autoStart() { try { if (autoOut != null) autoOut.close(); autoOut = new FileOutputStream(new File(getCacheDir(), "auto.tmp")); return true; } catch (IOException e) { return false; } }
        @JavascriptInterface public synchronized boolean autoChunk(String b64) { return write(autoOut, b64); }
        @JavascriptInterface public synchronized boolean autoEnd(int size, boolean partial) {
            File t = new File(getCacheDir(), "auto.tmp");
            try {
                autoOut.getFD().sync(); autoOut.close(); autoOut = null;
                if (t.length() != size || !t.renameTo(auto("backup.bin"))) return false;
                try (FileOutputStream o = new FileOutputStream(auto("info.json"))) { o.write(new JSONObject().put("time", System.currentTimeMillis()).put("partial", partial).toString().getBytes(StandardCharsets.UTF_8)); }
                return true;
            } catch (IOException | JSONException | RuntimeException e) { return false; }
        }
        @JavascriptInterface public synchronized boolean saveStart(String name) { try { if (saveOut != null) saveOut.close(); saveName = name; saveOut = new FileOutputStream(new File(getCacheDir(), "save.tmp")); return true; } catch (IOException e) { return false; } }
        @JavascriptInterface public synchronized boolean saveChunk(String b64) { return write(saveOut, b64); }
        @JavascriptInterface public synchronized void saveEnd() {
            try { saveOut.close(); } catch (IOException | RuntimeException ignored) { }
            saveOut = null;
            String type = saveName.endsWith(".png") ? "image/png" : saveName.endsWith(".jpg") ? "image/jpeg" : "application/octet-stream";
            Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(type).putExtra(Intent.EXTRA_TITLE, saveName);
            runOnUiThread(() -> { try { startActivityForResult(i, SAVE); } catch (RuntimeException e) { js("CRAFTS.nativeSaved(false)"); } });
        }
        /** The picture sent with saveStart/saveChunk goes to the app the user picks. */
        @JavascriptInterface public synchronized void shareEnd(String text) {
            try { saveOut.close(); } catch (IOException | RuntimeException ignored) { }
            saveOut = null;
            File d = new File(getCacheDir(), "share"), f = new File(d, "crafts.jpg");
            d.mkdirs();
            if (!new File(getCacheDir(), "save.tmp").renameTo(f)) return;
            Uri u = FileProvider.getUriForFile(MainActivity.this, getPackageName() + ".share", f);
            Intent i = new Intent(Intent.ACTION_SEND).setType("image/jpeg").putExtra(Intent.EXTRA_STREAM, u).putExtra(Intent.EXTRA_TEXT, text).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            i.setClipData(ClipData.newRawUri(null, u));
            runOnUiThread(() -> { try { startActivity(Intent.createChooser(i, null)); } catch (RuntimeException ignored) { } });
        }
        @JavascriptInterface public void print(String title) { runOnUiThread(() -> { try { getSystemService(PrintManager.class).print(title, web.createPrintDocumentAdapter(title), new PrintAttributes.Builder().setMediaSize(PrintAttributes.MediaSize.ISO_A4).build()); } catch (RuntimeException ignored) { } }); }
        @JavascriptInterface public void speak(String text, String lang) { runOnUiThread(() -> voice.speak(text, lang)); }
        @JavascriptInterface public boolean canHear() { return Voice.canHear(MainActivity.this); }
        @JavascriptInterface public void listen(String lang) { runOnUiThread(() -> { micLang = lang; if (checkSelfPermission(android.Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) voice.listen(lang); else requestPermissions(new String[]{android.Manifest.permission.RECORD_AUDIO}, ASK_MIC); }); }
        @JavascriptInterface public void hush() { runOnUiThread(() -> voice.hush()); }
        @JavascriptInterface public void setCount(String name, int rows, int every) { Counter.set(getApplicationContext(), name, rows, every); }
        @JavascriptInterface public int takeCount() { return Counter.take(getApplicationContext()); }
        private boolean write(FileOutputStream o, String b64) { try { o.write(Base64.decode(b64, Base64.DEFAULT)); return true; } catch (IOException | RuntimeException e) { return false; } }
        @JavascriptInterface public void keepOn(boolean on) { runOnUiThread(() -> { if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); }); }
        @JavascriptInterface public void busy(boolean yes) { runOnUiThread(() -> { busy = yes; showAds(); }); }
        @JavascriptInterface public void ready() { shop.start(); runOnUiThread(() -> { pageReady = true; sendGo(); }); }
        @JavascriptInterface public void setNotes(String plan) { Notes.set(getApplicationContext(), plan); }
        @JavascriptInterface public boolean canNotes() { return Notes.allowed(MainActivity.this); }
        @JavascriptInterface public void askNotes() { runOnUiThread(() -> { if (Build.VERSION.SDK_INT >= 33) requestPermissions(new String[]{android.Manifest.permission.POST_NOTIFICATIONS}, ASK_NOTES); else js("CRAFTS.notesAnswer()"); }); }
        @JavascriptInterface public void tryNote() { Notes.show(getApplicationContext(), 0); }
        @JavascriptInterface public void noteSettings() {
            Intent i = Build.VERSION.SDK_INT >= 26 ? new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName()) : new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName()));
            runOnUiThread(() -> { try { startActivity(i); } catch (RuntimeException ignored) { } });
        }
        @JavascriptInterface public String price(String id) { return shop.price(id); }
        @JavascriptInterface public void wantPrice(String id) { shop.want(id); }
        @JavascriptInterface public void buy(String id) { shop.buy(id); }
        @JavascriptInterface public boolean review(String code) { return shop.review(code); }
        @JavascriptInterface public void showAdOptions() { runOnUiThread(() -> UserMessagingPlatform.showPrivacyOptionsForm(MainActivity.this, e -> { })); }
    }

    // ---- ads: Google's consent question first (needed in the EU, UK and Switzerland), then a banner above and below the page
    private void askConsent() {
        consent = UserMessagingPlatform.getConsentInformation(this);
        consent.requestConsentInfoUpdate(this, new ConsentRequestParameters.Builder().build(),
            () -> UserMessagingPlatform.loadAndShowConsentFormIfRequired(this, e -> startAds()), e -> startAds());
        startAds();
    }
    /** Bought or refunded "no ads": the banners go or come back at once, and the answer is kept for the next start. */
    void setAdFree(boolean yes) {
        runOnUiThread(() -> {
            if (yes == adFree || isDestroyed()) return;
            adFree = yes;
            getPreferences(MODE_PRIVATE).edit().putBoolean("adFree", yes).apply();
            if (!yes) { askConsent(); return; }
            for (AdView a : ads) a.destroy();
            ads.clear();
            adsStarted = false;
            for (FrameLayout f : new FrameLayout[]{top, bottom}) { f.removeAllViews(); f.setVisibility(View.GONE); }
            topFull = bottomFull = false;
        });
    }
    private void startAds() {
        adOptions = consent.getPrivacyOptionsRequirementStatus() == ConsentInformation.PrivacyOptionsRequirementStatus.REQUIRED;
        if (adFree || adsStarted || !consent.canRequestAds() || isDestroyed()) return;
        adsStarted = true;
        new Thread(() -> MobileAds.initialize(this, st -> runOnUiThread(() -> { if (adFree) { adsStarted = false; return; } banner(top, R.string.ad_top); banner(bottom, R.string.ad_bottom); }))).start();
    }
    /** No empty bars without an ad, and no banner next to buttons that are tapped again and again (working view, recipe reader, keyboard). */
    private void showAds() {
        top.setVisibility(topFull && !adFree ? View.VISIBLE : View.GONE);
        bottom.setVisibility(bottomFull && !adFree && !typing && !busy ? View.VISIBLE : View.GONE);
    }
    private void banner(FrameLayout where, int unit) {
        if (isDestroyed()) return;
        AdView a = new AdView(this);
        a.setAdSize(AdSize.BANNER);
        a.setAdUnitId(getString(unit));
        ads.add(a);
        where.addView(a, new FrameLayout.LayoutParams(-2, -2, Gravity.CENTER_HORIZONTAL));
        a.setAdListener(new AdListener() {
            @Override public void onAdLoaded() { full(true); }
            @Override public void onAdFailedToLoad(LoadAdError e) { full(false); }
            private void full(boolean yes) { if (where == top) topFull = yes; else bottomFull = yes; showAds(); }
        });
        where.setMinimumHeight(AdSize.BANNER.getHeightInPixels(this) + where.getPaddingTop() + where.getPaddingBottom());
        if (where == top) topFull = true; else bottomFull = true; // the place is kept from the start, so nothing jumps under a finger
        showAds();
        a.loadAd(new AdRequest.Builder().build());
    }
}
