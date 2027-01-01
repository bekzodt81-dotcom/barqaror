package uz.voicenote.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.media.MediaRecorder;
import android.os.Build;
import android.os.IBinder;
import android.os.SystemClock;
import java.io.File;

/** Экран ўчганда ҳам ёзиб туради. AAC (ADTS): ёзув узилиб қолса ҳам файл бузилмайди. */
public class RecService extends Service {
    static MediaRecorder rec;
    static String id;
    static boolean paused;
    static String error;
    private static long total, since;

    static long ms() {
        return total + (rec != null && !paused ? SystemClock.elapsedRealtime() - since : 0);
    }

    static File file(android.content.Context c, String id) {
        File d = new File(c.getFilesDir(), "rec");
        d.mkdirs();
        return new File(d, id + ".aac");
    }

    @Override
    public IBinder onBind(Intent i) {
        return null;
    }

    @Override
    public int onStartCommand(Intent in, int flags, int startId) {
        if (in == null) {
            stopSelf();
            return START_NOT_STICKY;
        }
        try {
            NotificationManager nm = getSystemService(NotificationManager.class);
            Notification.Builder b;
            if (Build.VERSION.SDK_INT >= 26) {
                nm.createNotificationChannel(new NotificationChannel("yozuv", "Ёзув кетмоқда", NotificationManager.IMPORTANCE_LOW));
                b = new Notification.Builder(this, "yozuv");
            } else {
                b = new Notification.Builder(this);
            }
            Intent open = new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
            Notification n = b.setSmallIcon(R.drawable.ic_stat_rec).setContentTitle("Овоз ёзилмоқда").setContentText("Тўхтатиш учун дастурни очинг")
                .setOngoing(true).setContentIntent(PendingIntent.getActivity(this, 0, open, PendingIntent.FLAG_IMMUTABLE)).build();
            if (Build.VERSION.SDK_INT >= 30) startForeground(77, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE);
            else startForeground(77, n);
            id = in.getStringExtra("id");
            total = 0;
            paused = false;
            MediaRecorder r = Build.VERSION.SDK_INT >= 31 ? new MediaRecorder(this) : new MediaRecorder();
            r.setAudioSource(MediaRecorder.AudioSource.VOICE_RECOGNITION);
            r.setOutputFormat(MediaRecorder.OutputFormat.AAC_ADTS);
            r.setAudioEncoder(MediaRecorder.AudioEncoder.AAC);
            r.setAudioChannels(1);
            r.setAudioSamplingRate(16000);
            r.setAudioEncodingBitRate(32000);
            r.setOutputFile(file(this, id).getPath());
            r.prepare();
            r.start();
            since = SystemClock.elapsedRealtime();
            rec = r;
        } catch (Exception e) {
            error = String.valueOf(e.getMessage());
            rec = null;
            stopForeground(true);
            stopSelf();
        }
        return START_NOT_STICKY;
    }

    static void pause(boolean on) {
        if (rec == null || on == paused || Build.VERSION.SDK_INT < 24) return;
        if (on) {
            total = ms();
            paused = true;
            rec.pause();
        } else {
            rec.resume();
            since = SystemClock.elapsedRealtime();
            paused = false;
        }
    }

    static long finish() {
        long t = ms();
        if (rec != null) {
            try {
                rec.stop();
            } catch (RuntimeException e) {
                t = 0;
            }
            rec.release();
            rec = null;
        }
        id = null;
        paused = false;
        total = 0;
        return t;
    }

    @Override
    public void onDestroy() {
        finish();
        super.onDestroy();
    }
}
