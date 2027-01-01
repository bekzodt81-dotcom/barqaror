package uz.qarzdaftari.app;

import android.os.Bundle;
import android.view.View;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle b) {
        registerPlugin(BioPlugin.class);
        super.onCreate(b);
        getWindow().setStatusBarColor(0xFF8DB39B);
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR);
        getBridge().getWebView().getSettings().setTextZoom(100);
    }
}
