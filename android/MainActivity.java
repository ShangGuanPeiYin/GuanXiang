package app.guanxiang.studio;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.os.Build;
import android.graphics.Insets;
import android.view.WindowInsets;
import android.print.PrintManager;
import android.view.View;
import android.webkit.*;
import android.widget.FrameLayout;
import java.io.*;
import java.util.Collections;
import java.util.Locale;

public final class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final String START = "https://" + HOST + "/index.html";
    private WebView web;
    private BackupFiles backups;
    private volatile Uri gateway;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        if (Build.VERSION.SDK_INT >= 30) getWindow().setDecorFitsSystemWindows(false);
        else getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE
            | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        FrameLayout safeArea = new FrameLayout(this);
        safeArea.setBackgroundColor(0xfff6f6ef);
        safeArea.setOnApplyWindowInsetsListener((view, insets) -> {
            if (Build.VERSION.SDK_INT >= 30) {
                Insets safe = insets.getInsets(WindowInsets.Type.systemBars()
                    | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                view.setPadding(safe.left, safe.top, safe.right, safe.bottom);
                return WindowInsets.CONSUMED;
            }
            int left = insets.getSystemWindowInsetLeft(), top = insets.getSystemWindowInsetTop();
            int right = insets.getSystemWindowInsetRight(), bottom = insets.getSystemWindowInsetBottom();
            if (Build.VERSION.SDK_INT >= 28 && insets.getDisplayCutout() != null) {
                android.view.DisplayCutout cutout = insets.getDisplayCutout();
                left = Math.max(left, cutout.getSafeInsetLeft()); top = Math.max(top, cutout.getSafeInsetTop());
                right = Math.max(right, cutout.getSafeInsetRight()); bottom = Math.max(bottom, cutout.getSafeInsetBottom());
            }
            view.setPadding(left, top, right, bottom);
            return insets.consumeSystemWindowInsets();
        });
        web = new WebView(this);
        backups = new BackupFiles(this,web);
        web.setBackgroundColor(0xfff6f6ef);
        safeArea.addView(web,new FrameLayout.LayoutParams(-1,-1));
        setContentView(safeArea);
        View decor = getWindow().getDecorView();
        decor.setSystemUiVisibility(decor.getSystemUiVisibility() | View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR
            | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        web.setWebViewClient(new LocalClient());
        web.setWebChromeClient(new WebChromeClient());
        web.addJavascriptInterface(new AppBridge(), "GuanxiangAndroid");
        if (state == null || web.restoreState(state) == null) web.loadUrl(START);
    }
    private final class LocalClient extends WebViewClient {
        @Override public void onPageFinished(WebView view, String address) {
            if (START.equals(Uri.parse(address).buildUpon().fragment(null).build().toString()))
                view.evaluateJavascript("window.print=function(){window.GuanxiangAndroid.printChart();}",null);
        }
        @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            return !START.equals(request.getUrl().buildUpon().fragment(null).build().toString());
        }
        @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            String path = uri.getPath();
            if (path == null || path.contains("..") || path.contains("\\")) return blocked();
            if ("https".equals(uri.getScheme()) && HOST.equals(uri.getEncodedAuthority()) && "GET".equals(request.getMethod())) {
                try {
                    String asset = path.length() <= 1 ? "index.html" : path.substring(1);
                    return new WebResourceResponse(mime(asset), null, getAssets().open(asset));
                } catch (IOException ex) { return blocked(); }
            }
            Uri allowed = gateway;
            if (allowed != null && "https".equals(uri.getScheme()) && allowed.getEncodedAuthority().equals(uri.getEncodedAuthority())) {
                String prefix = allowed.getPath() == null ? "" : allowed.getPath().replaceAll("/+$", "");
                boolean status = path.equals(prefix + "/v1/status"), charts = path.equals(prefix + "/v1/charts");
                if ((status || charts) && !request.isForMainFrame() &&
                    ("GET".equals(request.getMethod()) || "OPTIONS".equals(request.getMethod()) ||
                     (charts && "POST".equals(request.getMethod())))) return null;
            }
            return blocked();
        }
    }
    private static WebResourceResponse blocked() {
        return new WebResourceResponse("text/plain","UTF-8",404,"Not Found",Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));
    }
    private static String mime(String asset) {
        String name = asset.toLowerCase(Locale.ROOT);
        if (name.endsWith(".html")) return "text/html";
        if (name.endsWith(".js")) return "application/javascript";
        if (name.endsWith(".css")) return "text/css";
        if (name.endsWith(".json") || name.endsWith(".webmanifest")) return "application/json";
        if (name.endsWith(".svg")) return "image/svg+xml";
        if (name.endsWith(".png")) return "image/png";
        if (name.endsWith(".webp")) return "image/webp";
        if (name.endsWith(".woff2")) return "font/woff2";
        return "text/plain";
    }
    private final class AppBridge {
        @JavascriptInterface public boolean beginBackup(String key,String mode,String name){return backups.begin(key,mode,name);}
        @JavascriptInterface public boolean putBackupPart(String key,String segment){return backups.put(key,segment);}
        @JavascriptInterface public void chooseBackup(String key){backups.choose(key);}
        @JavascriptInterface public String getBackupPart(String key,int offset){return backups.take(key,offset);}
        @JavascriptInterface public void finishBackup(String key){backups.finish(key);}
        @JavascriptInterface public void printChart() {
            runOnUiThread(() -> {
                String address = web.getUrl();
                if (isFinishing() || address == null || !START.equals(Uri.parse(address).buildUpon().fragment(null).build().toString())) return;
                PrintManager printer = (PrintManager)getSystemService(PRINT_SERVICE);
                if (printer != null) printer.print("观象 · 排盘",web.createPrintDocumentAdapter("观象排盘"),null);
            });
        }
        @JavascriptInterface public void allowGateway(String address) {
            gateway = null;
            if (address == null || address.isEmpty()) return;
            Uri uri = Uri.parse(address);
            if ("https".equals(uri.getScheme()) && uri.getHost() != null && uri.getUserInfo() == null &&
                uri.getQuery() == null && uri.getFragment() == null && !HOST.equals(uri.getHost())) gateway = uri;
        }
    }
    @Override protected void onActivityResult(int request,int result,Intent intent) {
        super.onActivityResult(request,result,intent);
        if(request==BackupFiles.REQUEST)backups.selected(result,intent);
    }
    @Override protected void onSaveInstanceState(Bundle state) { super.onSaveInstanceState(state); web.saveState(state); }
    @Override public void onBackPressed() {
        web.evaluateJavascript("(function(){var d=document.querySelector('dialog[open]');"
                +"if(d){if(d.dispatchEvent(new Event('cancel',{cancelable:true})))d.close();return true;}"
                +"var m=document.querySelector('.mobile-close');if(m&&m.offsetParent&&document.querySelector('body.menu-open')){m.click();return true;}return false;})()", handled -> {
            if (!"true".equals(handled)) { if (web.canGoBack()) web.goBack(); else finish(); }
        });
    }
}
