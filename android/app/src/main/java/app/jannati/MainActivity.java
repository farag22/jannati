package app.jannati;

import android.Manifest;
import android.app.Activity;
import android.app.AlarmManager;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.PowerManager;
import android.provider.Settings;
import android.webkit.GeolocationPermissions;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import androidx.webkit.WebViewAssetLoader;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;

public class MainActivity extends Activity {
    private WebView web;
    private WebViewAssetLoader loader;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        loader = new WebViewAssetLoader.Builder()
                .addPathHandler("/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();

        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setGeolocationEnabled(true);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);

        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return loader.shouldInterceptRequest(request.getUrl());
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onGeolocationPermissionsShowPrompt(String origin, GeolocationPermissions.Callback cb) {
                cb.invoke(origin, true, false);
            }
        });
        web.addJavascriptInterface(new Bridge(), "JannatiNative");
        web.setBackgroundColor(0xFF04110E);
        // من أندرويد 15 الشاشة بقت edge-to-edge: نزقّ المحتوى بعيد عن شريط الحالة وأزرار النظام
        web.setOnApplyWindowInsetsListener((v, insets) -> {
            int top;
            int bottom;
            if (Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets bars = insets.getInsets(
                        android.view.WindowInsets.Type.systemBars() | android.view.WindowInsets.Type.displayCutout());
                top = bars.top;
                bottom = bars.bottom;
            } else {
                top = insets.getSystemWindowInsetTop();
                bottom = insets.getSystemWindowInsetBottom();
            }
            v.setPadding(0, top, 0, bottom);
            return insets;
        });
        setContentView(web);
        web.loadUrl("https://appassets.androidplatform.net/index.html");

        Alarms.schedule(this);
        requestNotificationPermission();
        requestLocationPermission();
    }

    private void requestLocationPermission() {
        if (Build.VERSION.SDK_INT >= 23
                && checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION}, 12);
        }
    }

    private void requestNotificationPermission() {
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 11);
        }
    }

    @Override
    public void onBackPressed() {
        if (web != null && web.canGoBack()) { web.goBack(); return; }
        super.onBackPressed();
    }

    public class Bridge {
        @JavascriptInterface
        public void syncSettings(String json) {
            Prefs.save(MainActivity.this, json);
            Alarms.schedule(MainActivity.this);
        }

        @JavascriptInterface
        public String platform() { return "android"; }

        @JavascriptInterface
        public void requestPermissions() {
            runOnUiThread(() -> {
                requestNotificationPermission();
                requestLocationPermission();
                if (Build.VERSION.SDK_INT >= 31) {
                    try {
                        Intent i = new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM, Uri.parse("package:" + getPackageName()));
                        startActivity(i);
                    } catch (Exception ignored) { }
                }
            });
        }

        @JavascriptInterface
        public void testAdhan(String id, String url, int prayerIndex) {
            stopService(new Intent(MainActivity.this, AdhanService.class));
            Intent svc = new Intent(MainActivity.this, AdhanService.class);
            svc.putExtra("prayer", prayerIndex);
            svc.putExtra("id", id == null ? "" : id);
            svc.putExtra("url", url == null ? "" : url);
            svc.putExtra("test", true);
            if (Build.VERSION.SDK_INT >= 26) startForegroundService(svc); else startService(svc);
        }

        @JavascriptInterface
        public void stopAdhan() {
            stopService(new Intent(MainActivity.this, AdhanService.class));
        }

        @JavascriptInterface
        public void downloadAdhan(String id, String url) {
            new Thread(() -> {
                try {
                    URL u = new URL(url);
                    HttpURLConnection conn = (HttpURLConnection) u.openConnection();
                    conn.setConnectTimeout(20000);
                    conn.setReadTimeout(60000);
                    conn.connect();
                    if (conn.getResponseCode() != 200) throw new Exception("HTTP " + conn.getResponseCode());
                    File out = new File(getFilesDir(), "adhan_" + id + ".mp3");
                    File tmp = new File(getFilesDir(), "adhan_" + id + ".tmp");
                    InputStream in = conn.getInputStream();
                    FileOutputStream fos = new FileOutputStream(tmp);
                    byte[] buf = new byte[65536];
                    int n;
                    while ((n = in.read(buf)) > 0) fos.write(buf, 0, n);
                    fos.close();
                    in.close();
                    if (tmp.renameTo(out)) {
                        runOnUiThread(() -> Toast.makeText(MainActivity.this, "تم حفظ الأذان على الجهاز", Toast.LENGTH_SHORT).show());
                    }
                } catch (Exception e) {
                    runOnUiThread(() -> Toast.makeText(MainActivity.this, "تعذر حفظ الأذان", Toast.LENGTH_SHORT).show());
                }
            }).start();
        }

        @JavascriptInterface
        public boolean hasAdhan(String id) {
            return new File(getFilesDir(), "adhan_" + id + ".mp3").exists();
        }

        @JavascriptInterface
        public String version() { return "1.1"; }

        /** حالة الأذان على الجهاز — لعرضها في التطبيق بدل التخمين. */
        @JavascriptInterface
        public String diagnostics() {
            org.json.JSONObject o = new org.json.JSONObject();
            try {
                AlarmManager am = (AlarmManager) getSystemService(ALARM_SERVICE);
                boolean exact = true;
                if (Build.VERSION.SDK_INT >= 31 && am != null) exact = am.canScheduleExactAlarms();
                o.put("sdk", Build.VERSION.SDK_INT);
                o.put("exact", exact);
                o.put("notif", Build.VERSION.SDK_INT < 33 || checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED);
                PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
                o.put("battery", pm != null && pm.isIgnoringBatteryOptimizations(getPackageName()));
                o.put("last", Prefs.lastFired(MainActivity.this));
                o.put("city", Prefs.city(MainActivity.this));
                o.put("tz", Prefs.tz(MainActivity.this));
                long[] up = Alarms.upcoming(MainActivity.this, 3);
                org.json.JSONArray arr = new org.json.JSONArray();
                for (long v : up) arr.put(v);
                o.put("next", arr);
            } catch (Exception e) {
                try { o.put("error", e.getClass().getSimpleName()); } catch (Exception ignored) { }
            }
            return o.toString();
        }

        @JavascriptInterface
        public void testAlarmIn(int seconds) { Alarms.scheduleTest(MainActivity.this, seconds); }

        @JavascriptInterface
        public void openAlarmSettings() {
            runOnUiThread(() -> {
                try {
                    if (Build.VERSION.SDK_INT >= 31) {
                        startActivity(new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM, Uri.parse("package:" + getPackageName())));
                    } else {
                        startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName())));
                    }
                } catch (Exception ignored) { }
            });
        }

        @JavascriptInterface
        public void openNotifSettings() {
            runOnUiThread(() -> {
                try {
                    Intent i = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS);
                    i.putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName());
                    startActivity(i);
                } catch (Exception e) {
                    try { startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName()))); }
                    catch (Exception ignored) { }
                }
            });
        }

        @JavascriptInterface
        public void requestIgnoreBattery() {
            runOnUiThread(() -> {
                try {
                    Intent i = new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:" + getPackageName()));
                    startActivity(i);
                } catch (Exception e) {
                    try { startActivity(new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS)); }
                    catch (Exception ignored) { }
                }
            });
        }
    }
}
