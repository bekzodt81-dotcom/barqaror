package uz.voicenote.app;

import android.os.Bundle;
import android.view.View;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle b) {
        registerPlugin(RecPlugin.class);
        super.onCreate(b);
        getWindow().setStatusBarColor(0xFFE7E8E4);
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR);
        getBridge().getWebView().getSettings().setTextZoom(100);
    }
}
