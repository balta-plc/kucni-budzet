package io.github.baltaplc.budzet;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(BudgetWidgetPlugin.class); // widget na početnom ekranu
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
    }
}
