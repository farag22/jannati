package app.jannati;

import java.util.TimeZone;
import java.util.Calendar;

/** Prayer times computed on the device. Port of the web app's prayer.js. */
public final class PrayerCalc {
    private static final double DEG = Math.PI / 180.0;

    private static double sin(double d) { return Math.sin(d * DEG); }
    private static double cos(double d) { return Math.cos(d * DEG); }
    private static double tan(double d) { return Math.tan(d * DEG); }
    private static double arcsin(double x) { return Math.asin(x) / DEG; }
    private static double arccos(double x) { return Math.acos(x) / DEG; }
    private static double arctan2(double y, double x) { return Math.atan2(y, x) / DEG; }
    private static double arccot(double x) { return Math.atan(1.0 / x) / DEG; }
    private static double fixAngle(double a) { return ((a % 360) + 360) % 360; }
    private static double fixHour(double a) { return ((a % 24) + 24) % 24; }

    private static double julian(int y, int m, int d) {
        if (m <= 2) { y -= 1; m += 12; }
        double A = Math.floor(y / 100.0);
        double B = 2 - A + Math.floor(A / 4.0);
        return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
    }

    private static double[] sunPos(double jd) {
        double D = jd - 2451545.0;
        double g = fixAngle(357.529 + 0.98560028 * D);
        double q = fixAngle(280.459 + 0.98564736 * D);
        double L = fixAngle(q + 1.915 * sin(g) + 0.02 * sin(2 * g));
        double e = 23.439 - 0.00000036 * D;
        double RA = fixHour(arctan2(cos(e) * sin(L), cos(L)) / 15.0);
        double eqt = q / 15.0 - RA;
        double decl = arcsin(sin(e) * sin(L));
        return new double[]{decl, eqt};
    }

    private static double midDay(double jd, double t) {
        return fixHour(12 - sunPos(jd + t)[1]);
    }

    private static Double angleTime(double jd, double angle, double t, double lat, boolean ccw) {
        double decl = sunPos(jd + t)[0];
        double noon = midDay(jd, t);
        double c = (-sin(angle) - sin(decl) * sin(lat)) / (cos(decl) * cos(lat));
        if (c > 1 || c < -1) return null;
        double v = arccos(c) / 15.0;
        return noon + (ccw ? -v : v);
    }

    private static Double asrTime(double jd, double factor, double t, double lat) {
        double decl = sunPos(jd + t)[0];
        double angle = -arccot(factor + tan(Math.abs(lat - decl)));
        return angleTime(jd, angle, t, lat, false);
    }

    /** @return epoch millis UTC for {fajr, sunrise, dhuhr, asr, maghrib, isha}; -1 when it does not occur */
    public static long[] times(int y, int mo, int d, double lat, double lon, String method, String tzId) {
        double fajrAngle = 18, ishaAngle = 17;
        boolean ishaMinutes = false;
        if ("egypt".equals(method)) { fajrAngle = 19.5; ishaAngle = 17.5; }
        else if ("umm".equals(method)) { fajrAngle = 18.5; ishaMinutes = true; }
        else if ("karachi".equals(method)) { fajrAngle = 18; ishaAngle = 18; }

        double jd = julian(y, mo, d) - lon / (15.0 * 24.0);
        double t = 0.5;
        Double fajr = angleTime(jd, fajrAngle, t, lat, true);
        Double sunrise = angleTime(jd, 0.833, t, lat, true);
        double dhuhr = midDay(jd, t);
        Double asr = asrTime(jd, 1.0, t, lat);
        Double maghrib = angleTime(jd, 0.833, t, lat, false);
        Double isha = ishaMinutes ? (maghrib == null ? null : maghrib + 1.5)
                                  : angleTime(jd, ishaAngle, t, lat, false);

        // منتصف ليل اليوم الميلادي بتوقيت UTC — لأن الساعات المحسوبة فوق بتوقيت UTC.
        // (الخطأ القديم: كنا نضيف ساعات UTC على منتصف الليل المحلي، فينقص الأذان فرق التوقيت كله.)
        Calendar base = Calendar.getInstance(TimeZone.getTimeZone("UTC"));
        base.clear();
        base.set(y, mo - 1, d, 0, 0, 0);
        long midnight = base.getTimeInMillis();

        double[] hours = {fajr == null ? -1 : fajr, sunrise == null ? -1 : sunrise, dhuhr,
                asr == null ? -1 : asr, maghrib == null ? -1 : maghrib, isha == null ? -1 : isha};
        long[] out = new long[6];
        for (int i = 0; i < 6; i++) {
            if (hours[i] < 0) { out[i] = -1; continue; }
            double utcHours = hours[i] - lon / 15.0;
            out[i] = midnight + Math.round(utcHours * 3600000.0);
        }
        return out;
    }
}
