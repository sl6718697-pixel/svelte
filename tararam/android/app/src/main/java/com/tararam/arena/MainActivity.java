package com.tararam.arena;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import android.window.OnBackInvokedDispatcher;

import java.io.IOException;
import java.io.InputStream;

/** Показывает игру, которая лежит внутри приложения в assets/game. */
public class MainActivity extends Activity {
	// Адрес зарезервирован Google для файлов приложения, в интернет запрос не уходит.
	private static final String HOST = "appassets.androidplatform.net";
	private static final String START = "https://" + HOST + "/index.html";

	private FrameLayout root;
	private WebView web;
	private Shop shop;

	@Override
	protected void onCreate(Bundle state) {
		super.onCreate(state);
		getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
		if (Build.VERSION.SDK_INT >= 28) {
			WindowManager.LayoutParams p = getWindow().getAttributes();
			p.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
			getWindow().setAttributes(p);
		}
		shop = new Shop(this);
		root = new FrameLayout(this);
		setContentView(root);
		openGame();
		if (Build.VERSION.SDK_INT >= 33) {
			getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::goBack);
		}
	}

	private void openGame() {
		web = new WebView(this);
		web.setBackgroundColor(getColor(R.color.curtain));
		web.setOverScrollMode(View.OVER_SCROLL_NEVER);
		WebSettings s = web.getSettings();
		s.setJavaScriptEnabled(true);
		s.setDomStorageEnabled(true);
		s.setMediaPlaybackRequiresUserGesture(false);
		s.setAllowFileAccess(false);
		s.setAllowContentAccess(false);
		s.setTextZoom(100);
		web.setWebViewClient(new Client());
		shop.attach(web);
		root.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
		web.loadUrl(START);
	}

	private class Client extends WebViewClient {
		@Override
		public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
			Uri u = r.getUrl();
			if (!HOST.equals(u.getHost()) || u.getPath() == null) return null;
			String path = u.getPath().substring(1);
			try {
				InputStream in = getAssets().open("game/" + path);
				return new WebResourceResponse(type(path), path.endsWith(".woff2") || path.endsWith(".png") ? null : "UTF-8", in);
			} catch (IOException e) {
				return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", null, null);
			}
		}

		@Override
		public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
			if (HOST.equals(r.getUrl().getHost())) return false;
			try {
				startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl()));
			} catch (ActivityNotFoundException e) {
				Toast.makeText(MainActivity.this, R.string.no_browser, Toast.LENGTH_LONG).show();
			}
			return true;
		}

		// Телефону не хватило памяти: открываем игру заново вместо вылета
		@Override
		public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
			if (v == web) {
				root.removeView(v);
				v.destroy();
				openGame();
			}
			return true;
		}
	}

	private static String type(String path) {
		if (path.endsWith(".html")) return "text/html";
		if (path.endsWith(".js")) return "text/javascript";
		if (path.endsWith(".css")) return "text/css";
		if (path.endsWith(".png")) return "image/png";
		if (path.endsWith(".woff2")) return "font/woff2";
		return "text/plain";
	}

	private void goBack() {
		web.evaluateJavascript("window.tararamBack ? tararamBack() : false", (r) -> {
			if ("true".equals(r)) return;
			if (web.canGoBack()) web.goBack();
			else moveTaskToBack(true);
		});
	}

	@Override
	@SuppressWarnings("deprecation")
	public void onBackPressed() {
		goBack();
	}

	@Override
	protected void onResume() {
		super.onResume();
		web.onResume();
		shop.refresh();
	}

	@Override
	protected void onPause() {
		web.onPause();
		super.onPause();
	}

	@Override
	protected void onDestroy() {
		shop.close();
		root.removeAllViews();
		web.destroy();
		super.onDestroy();
	}

	@Override
	public void onWindowFocusChanged(boolean focus) {
		super.onWindowFocusChanged(focus);
		if (focus) hideBars();
	}

	@SuppressWarnings("deprecation")
	private void hideBars() {
		if (Build.VERSION.SDK_INT >= 30) {
			getWindow().setDecorFitsSystemWindows(false);
			WindowInsetsController c = getWindow().getInsetsController();
			if (c == null) return;
			c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
			c.hide(WindowInsets.Type.systemBars());
		} else {
			getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
		}
	}
}
