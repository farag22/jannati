package app.jannati;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import java.util.Calendar;
import java.util.TimeZone;

public final class Alarms {
    private static final int[] PRAYERS = {0, 2, 3, 4, 5}; // skip sunrise

    public static void schedule(Context ctx) {
        AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        TimeZone tz = TimeZone.getTimeZone(Prefs.tz(ctx));
        long now = System.currentTimeMillis();
        double lat = Prefs.lat(ctx), lon = Prefs.lon(ctx);
        String method = Prefs.method(ctx);

        for (int day = 0; day < 7; day++) {
            Calendar c = Calendar.getInstance(tz);
            c.add(Calendar.DAY_OF_YEAR, day);
            long[] t = PrayerCalc.times(c.get(Calendar.YEAR), c.get(Calendar.MONTH) + 1, c.get(Calendar.DAY_OF_MONTH),
                    lat, lon, method, Prefs.tz(ctx));
            for (int idx : PRAYERS) {
                long at = t[idx];
                int req = day * 10 + idx;
                PendingIntent pi = pending(ctx, req, idx);
                if (at <= now) { am.cancel(pi); continue; }
                try {
                    if (Build.VERSION.SDK_INT >= 31 && !am.canScheduleExactAlarms()) {
                        am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
                    } else if (Build.VERSION.SDK_INT >= 23) {
                        am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
                    } else {
                        am.setExact(AlarmManager.RTC_WAKEUP, at, pi);
                    }
                } catch (SecurityException e) {
                    am.set(AlarmManager.RTC_WAKEUP, at, pi);
                }
            }
        }
    }

    private static PendingIntent pending(Context ctx, int req, int prayerIndex) {
        Intent i = new Intent(ctx, AlarmReceiver.class);
        i.putExtra("prayer", prayerIndex);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) flags |= PendingIntent.FLAG_IMMUTABLE;
        return PendingIntent.getBroadcast(ctx, req, i, flags);
    }

    public static String prayerName(int idx) {
        switch (idx) {
            case 0: return "الفجر";
            case 2: return "الظهر";
            case 3: return "العصر";
            case 4: return "المغرب";
            case 5: return "العشاء";
            default: return "الصلاة";
        }
    }
}
