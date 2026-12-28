package com.sefalek.crafts;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.widget.RemoteViews;

import java.text.NumberFormat;

/** The first counter of the app on the home screen. Taps made here are kept and handed to the page when the app is opened. */
public class Counter extends AppWidgetProvider {
    private static final String MORE = "com.sefalek.crafts.MORE", LESS = "com.sefalek.crafts.LESS";

    private static SharedPreferences box(Context c) { return c.getSharedPreferences("count", Context.MODE_PRIVATE); }

    /** From the page: name, all rows counted, and after how many rows it starts again (0 = never). */
    static synchronized void set(Context c, String name, int rows, int every) { box(c).edit().putString("name", name).putInt("rows", rows).putInt("every", every).apply(); draw(c); }
    /** What was tapped on the home screen since the last time. */
    static synchronized int take(Context c) { int d = box(c).getInt("tapped", 0); if (d != 0) box(c).edit().putInt("tapped", 0).apply(); return d; }
    private static synchronized void tap(Context c, int d) {
        int rows = box(c).getInt("rows", 0);
        if (rows + d < 0) return;
        box(c).edit().putInt("rows", rows + d).putInt("tapped", box(c).getInt("tapped", 0) + d).commit();
        draw(c);
    }

    private static PendingIntent press(Context c, String action) { return PendingIntent.getBroadcast(c, 0, new Intent(c, Counter.class).setAction(action), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE); }
    private static void draw(Context c) {
        SharedPreferences b = box(c);
        int rows = b.getInt("rows", 0), every = b.getInt("every", 0), shown = every > 0 && rows > 0 ? (rows - 1) % every + 1 : rows;
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.counter);
        v.setTextViewText(R.id.name, b.getString("name", c.getString(R.string.counter)));
        v.setTextViewText(R.id.rows, NumberFormat.getIntegerInstance().format(shown));
        v.setOnClickPendingIntent(R.id.more, press(c, MORE));
        v.setOnClickPendingIntent(R.id.less, press(c, LESS));
        PendingIntent open = PendingIntent.getActivity(c, 0, new Intent(c, MainActivity.class).putExtra("go", "t:count"), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        v.setOnClickPendingIntent(R.id.name, open);
        v.setOnClickPendingIntent(R.id.rows, open);
        AppWidgetManager.getInstance(c).updateAppWidget(new ComponentName(c, Counter.class), v);
    }

    @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) { draw(c); }
    @Override public void onReceive(Context c, Intent i) {
        if (MORE.equals(i.getAction())) tap(c, 1);
        else if (LESS.equals(i.getAction())) tap(c, -1);
        else super.onReceive(c, i);
    }
}
