package io.github.baltaplc.budzet;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.widget.RemoteViews;

/** Widget na početnom ekranu. Tekst (već preveden i formatiran) šalje web dio preko BudgetWidgetPlugin. */
public class BudgetWidgetProvider extends AppWidgetProvider {

    static final String PREFS = "budget_widget";

    @Override
    public void onUpdate(Context ctx, AppWidgetManager mgr, int[] ids) {
        for (int id : ids) mgr.updateAppWidget(id, build(ctx));
    }

    static RemoteViews build(Context ctx) {
        SharedPreferences p = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        RemoteViews v = new RemoteViews(ctx.getPackageName(), R.layout.widget_budget);
        String big = p.getString("big", "");
        v.setTextViewText(R.id.w_title, p.getString("title", ctx.getString(R.string.app_name)));
        v.setTextViewText(R.id.w_big, big);
        v.setTextViewText(R.id.w_sub, big.isEmpty() ? ctx.getString(R.string.widget_empty) : p.getString("sub", ""));
        v.setTextViewText(R.id.w_line, p.getString("line", ""));
        // prekoračenje budžeta: veliki broj crven
        v.setTextColor(R.id.w_big, ctx.getColor(p.getBoolean("neg", false) ? R.color.w_red : R.color.w_fg));
        Intent open = new Intent(ctx, MainActivity.class).setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        v.setOnClickPendingIntent(R.id.w_root, PendingIntent.getActivity(ctx, 0, open, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT));
        return v;
    }

    static void refresh(Context ctx) {
        AppWidgetManager mgr = AppWidgetManager.getInstance(ctx);
        int[] ids = mgr.getAppWidgetIds(new ComponentName(ctx, BudgetWidgetProvider.class));
        for (int id : ids) mgr.updateAppWidget(id, build(ctx));
    }
}
