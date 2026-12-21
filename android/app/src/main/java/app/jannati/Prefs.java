package app.jannati;

import android.content.Context;
import android.content.SharedPreferences;
import org.json.JSONArray;
import org.json.JSONObject;

public final class Prefs {
    private static final String FILE = "jannati";
    static SharedPreferences p(Context c) { return c.getSharedPreferences(FILE, Context.MODE_PRIVATE); }

    public static void save(Context c, String json) {
        try {
            JSONObject o = new JSONObject(json);
            SharedPreferences.Editor e = p(c).edit();
            e.putBoolean("enabled", o.optBoolean("enabled", true));
            e.putBoolean("notifyPrayers", o.optBoolean("notifyPrayers", true));
            e.putBoolean("adhanEnabled", o.optBoolean("adhanEnabled", true));
            e.putString("wird", o.optString("wird", ""));
            JSONObject loc = o.optJSONObject("location");
            if (loc != null) {
                e.putFloat("lat", (float) loc.optDouble("lat", 30.0444));
                e.putFloat("lon", (float) loc.optDouble("lon", 31.2357));
                e.putString("tz", loc.optString("tz", "Africa/Cairo"));
                e.putString("city", loc.optString("city", ""));
            }
            e.putString("method", o.optString("method", "mwl"));
            e.putString("lang", o.optString("lang", "ar"));
            JSONArray voices = o.optJSONArray("voices");
            if (voices != null) e.putString("voices", voices.toString());
            JSONObject urls = o.optJSONObject("voiceUrls");
            if (urls != null) e.putString("voiceUrls", urls.toString());
            e.putString("fajrVoice", o.optString("fajrVoice", ""));
            e.apply();
        } catch (Exception ignored) { }
    }

    public static boolean enabled(Context c) { return p(c).getBoolean("enabled", true); }
    public static boolean adhanEnabled(Context c) { return p(c).getBoolean("adhanEnabled", true); }
    public static double lat(Context c) { return p(c).getFloat("lat", 30.0444f); }
    public static double lon(Context c) { return p(c).getFloat("lon", 31.2357f); }
    public static String tz(Context c) { return p(c).getString("tz", "Africa/Cairo"); }
    public static String city(Context c) { return p(c).getString("city", ""); }
    public static String method(Context c) { return p(c).getString("method", "mwl"); }
    public static boolean isSpanish(Context c) { return "es".equals(p(c).getString("lang", "ar")); }
    public static String fajrVoice(Context c) { return p(c).getString("fajrVoice", ""); }

    public static void noteFired(Context c, int prayer, boolean test, String stage, String detail) {
        String line = System.currentTimeMillis() + "|" + prayer + "|" + (test ? 1 : 0) + "|" + stage + "|" + (detail == null ? "" : detail);
        p(c).edit().putString("lastFired", line).apply();
    }

    public static String lastFired(Context c) { return p(c).getString("lastFired", ""); }

    /** رابط الصوت المختار لو مش محفوظ على الجهاز. الفجر له رابط نسخته الخاصة إن وُجد. */
    public static String voiceUrlFor(Context c, String id, int prayerIndex) {
        if (id == null || id.length() == 0) return "";
        try {
            String raw = p(c).getString("voiceUrls", "");
            if (raw == null || raw.length() < 3) return "";
            JSONObject o = new JSONObject(raw);
            if (prayerIndex == 0) {
                String fajr = o.optString(id + "__fajr", "");
                if (fajr != null && fajr.length() > 0) return fajr;
            }
            return o.optString(id, "");
        } catch (Exception e) { return ""; }
    }

    public static String voiceUrlFor(Context c, String id) { return voiceUrlFor(c, id, -1); }

    public static String voiceFor(Context c, int prayerIndex) {
        String fallback = prayerIndex == 0 ? p(c).getString("fajrVoice", "") : p(c).getString("voice", "");
        try {
            String raw = p(c).getString("voices", "");
            if (raw != null && raw.length() > 2) {
                JSONArray arr = new JSONArray(raw);
                if (prayerIndex >= 0 && prayerIndex < arr.length()) {
                    String v = arr.optString(prayerIndex, "");
                    if (v != null && v.length() > 0) return v;
                }
            }
        } catch (Exception ignored) { }
        return fallback;
    }
}
