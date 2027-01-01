package uz.rasmiyxat.app;

import android.Manifest;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.media.MediaScannerConnection;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;

/** Тайёр файлни байтма-байт (қайта сиқмасдан) Галерея ёки Юкланмаларга кўчиради. */
@CapacitorPlugin(name = "Gallery", permissions = @Permission(alias = "files", strings = { Manifest.permission.WRITE_EXTERNAL_STORAGE }))
public class GalleryPlugin extends Plugin {
    @PluginMethod
    public void save(PluginCall call) {
        if (Build.VERSION.SDK_INT < 29 && getPermissionState("files") != PermissionState.GRANTED) {
            requestPermissionForAlias("files", call, "granted");
            return;
        }
        new Thread(() -> copy(call)).start();
    }

    @PermissionCallback
    private void granted(PluginCall call) {
        if (getPermissionState("files") == PermissionState.GRANTED) new Thread(() -> copy(call)).start();
        else call.reject("permission");
    }

    private void copy(PluginCall call) {
        String name = call.getString("name"), mime = call.getString("mime", "image/png"), album = call.getString("album", "Imzo");
        boolean image = mime.startsWith("image/"), video = mime.startsWith("video/");
        String dir = image ? Environment.DIRECTORY_PICTURES : video ? Environment.DIRECTORY_MOVIES : Environment.DIRECTORY_DOWNLOADS;
        try (InputStream in = new FileInputStream(new File(Uri.parse(call.getString("uri")).getPath()))) {
            if (Build.VERSION.SDK_INT >= 29) {
                ContentResolver cr = getContext().getContentResolver();
                ContentValues v = new ContentValues();
                v.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
                v.put(MediaStore.MediaColumns.MIME_TYPE, mime);
                v.put(MediaStore.MediaColumns.RELATIVE_PATH, dir + "/" + album);
                v.put(MediaStore.MediaColumns.IS_PENDING, 1);
                Uri base = image ? MediaStore.Images.Media.EXTERNAL_CONTENT_URI : video ? MediaStore.Video.Media.EXTERNAL_CONTENT_URI : MediaStore.Downloads.EXTERNAL_CONTENT_URI;
                Uri u = cr.insert(base, v);
                if (u == null) throw new java.io.IOException("insert");
                try (OutputStream out = cr.openOutputStream(u)) {
                    pipe(in, out);
                } catch (Exception e) {
                    cr.delete(u, null, null);
                    throw e;
                }
                v.clear();
                v.put(MediaStore.MediaColumns.IS_PENDING, 0);
                cr.update(u, v, null, null);
            } else {
                File d = new File(Environment.getExternalStoragePublicDirectory(dir), album);
                d.mkdirs();
                File f = new File(d, name);
                try (OutputStream out = new FileOutputStream(f)) {
                    pipe(in, out);
                }
                MediaScannerConnection.scanFile(getContext(), new String[] { f.getPath() }, new String[] { mime }, null);
            }
            JSObject r = new JSObject();
            r.put("dir", dir + "/" + album);
            call.resolve(r);
        } catch (Exception e) {
            call.reject(String.valueOf(e.getMessage()));
        }
    }

    private static void pipe(InputStream in, OutputStream out) throws java.io.IOException {
        byte[] b = new byte[1 << 16];
        int n;
        while ((n = in.read(b)) > 0) out.write(b, 0, n);
    }
}
