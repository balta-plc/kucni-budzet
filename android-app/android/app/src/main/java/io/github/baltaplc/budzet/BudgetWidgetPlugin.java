package io.github.baltaplc.budzet;

import android.content.Context;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Web dio (app.js -> native.js) šalje tekst za widget: naslov, veliki broj, dva reda ispod. */
@CapacitorPlugin(name = "BudgetWidget")
public class BudgetWidgetPlugin extends Plugin {

    @PluginMethod
    public void update(PluginCall call) {
        Context ctx = getContext();
        ctx.getSharedPreferences(BudgetWidgetProvider.PREFS, Context.MODE_PRIVATE).edit()
            .putString("title", call.getString("title", ""))
            .putString("big", call.getString("big", ""))
            .putString("sub", call.getString("sub", ""))
            .putString("line", call.getString("line", ""))
            .putBoolean("neg", Boolean.TRUE.equals(call.getBoolean("neg", false)))
            .apply();
        BudgetWidgetProvider.refresh(ctx);
        call.resolve(new JSObject());
    }
}
