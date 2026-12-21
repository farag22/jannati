package app.jannati;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

public class AlarmReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context ctx, Intent intent) {
        int prayer = intent.getIntExtra("prayer", 0);
        boolean test = intent.getBooleanExtra("test", false);
        Prefs.noteFired(ctx, prayer, test, "alarm", "");
        Intent svc = new Intent(ctx, AdhanService.class);
        svc.putExtra("prayer", prayer);
        svc.putExtra("test", test);
        try {
            if (Build.VERSION.SDK_INT >= 26) ctx.startForegroundService(svc);
            else ctx.startService(svc);
            Prefs.noteFired(ctx, prayer, test, "service_started", "");
        } catch (Exception e) {
            // أندرويد ١٢+ قد يمنع بدء الخدمة من الخلفية. لا نكتم الخطأ: نسجّله ونطلع إشعارًا عاديًا.
            String why = e.getClass().getSimpleName();
            Prefs.noteFired(ctx, prayer, test, "service_blocked", why);
            postFallback(ctx, prayer, test, why);
        }
        Alarms.schedule(ctx);
    }

    private void postFallback(Context ctx, int prayer, boolean test, String why) {
        try {
            NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm == null) return;
            String ch = AdhanService.CHANNEL;
            if (Build.VERSION.SDK_INT >= 26) {
                boolean es = Prefs.isSpanish(ctx);
                NotificationChannel c = new NotificationChannel(ch, es ? "Horarios de oración" : "مواقيت الصلاة", NotificationManager.IMPORTANCE_HIGH);
                c.setSound(null, null);
                nm.createNotificationChannel(c);
            }
            int flags = PendingIntent.FLAG_UPDATE_CURRENT;
            if (Build.VERSION.SDK_INT >= 23) flags |= PendingIntent.FLAG_IMMUTABLE;
            PendingIntent pi = PendingIntent.getActivity(ctx, 0, new Intent(ctx, MainActivity.class), flags);
            Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(ctx, ch) : new Notification.Builder(ctx);
            boolean esT = Prefs.isSpanish(ctx);
            b.setContentTitle(test ? (esT ? "Prueba del adhan" : "تجربة الأذان")
                            : (esT ? ("Es la hora de " + Alarms.prayerNameEs(prayer)) : ("حان وقت صلاة " + Alarms.prayerName(prayer))))
                    .setContentText(esT ? "Abre Jannati para escuchar el adhan" : "افتح جنتي لتشغيل الأذان")
                    .setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
                    .setContentIntent(pi)
                    .setAutoCancel(true);
            if (Build.VERSION.SDK_INT < 26) b.setPriority(Notification.PRIORITY_HIGH);
            nm.notify(4242, b.build());
        } catch (Exception ignored) { }
    }
}
