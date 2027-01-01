package uz.uzim.app;

import android.os.Bundle;
import android.view.View;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle b) {
        registerPlugin(GalleryPlugin.class);
        registerPlugin(BioPlugin.class);
        super.onCreate(b);
        getWindow().setStatusBarColor(0xFFF4F9F8);
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR);
        getBridge().getWebView().getSettings().setTextZoom(100);
        getBridge().getWebView().getSettings().setMediaPlaybackRequiresUserGesture(false);
    }
}
