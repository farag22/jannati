package app.jannati;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.List;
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
        armNextAsClock(ctx, am);
    }

    /** الصلاة القادمة تُضبط كـ«منبه ساعة» — أقوى ضمان على أندرويد: يتخطى وضع النوم ويظهر أيقونة المنبه. */
    private static void armNextAsClock(Context ctx, AlarmManager am) {
        long next = nextTime(ctx);
        if (next <= 0) return;
        Intent i = new Intent(ctx, AlarmReceiver.class);
        i.putExtra("prayer", nextPrayerIndex(ctx));
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) flags |= PendingIntent.FLAG_IMMUTABLE;
        PendingIntent pi = PendingIntent.getBroadcast(ctx, 9000, i, flags);
        PendingIntent show = PendingIntent.getActivity(ctx, 9001, new Intent(ctx, MainActivity.class), flags);
        try {
            if (Build.VERSION.SDK_INT >= 21) {
                am.setAlarmClock(new AlarmManager.AlarmClockInfo(next, show), pi);
            } else {
                am.setExact(AlarmManager.RTC_WAKEUP, next, pi);
            }
        } catch (Exception ignored) { }
    }

    private static int nextPrayerIndex(Context ctx) {
        long next = nextTime(ctx);
        long[] all = upcoming(ctx, 60);
        for (int i = 0; i < all.length; i++) {
            if (all[i] == next) return PRAYERS[i % PRAYERS.length];
        }
        return 0;
    }

    /** كل المنبهات القادمة مرتبة (epoch millis). */
    public static long[] upcoming(Context ctx, int count) {
        List<Long> out = new ArrayList<>();
        TimeZone tz = TimeZone.getTimeZone(Prefs.tz(ctx));
        long now = System.currentTimeMillis();
        double lat = Prefs.lat(ctx), lon = Prefs.lon(ctx);
        String method = Prefs.method(ctx);
        for (int day = 0; day < 7 && out.size() < count; day++) {
            Calendar c = Calendar.getInstance(tz);
            c.add(Calendar.DAY_OF_YEAR, day);
            long[] t = PrayerCalc.times(c.get(Calendar.YEAR), c.get(Calendar.MONTH) + 1, c.get(Calendar.DAY_OF_MONTH),
                    lat, lon, method, Prefs.tz(ctx));
            for (int idx : PRAYERS) {
                if (t[idx] > now && out.size() < count) out.add(t[idx]);
            }
        }
        long[] arr = new long[out.size()];
        for (int i = 0; i < arr.length; i++) arr[i] = out.get(i);
        return arr;
    }

    public static long nextTime(Context ctx) {
        long[] u = upcoming(ctx, 1);
        return u.length > 0 ? u[0] : -1;
    }

    /** تجربة حقيقية: منبه بعد ثوانٍ قليلة يمشي على نفس المسار (AlarmManager ← المستقبل ← الخدمة). */
    public static void scheduleTest(Context ctx, int seconds) {
        AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        Intent i = new Intent(ctx, AlarmReceiver.class);
        i.putExtra("prayer", 0);
        i.putExtra("test", true);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) flags |= PendingIntent.FLAG_IMMUTABLE;
        PendingIntent pi = PendingIntent.getBroadcast(ctx, 9901, i, flags);
        PendingIntent show = PendingIntent.getActivity(ctx, 9902, new Intent(ctx, MainActivity.class), flags);
        long at = System.currentTimeMillis() + Math.max(5, seconds) * 1000L;
        try {
            if (Build.VERSION.SDK_INT >= 21) am.setAlarmClock(new AlarmManager.AlarmClockInfo(at, show), pi);
            else am.setExact(AlarmManager.RTC_WAKEUP, at, pi);
        } catch (Exception e) {
            try { am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi); }
            catch (Exception e2) { am.set(AlarmManager.RTC_WAKEUP, at, pi); }
        }
    }

    private static PendingIntent pending(Context ctx, int req, int prayerIndex) {
        Intent i = new Intent(ctx, AlarmReceiver.class);
        i.putExtra("prayer", prayerIndex);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) flags |= PendingIntent.FLAG_IMMUTABLE;
        return PendingIntent.getBroadcast(ctx, req, i, flags);
    }

    public static String prayerNameEs(int idx) {
        switch (idx) {
            case 0: return "Fajr";
            case 2: return "Dhuhr";
            case 3: return "Asr";
            case 4: return "Maghrib";
            case 5: return "Isha";
            default: return "la oración";
        }
    }

    public static String prayerName(Context c, int idx) {
        return Prefs.isSpanish(c) ? prayerNameEs(idx) : prayerName(idx);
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
