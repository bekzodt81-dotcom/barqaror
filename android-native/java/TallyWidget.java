package uz.otjimaniya.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.widget.RemoteViews;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONObject;

public class TallyWidget extends AppWidgetProvider {
    @Override
    public void onUpdate(Context ctx, AppWidgetManager mgr, int[] ids) {
        for (int id : ids) update(ctx, mgr, id);
    }

    static void update(Context ctx, AppWidgetManager mgr, int id) {
        String day = "Отжимания 2027", type = "Дастурни очинг", sub = "", num = "";
        try {
            String raw = ctx.getSharedPreferences("CapacitorStorage", Context.MODE_PRIVATE).getString("widget", null);
            if (raw != null) {
                JSONObject o = new JSONObject(raw);
                SimpleDateFormat f = new SimpleDateFormat("yyyy-MM-dd", Locale.US);
                String now = f.format(new Date());
                Calendar c = Calendar.getInstance();
                c.add(Calendar.DATE, -1);
                boolean same = now.equals(o.optString("date"));
                boolean yesterday = f.format(c.getTime()).equals(o.optString("date"));
                int streak = same || (yesterday && o.optBoolean("done")) ? o.optInt("streak") : 0;
                JSONArray p = o.getJSONObject("days").optJSONArray(now);
                if (p != null) {
                    day = p.getInt(2) + " / " + o.optInt("total") + " кун";
                    if (same && o.optBoolean("done")) {
                        type = "Чизилди";
                        num = o.optInt("sum") > 0 ? String.valueOf(o.optInt("sum")) : "";
                    } else {
                        type = p.getString(0);
                        num = String.valueOf(p.getInt(1));
                    }
                    sub = streak + " кун узлуксиз";
                } else if (now.compareTo(o.optString("start")) < 0) {
                    type = "1 январда бошланади";
                }
            }
        } catch (Exception e) { }
        RemoteViews v = new RemoteViews(ctx.getPackageName(), R.layout.tally_widget);
        v.setTextViewText(R.id.w_day, day);
        v.setTextViewText(R.id.w_type, type);
        v.setTextViewText(R.id.w_sub, sub);
        v.setTextViewText(R.id.w_num, num);
        Intent i = new Intent(ctx, MainActivity.class);
        i.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        v.setOnClickPendingIntent(R.id.w_root, PendingIntent.getActivity(ctx, 0, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
        mgr.updateAppWidget(id, v);
    }

    public static void refreshAll(Context ctx) {
        try {
            AppWidgetManager mgr = AppWidgetManager.getInstance(ctx);
            for (int id : mgr.getAppWidgetIds(new ComponentName(ctx, TallyWidget.class))) update(ctx, mgr, id);
        } catch (Exception e) { }
    }
}
