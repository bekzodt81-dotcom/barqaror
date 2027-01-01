package uz.imzo.app;

import android.os.Bundle;
import android.view.View;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle b) {
        registerPlugin(GalleryPlugin.class);
        super.onCreate(b);
        getWindow().setStatusBarColor(0xFFEFD0C9);
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR);
        getBridge().getWebView().getSettings().setTextZoom(100);
    }
}
