package uz.intizom.app;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onPause() {
        super.onPause();
        IntizomWidget.refreshAll(this);
    }
}
