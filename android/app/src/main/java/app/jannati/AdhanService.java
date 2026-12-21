package app.jannati;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.media.AudioAttributes;
import android.media.MediaPlayer;
import android.content.res.AssetFileDescriptor;
import android.os.Build;
import android.os.IBinder;
import java.io.File;

public class AdhanService extends Service implements MediaPlayer.OnCompletionListener {
    public static final String CHANNEL = "prayer2";
    private MediaPlayer mp;
    private int prayer = 0;
    private String voiceId = "";
    private String voiceUrl = "";
    private boolean isTest = false;

    @Override public IBinder onBind(Intent i) { return null; }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent != null) {
            prayer = intent.getIntExtra("prayer", 0);
            voiceId = intent.getStringExtra("id") == null ? "" : intent.getStringExtra("id");
            voiceUrl = intent.getStringExtra("url") == null ? "" : intent.getStringExtra("url");
            isTest = intent.getBooleanExtra("test", false);
        }
        if (mp != null) { try { mp.stop(); } catch (Exception ignored) { } try { mp.release(); } catch (Exception ignored) { } mp = null; }
        createChannel();
        startForeground(1001, buildNotification());
        play();
        return START_NOT_STICKY;
    }

    private void createChannel() {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        if (nm == null) return;
        boolean esCh = Prefs.isSpanish(this);
        NotificationChannel ch = new NotificationChannel(CHANNEL, esCh ? "Horarios de oración" : "مواقيت الصلاة", NotificationManager.IMPORTANCE_HIGH);
        ch.setDescription(Prefs.isSpanish(this) ? "Aviso al entrar la oración" : "إشعار دخول وقت الصلاة");
        ch.enableVibration(true);
        // صوت الأذان بيتشغّل من الخدمة نفسها، فالقناة بدون صوت عشان مفيش نغمة زيادة فوقه
        ch.setSound(null, null);
        nm.createNotificationChannel(ch);
        // القناة القديمة كانت بنغمة أذان الفجر — نشيلها عشان الأجهزة اللي حدّثت التطبيق
        try { nm.deleteNotificationChannel("prayer"); } catch (Exception ignored) { }
    }

    private Notification buildNotification() {
        Intent open = new Intent(this, MainActivity.class);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) flags |= PendingIntent.FLAG_IMMUTABLE;
        PendingIntent pi = PendingIntent.getActivity(this, 0, open, flags);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26
                ? new Notification.Builder(this, CHANNEL)
                : new Notification.Builder(this);
        boolean es = Prefs.isSpanish(this);
        String title = isTest
                ? (es ? "Prueba del adhan" : "تجربة الأذان")
                : (es ? ("Es la hora de " + Alarms.prayerNameEs(prayer)) : ("حان وقت صلاة " + Alarms.prayerName(prayer)));
        b.setContentTitle(title)
                .setContentText(Prefs.city(this))
                .setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
                .setContentIntent(pi)
                .setAutoCancel(true)
                .setOngoing(true);
        if (Build.VERSION.SDK_INT < 26) b.setPriority(Notification.PRIORITY_HIGH);
        return b.build();
    }

    private void play() {
        try {
            String id = (voiceId != null && voiceId.length() > 0) ? voiceId : Prefs.voiceFor(this, prayer);
            File f = new File(getFilesDir(), "adhan_" + id + ".mp3");
            String remote = (voiceUrl != null && voiceUrl.startsWith("http")) ? voiceUrl : Prefs.voiceUrlFor(this, id, prayer);
            mp = new MediaPlayer();
            if (f.exists() && f.length() > 10000) {
                mp.setDataSource(f.getAbsolutePath());
            } else if (remote != null && remote.startsWith("http")) {
                mp.setDataSource(remote);
            } else {
                // مفيش ملف ولا رابط: التسجيل المدمج المناسب لنوع الصلاة
                // الفجر له تسجيله (فيه «الصلاة خير من النوم»)، وباقي الصلوات تسجيل عادي
                int rawRes = (prayer == 0) ? R.raw.adhan_fajr : R.raw.adhan_regular;
                AssetFileDescriptor afd = getResources().openRawResourceFd(rawRes);
                mp.setDataSource(afd.getFileDescriptor(), afd.getStartOffset(), afd.getLength());
                afd.close();
            }
            mp.setAudioAttributes(new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_ALARM)
                    .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build());
            mp.setOnCompletionListener(this);
            mp.prepare();
            mp.start();
        } catch (Exception e) {
            stopSelf();
        }
    }

    @Override public void onCompletion(MediaPlayer m) { stopSelf(); }

    @Override
    public void onDestroy() {
        if (mp != null) { try { mp.stop(); mp.release(); } catch (Exception ignored) { } mp = null; }
        super.onDestroy();
    }
}
