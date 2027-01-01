package uz.voicenote.app;

import android.Manifest;
import android.content.Intent;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

@CapacitorPlugin(name = "Rec", permissions = @Permission(alias = "mic", strings = { Manifest.permission.RECORD_AUDIO }))
public class RecPlugin extends Plugin {
    @PluginMethod
    public void start(PluginCall call) {
        if (getPermissionState("mic") != PermissionState.GRANTED) {
            requestPermissionForAlias("mic", call, "granted");
            return;
        }
        begin(call);
    }

    @PermissionCallback
    private void granted(PluginCall call) {
        if (getPermissionState("mic") == PermissionState.GRANTED) begin(call);
        else call.reject("permission");
    }

    private void begin(PluginCall call) {
        if (RecService.rec != null) {
            call.reject("busy");
            return;
        }
        RecService.error = null;
        Intent i = new Intent(getContext(), RecService.class).putExtra("id", call.getString("id"));
        try {
            if (Build.VERSION.SDK_INT >= 26) getContext().startForegroundService(i);
            else getContext().startService(i);
        } catch (Exception e) {
            call.reject(String.valueOf(e.getMessage()));
            return;
        }
        poll(call, 0);
    }

    private void poll(PluginCall call, int n) {
        new Handler(Looper.getMainLooper()).postDelayed(() -> {
            if (RecService.rec != null) call.resolve(state());
            else if (RecService.error != null || n > 50) call.reject("start: " + RecService.error);
            else poll(call, n + 1);
        }, 60);
    }

    private JSObject state() {
        JSObject r = new JSObject();
        r.put("on", RecService.rec != null);
        r.put("id", RecService.id);
        r.put("paused", RecService.paused);
        r.put("ms", RecService.ms());
        int a = 0;
        try {
            if (RecService.rec != null && !RecService.paused) a = RecService.rec.getMaxAmplitude();
        } catch (RuntimeException ignored) { }
        r.put("amp", a / 32767.0);
        return r;
    }

    @PluginMethod
    public void state(PluginCall call) {
        call.resolve(state());
    }

    @PluginMethod
    public void pause(PluginCall call) {
        try {
            RecService.pause(Boolean.TRUE.equals(call.getBoolean("on", true)));
        } catch (RuntimeException ignored) { }
        call.resolve(state());
    }

    @PluginMethod
    public void stop(PluginCall call) {
        JSObject r = new JSObject();
        r.put("ms", RecService.finish());
        getContext().stopService(new Intent(getContext(), RecService.class));
        call.resolve(r);
    }
}
