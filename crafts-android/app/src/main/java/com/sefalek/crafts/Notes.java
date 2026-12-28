package com.sefalek.crafts;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.util.Calendar;

/** Three reminders a day, only when the user has switched them on. The page prepares the texts (crafts/ui.js, C.ideas); nothing comes from a server. */
public class Notes extends BroadcastReceiver {
    private static final String SHOW = "com.sefalek.crafts.SHOW", CHANNEL = "reminders";

    private static SharedPreferences box(Context c) { return c.getSharedPreferences("notes", Context.MODE_PRIVATE); }
    private static JSONObject read(Context c) { try { return new JSONObject(box(c).getString("plan", "{}")); } catch (JSONException e) { return new JSONObject(); } }

    /** plan = {on, times: [minutes after midnight, ...], items: [{t, b, go}, ...]} */
    static void set(Context c, String plan) { box(c).edit().putString("plan", plan).apply(); next(c); }

    static boolean allowed(Context c) { return c.getSystemService(NotificationManager.class).areNotificationsEnabled(); }

    private static PendingIntent alarm(Context c, int slot) {
        return PendingIntent.getBroadcast(c, 0, new Intent(c, Notes.class).setAction(SHOW).putExtra("slot", slot), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    /** Sets one alarm for the nearest chosen time. The phone may delay it a little to save battery, so no special permission is needed. */
    static void next(Context c) {
        AlarmManager am = c.getSystemService(AlarmManager.class);
        JSONObject p = read(c);
        JSONArray times = p.optJSONArray("times");
        if (!p.optBoolean("on") || !allowed(c) || times == null || times.length() == 0) { am.cancel(alarm(c, 0)); return; }
        long now = System.currentTimeMillis(), best = Long.MAX_VALUE;
        int slot = 0;
        for (int i = 0; i < times.length(); i++) {
            Calendar at = Calendar.getInstance();
            at.set(Calendar.HOUR_OF_DAY, times.optInt(i) / 60);
            at.set(Calendar.MINUTE, times.optInt(i) % 60);
            at.set(Calendar.SECOND, 0);
            at.set(Calendar.MILLISECOND, 0);
            if (at.getTimeInMillis() <= now) at.add(Calendar.DAY_OF_YEAR, 1);
            if (at.getTimeInMillis() < best) { best = at.getTimeInMillis(); slot = i; }
        }
        am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, best, alarm(c, slot));
    }

    static void show(Context c, int slot) {
        JSONArray items = read(c).optJSONArray("items");
        if (items == null || items.length() == 0 || !allowed(c)) return;
        Calendar now = Calendar.getInstance();
        int at = (now.get(Calendar.DAY_OF_YEAR) * 3 + slot) % items.length();
        JSONObject n = items.optJSONObject(at);
        // after a week without opening the app its numbers about the project are old: show the next text, a lesson, instead
        if (n != null && n.has("p") && System.currentTimeMillis() > read(c).optLong("until")) n = items.optJSONObject((at + 1) % items.length());
        if (n == null) return;
        NotificationManager m = c.getSystemService(NotificationManager.class);
        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel ch = new NotificationChannel(CHANNEL, c.getString(R.string.reminders), NotificationManager.IMPORTANCE_DEFAULT);
            ch.setSound(null, null); // three times a day, so without a sound
            m.createNotificationChannel(ch);
            b = new Notification.Builder(c, CHANNEL);
        } else b = old(c);
        Intent open = new Intent(c, MainActivity.class).putExtra("go", n.optString("go")).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        m.notify(1, b.setSmallIcon(R.drawable.ic_note).setColor(c.getColor(R.color.brand)).setContentTitle(n.optString("t")).setContentText(n.optString("b"))
            .setStyle(new Notification.BigTextStyle().bigText(n.optString("b"))).setAutoCancel(true)
            .setContentIntent(PendingIntent.getActivity(c, 1, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE)).build());
    }
    @SuppressWarnings("deprecation") private static Notification.Builder old(Context c) { return new Notification.Builder(c); }

    @Override public void onReceive(Context c, Intent i) {
        // nobody needs a reminder while the app is in front of them
        if (SHOW.equals(i.getAction()) && read(c).optBoolean("on") && !MainActivity.visible) show(c, i.getIntExtra("slot", 0));
        next(c); // also after a restart, an update of the app or a change of the clock
    }
}
