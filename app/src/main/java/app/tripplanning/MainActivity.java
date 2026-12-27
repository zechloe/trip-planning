package app.tripplanning;

import android.Manifest;
import android.app.Activity;
import android.app.NotificationManager;
import android.content.ClipData;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.graphics.Color;
import android.graphics.Insets;
import android.hardware.biometrics.BiometricManager;
import android.hardware.biometrics.BiometricPrompt;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.CancellationSignal;
import android.os.PowerManager;
import android.provider.DocumentsContract;
import android.provider.OpenableColumns;
import android.provider.Settings;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Date;
import java.util.List;
import java.util.Locale;

public class MainActivity extends Activity {
    private static final int PICK_FILE = 1, PICK_FOLDER = 2, PICK_BACKUP = 3, PICK_WEB = 4;
    private WebView web;
    private FrameLayout root;
    private ValueCallback<Uri[]> webFiles;
    private boolean ready;

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        Alarms.channels(this);
        if ((getApplicationInfo().flags & android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE) != 0)
            WebView.setWebContentsDebuggingEnabled(true);
        root = new FrameLayout(this);
        root.setBackgroundColor(Look.get(this, "bg"));
        web = new WebView(this);
        web.setBackgroundColor(Color.TRANSPARENT);
        root.addView(web);
        setContentView(root);
        // keep clear of the status bar, the navigation buttons and the keyboard
        root.setOnApplyWindowInsetsListener((v, in) -> {
            if (Build.VERSION.SDK_INT >= 30) {
                Insets bars = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                Insets ime = in.getInsets(WindowInsets.Type.ime());
                v.setPadding(bars.left, bars.top, bars.right, Math.max(bars.bottom, ime.bottom));
            }
            return WindowInsets.CONSUMED;
        });
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setTextZoom(100);
        web.addJavascriptInterface(new Bridge(), "App");
        web.setOnLongClickListener(v -> !v.hasFocus() || web.getHitTestResult().getType() != WebView.HitTestResult.EDIT_TEXT_TYPE);
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if ("http".equals(u.getScheme()) || "https".equals(u.getScheme())) start(new Intent(Intent.ACTION_VIEW, u));
                return true;
            }

            @Override
            public void onPageFinished(WebView v, String url) {
                ready = true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> done, FileChooserParams p) {
                if (webFiles != null) webFiles.onReceiveValue(null);
                webFiles = done;
                Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
                startActivityForResult(i, PICK_WEB);
                return true;
            }
        });
        web.loadUrl("file:///android_asset/index.html");
        if (Build.VERSION.SDK_INT >= 33 && saved == null
                && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED)
            requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 1);
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (ready) js("window.onResume && onResume()");
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] p, int[] r) {
        if (ready) js("window.onResume && onResume()");
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        web.evaluateJavascript("window.handleBack ? handleBack() : false", used -> {
            if (!"true".equals(used)) moveTaskToBack(true);
        });
    }

    private void js(String code) {
        web.evaluateJavascript(code, null);
    }

    private boolean start(Intent i) {
        try {
            startActivity(i);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    private boolean readable(Uri u) {
        try (android.os.ParcelFileDescriptor f = getContentResolver().openFileDescriptor(u, "r")) {
            return f != null;
        } catch (Exception e) {
            return false;
        }
    }

    private String nameOf(Uri u) {
        try (Cursor c = getContentResolver().query(u, new String[]{OpenableColumns.DISPLAY_NAME}, null, null, null)) {
            if (c != null && c.moveToFirst()) return c.getString(0);
        } catch (Exception ignored) {
        }
        return "File";
    }

    @Override
    protected void onActivityResult(int code, int result, Intent data) {
        Uri u = result == RESULT_OK && data != null ? data.getData() : null;
        if (code == PICK_WEB) {
            if (webFiles != null) webFiles.onReceiveValue(u == null ? null : new Uri[]{u});
            webFiles = null;
            return;
        }
        if (u == null) return;
        if (code == PICK_FILE) {
            try {
                getContentResolver().takePersistableUriPermission(u, Intent.FLAG_GRANT_READ_URI_PERMISSION);
            } catch (SecurityException ignored) {
            }
            String type = getContentResolver().getType(u);
            js("onPicked(" + JSONObject.quote(u.toString()) + "," + JSONObject.quote(nameOf(u)) + ","
                    + JSONObject.quote(type == null ? "*/*" : type) + ")");
        } else if (code == PICK_FOLDER) {
            getContentResolver().takePersistableUriPermission(u,
                    Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
            getSharedPreferences("app", 0).edit().putString("folder", u.toString()).apply();
            String id = DocumentsContract.getTreeDocumentId(u);
            String path = id.substring(id.indexOf(':') + 1).replace("/", " › ");
            js("onFolder(" + JSONObject.quote(path.isEmpty() ? "Phone Storage" : path) + ")");
        } else if (code == PICK_BACKUP) {
            try (InputStream in = getContentResolver().openInputStream(u)) {
                ByteArrayOutputStream out = new ByteArrayOutputStream();
                byte[] b = new byte[8192];
                for (int n; (n = in.read(b)) > 0 && out.size() < 20_000_000; ) out.write(b, 0, n);
                js("onBackup(" + JSONObject.quote(out.toString("UTF-8")) + ")");
            } catch (Exception e) {
                js("toast('That file couldn’t be read')");
            }
        }
    }

    /** What the screens can ask the phone to do. */
    private class Bridge {
        @JavascriptInterface
        public String load(String name) {
            return Store.read(MainActivity.this, name);
        }

        @JavascriptInterface
        public void save(String main, String locked) {
            Store.write(MainActivity.this, "state", main);
            Store.write(MainActivity.this, "locked", locked);
        }

        @JavascriptInterface
        public void setAlarms(String json) {
            Alarms.set(MainActivity.this, json);
        }

        @JavascriptInterface
        public void setColors(String bg, String card, String acc, String on, String ink) {
            Look.set(MainActivity.this, bg, card, acc, on, ink);
            runOnUiThread(() -> {
                int c = Color.parseColor(bg);
                root.setBackgroundColor(c);
                getWindow().setStatusBarColor(c);
                getWindow().setNavigationBarColor(c);
            });
        }

        @JavascriptInterface
        public void shareText(String text) {
            runOnUiThread(() -> start(Intent.createChooser(
                    new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text), null)));
        }

        @JavascriptInterface
        public boolean shareFiles(String json) {
            try {
                JSONArray a = new JSONArray(json);
                ArrayList<Uri> list = new ArrayList<>();
                for (int n = 0; n < a.length(); n++) {
                    Uri u = Uri.parse(a.getString(n));
                    if (!readable(u)) return false;
                    list.add(u);
                }
                String type = list.size() == 1 ? getContentResolver().getType(list.get(0)) : null;
                Intent i = new Intent(list.size() == 1 ? Intent.ACTION_SEND : Intent.ACTION_SEND_MULTIPLE)
                        .setType(type == null ? "*/*" : type)
                        .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                if (list.size() == 1) i.putExtra(Intent.EXTRA_STREAM, list.get(0));
                else i.putParcelableArrayListExtra(Intent.EXTRA_STREAM, list);
                ClipData clip = ClipData.newRawUri("", list.get(0));
                for (int n = 1; n < list.size(); n++) clip.addItem(new ClipData.Item(list.get(n)));
                i.setClipData(clip);
                runOnUiThread(() -> start(Intent.createChooser(i, null)));
                return true;
            } catch (Exception e) {
                return false;
            }
        }

        @JavascriptInterface
        public boolean openUri(String uri, String mime, boolean choose) {
            Uri u = Uri.parse(uri);
            if (!readable(u)) return false;
            Intent i = new Intent(Intent.ACTION_VIEW).setDataAndType(u, mime).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            runOnUiThread(() -> {
                if (!start(choose ? Intent.createChooser(i, null) : i)) js("toast('No app on this phone opens that file')");
            });
            return true;
        }

        @JavascriptInterface
        public void pickFile() {
            runOnUiThread(() -> startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT)
                    .addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), PICK_FILE));
        }

        @JavascriptInterface
        public void pickFolder() {
            runOnUiThread(() -> startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE), PICK_FOLDER));
        }

        @JavascriptInterface
        public void pickBackup() {
            runOnUiThread(() -> startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT)
                    .addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), PICK_BACKUP));
        }

        /** Returns what went wrong, or nothing. */
        @JavascriptInterface
        public String writeBackup(String json, boolean monthly) {
            try {
                Uri tree = Uri.parse(getSharedPreferences("app", 0).getString("folder", ""));
                Uri dir = DocumentsContract.buildDocumentUriUsingTree(tree, DocumentsContract.getTreeDocumentId(tree));
                String name = "Trip-Planning-" + (monthly ? "monthly-" : "backup-")
                        + new SimpleDateFormat("yyyy-MM-dd-HHmmss", Locale.CANADA).format(new Date()) + ".json";
                Uri file = DocumentsContract.createDocument(getContentResolver(), dir, "application/json", name);
                try (OutputStream o = getContentResolver().openOutputStream(file)) {
                    o.write(json.getBytes("UTF-8"));
                }
                if (monthly) prune(tree);
                return "";
            } catch (Exception e) {
                return "Couldn’t back up. Choose the folder again.";
            }
        }

        private void prune(Uri tree) {
            Uri kids = DocumentsContract.buildChildDocumentsUriUsingTree(tree, DocumentsContract.getTreeDocumentId(tree));
            List<String[]> old = new ArrayList<>();
            try (Cursor c = getContentResolver().query(kids, new String[]{
                    DocumentsContract.Document.COLUMN_DISPLAY_NAME, DocumentsContract.Document.COLUMN_DOCUMENT_ID}, null, null, null)) {
                while (c != null && c.moveToNext())
                    if (c.getString(0).startsWith("Trip-Planning-monthly-")) old.add(new String[]{c.getString(0), c.getString(1)});
            }
            Collections.sort(old, (a, b) -> b[0].compareTo(a[0]));
            for (int n = 3; n < old.size(); n++) {
                try {
                    DocumentsContract.deleteDocument(getContentResolver(), DocumentsContract.buildDocumentUriUsingTree(tree, old.get(n)[1]));
                } catch (Exception ignored) {
                }
            }
        }

        @JavascriptInterface
        public void auth() {
            runOnUiThread(() -> {
                if (Build.VERSION.SDK_INT < 30) {
                    js("onAuth(true)");
                    return;
                }
                int allowed = BiometricManager.Authenticators.BIOMETRIC_WEAK | BiometricManager.Authenticators.DEVICE_CREDENTIAL;
                android.app.KeyguardManager lock = getSystemService(android.app.KeyguardManager.class);
                if (!lock.isDeviceSecure()) {
                    // without any screen lock there is nothing to check against
                    js("toast('Set a screen lock on your phone to guard locked files');onAuth(true)");
                    return;
                }
                new BiometricPrompt.Builder(MainActivity.this)
                        .setTitle("Locked File")
                        .setAllowedAuthenticators(allowed)
                        .build()
                        .authenticate(new CancellationSignal(), getMainExecutor(), new BiometricPrompt.AuthenticationCallback() {
                            @Override
                            public void onAuthenticationSucceeded(BiometricPrompt.AuthenticationResult r) {
                                js("onAuth(true)");
                            }

                            @Override
                            public void onAuthenticationError(int c, CharSequence m) {
                                js("onAuth(false)");
                            }
                        });
            });
        }

        @JavascriptInterface
        public String perms() {
            try {
                NotificationManager n = getSystemService(NotificationManager.class);
                return new JSONObject()
                        .put("note", n.areNotificationsEnabled())
                        .put("alarm", Alarms.exactAllowed(MainActivity.this))
                        .put("full", Build.VERSION.SDK_INT < 34 || n.canUseFullScreenIntent())
                        .put("batt", getSystemService(PowerManager.class).isIgnoringBatteryOptimizations(getPackageName()))
                        .toString();
            } catch (Exception e) {
                return "{}";
            }
        }

        @JavascriptInterface
        public void askPerm(String key) {
            runOnUiThread(() -> {
                Uri me = Uri.parse("package:" + getPackageName());
                Intent app = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName());
                if (key.equals("note")) start(app);
                else if (key.equals("alarm") && Build.VERSION.SDK_INT >= 31)
                    start(new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM, me));
                else if (key.equals("full") && Build.VERSION.SDK_INT >= 34)
                    start(new Intent(Settings.ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT, me));
                else if (key.equals("batt")) start(new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, me));
            });
        }
    }
}
