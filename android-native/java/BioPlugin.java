package uz.qarzdaftari.app;

import android.content.pm.PackageManager;
import android.hardware.biometrics.BiometricManager;
import android.hardware.biometrics.BiometricPrompt;
import android.os.Build;
import android.os.CancellationSignal;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Телефоннинг ўз бармоқ изи ойнаси (Android 9+). */
@CapacitorPlugin(name = "Bio")
public class BioPlugin extends Plugin {
    private boolean ready() {
        if (Build.VERSION.SDK_INT < 28) return false;
        if (Build.VERSION.SDK_INT >= 30)
            return getContext().getSystemService(BiometricManager.class)
                .canAuthenticate(BiometricManager.Authenticators.BIOMETRIC_WEAK) == BiometricManager.BIOMETRIC_SUCCESS;
        if (Build.VERSION.SDK_INT == 29)
            return getContext().getSystemService(BiometricManager.class).canAuthenticate() == BiometricManager.BIOMETRIC_SUCCESS;
        return getContext().getPackageManager().hasSystemFeature(PackageManager.FEATURE_FINGERPRINT);
    }

    private void done(PluginCall call, boolean ok) {
        JSObject r = new JSObject();
        r.put("ok", ok);
        call.resolve(r);
    }

    @PluginMethod
    public void available(PluginCall call) {
        done(call, ready());
    }

    @PluginMethod
    public void hide(PluginCall call) {
        boolean on = Boolean.TRUE.equals(call.getBoolean("on", false));
        getActivity().runOnUiThread(() -> {
            if (Build.VERSION.SDK_INT >= 33) getActivity().setRecentsScreenshotEnabled(!on);
            call.resolve();
        });
    }

    @PluginMethod
    public void verify(PluginCall call) {
        if (Build.VERSION.SDK_INT < 28 || !ready()) {
            done(call, false);
            return;
        }
        getActivity().runOnUiThread(() -> {
            try {
                new BiometricPrompt.Builder(getActivity())
                    .setTitle(call.getString("title", ""))
                    .setNegativeButton(call.getString("cancel", "PIN"), getActivity().getMainExecutor(), (d, w) -> done(call, false))
                    .build()
                    .authenticate(new CancellationSignal(), getActivity().getMainExecutor(), new BiometricPrompt.AuthenticationCallback() {
                        @Override
                        public void onAuthenticationSucceeded(BiometricPrompt.AuthenticationResult r) {
                            done(call, true);
                        }

                        @Override
                        public void onAuthenticationError(int code, CharSequence msg) {
                            done(call, false);
                        }
                    });
            } catch (Exception e) {
                done(call, false);
            }
        });
    }
}
