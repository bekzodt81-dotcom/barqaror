package uz.tartib.app;

import android.Manifest;
import android.app.Activity;
import android.app.PendingIntent;
import android.content.ContentResolver;
import android.content.ContentUris;
import android.database.Cursor;
import android.graphics.Bitmap;
import android.net.Uri;
import android.os.Build;
import android.provider.MediaStore;
import android.util.Base64;
import android.util.Size;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.IntentSenderRequest;
import androidx.activity.result.contract.ActivityResultContracts;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.math.BigInteger;
import java.security.MessageDigest;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** Галереяни ўқийди, файл изини ҳисоблайди ва фақат тизим ойнаси орқали саватга олади. */
@CapacitorPlugin(name = "Scan", permissions = {
    @Permission(alias = "media", strings = { Manifest.permission.READ_MEDIA_IMAGES, Manifest.permission.READ_MEDIA_VIDEO }),
    @Permission(alias = "old", strings = { Manifest.permission.READ_EXTERNAL_STORAGE })
})
public class ScanPlugin extends Plugin {
    private final ExecutorService pool = Executors.newFixedThreadPool(3);
    private ActivityResultLauncher<IntentSenderRequest> trash;
    private PluginCall pending;

    @Override
    public void load() {
        trash = bridge.registerForActivityResult(new ActivityResultContracts.StartIntentSenderForResult(), r -> {
            if (pending == null) return;
            JSObject o = new JSObject();
            o.put("ok", r.getResultCode() == Activity.RESULT_OK);
            pending.resolve(o);
            pending = null;
        });
    }

    private String alias() { return Build.VERSION.SDK_INT >= 33 ? "media" : "old"; }

    @PluginMethod
    public void allow(PluginCall call) {
        if (getPermissionState(alias()) == PermissionState.GRANTED) done(call); else requestPermissionForAlias(alias(), call, "afterAllow");
    }

    @PermissionCallback
    private void afterAllow(PluginCall call) { done(call); }

    private void done(PluginCall call) {
        JSObject o = new JSObject();
        o.put("ok", getPermissionState(alias()) == PermissionState.GRANTED);
        o.put("sdk", Build.VERSION.SDK_INT);
        call.resolve(o);
    }

    @PluginMethod
    public void list(PluginCall call) {
        pool.execute(() -> {
            try {
                JSArray a = new JSArray();
                read(a, MediaStore.Images.Media.EXTERNAL_CONTENT_URI, 0);
                read(a, MediaStore.Video.Media.EXTERNAL_CONTENT_URI, 1);
                JSObject o = new JSObject();
                o.put("items", a);
                call.resolve(o);
            } catch (Exception e) { call.reject("list", e); }
        });
    }

    private void read(JSArray a, Uri base, int video) {
        String[] p = { MediaStore.MediaColumns._ID, MediaStore.MediaColumns.DISPLAY_NAME, MediaStore.MediaColumns.SIZE, MediaStore.MediaColumns.DATE_MODIFIED, MediaStore.Images.ImageColumns.BUCKET_DISPLAY_NAME };
        try (Cursor c = getContext().getContentResolver().query(base, p, null, null, MediaStore.MediaColumns.DATE_MODIFIED + " DESC")) {
            if (c == null) return;
            while (c.moveToNext()) {
                if (c.getLong(2) <= 0) continue;
                JSObject o = new JSObject();
                o.put("u", ContentUris.withAppendedId(base, c.getLong(0)).toString());
                o.put("n", c.isNull(1) ? "" : c.getString(1));
                o.put("s", c.getLong(2));
                o.put("d", c.getLong(3) * 1000);
                o.put("b", c.isNull(4) ? "" : c.getString(4));
                o.put("v", video);
                a.put(o);
            }
        }
    }

    /** Файлнинг тўлиқ SHA-256 изи: фақат айнан бир хил файлларда тенг чиқади. */
    @PluginMethod
    public void hash(PluginCall call) {
        pool.execute(() -> {
            JSObject o = new JSObject();
            try (InputStream in = getContext().getContentResolver().openInputStream(Uri.parse(call.getString("u")))) {
                MessageDigest m = MessageDigest.getInstance("SHA-256");
                byte[] b = new byte[131072];
                int n;
                while ((n = in.read(b)) > 0) m.update(b, 0, n);
                o.put("h", new BigInteger(1, m.digest()).toString(16));
            } catch (Exception e) { o.put("h", ""); }
            call.resolve(o);
        });
    }

    private Bitmap small(Uri u, int z) throws Exception {
        ContentResolver r = getContext().getContentResolver();
        if (Build.VERSION.SDK_INT >= 29) return r.loadThumbnail(u, new Size(z, z), null);
        long id = ContentUris.parseId(u);
        return u.toString().contains("video") ? MediaStore.Video.Thumbnails.getThumbnail(r, id, MediaStore.Video.Thumbnails.MINI_KIND, null) : MediaStore.Images.Thumbnails.getThumbnail(r, id, MediaStore.Images.Thumbnails.MINI_KIND, null);
    }

    /** Кичик расм ва «кўриниш изи» (dHash, 64 бит): ўхшаш кадрларни топиш учун. */
    @PluginMethod
    public void look(PluginCall call) {
        pool.execute(() -> {
            JSObject o = new JSObject();
            try {
                Bitmap b = small(Uri.parse(call.getString("u")), 240);
                if (call.getBoolean("img", false)) {
                    ByteArrayOutputStream s = new ByteArrayOutputStream();
                    b.compress(Bitmap.CompressFormat.JPEG, 72, s);
                    o.put("i", "data:image/jpeg;base64," + Base64.encodeToString(s.toByteArray(), Base64.NO_WRAP));
                } else {
                    Bitmap g = Bitmap.createScaledBitmap(b.copy(Bitmap.Config.ARGB_8888, false), 9, 8, true);
                    StringBuilder h = new StringBuilder();
                    for (int y = 0; y < 8; y++) for (int x = 0; x < 8; x++) h.append(lum(g.getPixel(x, y)) > lum(g.getPixel(x + 1, y)) ? '1' : '0');
                    o.put("h", h.toString());
                }
            } catch (Exception e) { o.put("h", ""); }
            call.resolve(o);
        });
    }

    private int lum(int c) { return ((c >> 16) & 255) * 3 + ((c >> 8) & 255) * 6 + (c & 255); }

    /** Android 11+: тизимнинг ўзи сўрайди ва файллар 30 кун саватда туради. */
    @PluginMethod
    public void trash(PluginCall call) {
        if (Build.VERSION.SDK_INT < 30) { call.reject("old"); return; }
        if (pending != null) { call.reject("busy"); return; }
        try {
            List<Uri> l = new ArrayList<>();
            JSArray a = call.getArray("list");
            for (int i = 0; i < a.length(); i++) l.add(Uri.parse(a.getString(i)));
            PendingIntent p = MediaStore.createTrashRequest(getContext().getContentResolver(), l, true);
            pending = call;
            trash.launch(new IntentSenderRequest.Builder(p.getIntentSender()).build());
        } catch (Exception e) { pending = null; call.reject("trash", e); }
    }
}
