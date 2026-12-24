package com.tararam.arena;

import android.app.Activity;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import com.android.billingclient.api.AcknowledgePurchaseParams;
import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClient.BillingResponseCode;
import com.android.billingclient.api.BillingClient.ProductType;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.BillingFlowParams.ProductDetailsParams;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.ConsumeParams;
import com.android.billingclient.api.PendingPurchasesParams;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.ProductDetails.OneTimePurchaseOfferDetails;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.android.billingclient.api.QueryPurchasesParams;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Покупки Google Play. Игра сама выдаёт набор и сохраняет его, и только после этого
 * покупка подтверждается. Если телефон выключился посередине, она придёт ещё раз.
 */
final class Shop {
	private final Activity activity;
	private final BillingClient client;
	private final Map<String, ProductDetails> goods = new HashMap<>();
	private final List<String> ids = new ArrayList<>();
	private WebView web;
	private boolean connecting;
	private boolean closed;

	Shop(Activity activity) {
		this.activity = activity;
		client = BillingClient.newBuilder(activity)
				.setListener((r, purchases) -> ui(() -> onBought(r, purchases)))
				.enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
				.enableAutoServiceReconnection()
				.build();
	}

	void attach(WebView web) {
		this.web = web;
		web.addJavascriptInterface(new Bridge(), "PlayShop");
	}

	/** Игра снова на экране: могла завершиться покупка, которая ждала оплаты. */
	void refresh() {
		if (!ids.isEmpty() && client.isReady()) loadPurchases();
	}

	void close() {
		closed = true;
		client.endConnection();
	}

	/** Эти методы вызывает js/play.js. */
	private final class Bridge {
		@JavascriptInterface
		public void start(String json) {
			ui(() -> {
				try {
					JSONArray a = new JSONArray(json);
					ids.clear();
					for (int i = 0; i < a.length(); i++) ids.add(a.getString(i));
				} catch (JSONException e) {
					return;
				}
				connect();
			});
		}

		@JavascriptInterface
		public void buy(String id) {
			ui(() -> launch(id));
		}
	}

	private void ui(Runnable r) {
		activity.runOnUiThread(() -> {
			if (!closed) r.run();
		});
	}

	private void connect() {
		if (client.isReady()) {
			load();
			return;
		}
		if (connecting) return;
		connecting = true;
		client.startConnection(new BillingClientStateListener() {
			@Override
			public void onBillingSetupFinished(BillingResult r) {
				ui(() -> {
					connecting = false;
					if (ok(r)) load();
				});
			}

			@Override
			public void onBillingServiceDisconnected() {
				ui(() -> connecting = false);
			}
		});
	}

	private void load() {
		List<QueryProductDetailsParams.Product> list = new ArrayList<>();
		for (String id : ids) list.add(QueryProductDetailsParams.Product.newBuilder().setProductId(id).setProductType(ProductType.INAPP).build());
		client.queryProductDetailsAsync(QueryProductDetailsParams.newBuilder().setProductList(list).build(), (r, found) -> ui(() -> {
			if (!ok(r)) return;
			goods.clear();
			JSONObject prices = new JSONObject();
			for (ProductDetails p : found.getProductDetailsList()) {
				OneTimePurchaseOfferDetails offer = offer(p);
				if (offer == null) continue;
				goods.put(p.getProductId(), p);
				try {
					prices.put(p.getProductId(), offer.getFormattedPrice());
				} catch (JSONException e) {
					throw new IllegalStateException(e);
				}
			}
			web.evaluateJavascript("window.tararamPlay && tararamPlay.prices(" + prices + ")", null);
		}));
		loadPurchases();
	}

	private static OneTimePurchaseOfferDetails offer(ProductDetails p) {
		if (p.getOneTimePurchaseOfferDetails() != null) return p.getOneTimePurchaseOfferDetails();
		List<OneTimePurchaseOfferDetails> all = p.getOneTimePurchaseOfferDetailsList();
		return all == null || all.isEmpty() ? null : all.get(0);
	}

	private void launch(String id) {
		ProductDetails p = goods.get(id);
		if (p == null) {
			status("error");
			return;
		}
		ProductDetailsParams.Builder item = ProductDetailsParams.newBuilder().setProductDetails(p);
		OneTimePurchaseOfferDetails offer = offer(p);
		if (offer != null && offer.getOfferToken() != null && !offer.getOfferToken().isEmpty()) item.setOfferToken(offer.getOfferToken());
		BillingResult r = client.launchBillingFlow(activity, BillingFlowParams.newBuilder().setProductDetailsParamsList(Collections.singletonList(item.build())).build());
		if (!ok(r)) onBought(r, null);
	}

	private void onBought(BillingResult r, List<Purchase> purchases) {
		switch (r.getResponseCode()) {
			case BillingResponseCode.OK:
				if (purchases == null) return;
				deliver(purchases);
				for (Purchase p : purchases) if (p.getPurchaseState() == Purchase.PurchaseState.PENDING) status("pending");
				break;
			case BillingResponseCode.USER_CANCELED:
				break;
			case BillingResponseCode.ITEM_ALREADY_OWNED:
				loadPurchases();
				break;
			default:
				status("error");
		}
	}

	private void loadPurchases() {
		client.queryPurchasesAsync(QueryPurchasesParams.newBuilder().setProductType(ProductType.INAPP).build(), (r, list) -> ui(() -> {
			if (ok(r)) deliver(list);
		}));
	}

	/** Отдаёт оплаченное игре и закрывает только то, что она подтвердила. */
	private void deliver(List<Purchase> purchases) {
		JSONArray list = new JSONArray();
		Map<String, Purchase> paid = new HashMap<>();
		for (Purchase p : purchases) {
			if (p.getPurchaseState() != Purchase.PurchaseState.PURCHASED) continue;
			paid.put(p.getPurchaseToken(), p);
			for (String id : p.getProducts()) {
				try {
					list.put(new JSONObject().put("id", id).put("token", p.getPurchaseToken()).put("count", p.getQuantity()));
				} catch (JSONException e) {
					throw new IllegalStateException(e);
				}
			}
		}
		if (paid.isEmpty()) return;
		web.evaluateJavascript("window.tararamPlay ? tararamPlay.bought(" + list + ") : []", (answer) -> {
			try {
				JSONArray done = new JSONArray(answer);
				for (int i = 0; i < done.length(); i++) {
					JSONObject d = done.getJSONObject(i);
					Purchase p = paid.get(d.getString("token"));
					if (p != null) finish(p, d.getBoolean("again"));
				}
			} catch (JSONException e) {
				// игра ещё не готова: покупка придёт при следующей проверке
			}
		});
	}

	private void finish(Purchase p, boolean again) {
		if (again) client.consumeAsync(ConsumeParams.newBuilder().setPurchaseToken(p.getPurchaseToken()).build(), (r, token) -> {});
		else if (!p.isAcknowledged()) client.acknowledgePurchase(AcknowledgePurchaseParams.newBuilder().setPurchaseToken(p.getPurchaseToken()).build(), (r) -> {});
	}

	private void status(String s) {
		web.evaluateJavascript("window.tararamPlay && tararamPlay.status('" + s + "')", null);
	}

	private static boolean ok(BillingResult r) {
		return r.getResponseCode() == BillingResponseCode.OK;
	}
}
