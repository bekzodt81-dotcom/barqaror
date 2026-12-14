package uz.intizom.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.widget.RemoteViews;
import org.json.JSONObject;

public class IntizomWidget extends AppWidgetProvider {
    @Override
    public void onUpdate(Context ctx, AppWidgetManager mgr, int[] ids) {
        for (int id : ids) update(ctx, mgr, id);
    }

    static void update(Context ctx, AppWidgetManager mgr, int id) {
        String l1 = "Интизом", l2 = "Дастурни очинг", l3 = "";
        try {
            SharedPreferences sp = ctx.getSharedPreferences("CapacitorStorage", Context.MODE_PRIVATE);
            String raw = sp.getString("widget", null);
            if (raw != null) {
                JSONObject o = new JSONObject(raw);
                l1 = o.optString("l1", l1);
                l2 = o.optString("l2", l2);
                l3 = o.optString("l3", l3);
            }
        } catch (Exception e) { }
        RemoteViews v = new RemoteViews(ctx.getPackageName(), R.layout.intizom_widget);
        v.setTextViewText(R.id.w_l1, l1);
        v.setTextViewText(R.id.w_l2, l2);
        v.setTextViewText(R.id.w_l3, l3);
        Intent i = new Intent(ctx, MainActivity.class);
        i.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pi = PendingIntent.getActivity(ctx, 0, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        v.setOnClickPendingIntent(R.id.w_root, pi);
        mgr.updateAppWidget(id, v);
    }

    public static void refreshAll(Context ctx) {
        try {
            AppWidgetManager mgr = AppWidgetManager.getInstance(ctx);
            int[] ids = mgr.getAppWidgetIds(new ComponentName(ctx, IntizomWidget.class));
            for (int id : ids) update(ctx, mgr, id);
        } catch (Exception e) { }
    }
}
