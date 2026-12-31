package uz.otjimaniya.app;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().setStatusBarColor(0xFF18362F);
        getWindow().setNavigationBarColor(0xFF13302A);
        getBridge().getWebView().getSettings().setTextZoom(100);
    }

    @Override
    public void onStop() {
        super.onStop();
        TallyWidget.refreshAll(this);
    }
}
