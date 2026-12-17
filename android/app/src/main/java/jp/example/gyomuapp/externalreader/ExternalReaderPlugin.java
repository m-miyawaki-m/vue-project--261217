package jp.example.gyomuapp.externalreader;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * 外部機器（メーカー SDK .aar）を Web 側から呼ぶための自作 Capacitor プラグイン（方針書 12.8）。
 *
 * <p>Capacitor を知っているのはこのクラスだけ。JS からの呼び出しを受けて {@link ReaderAdapter} に渡し、
 * 結果を JSObject に詰めて返す。連続読み取り・トリガーキーの結果は {@code read} イベントで JS に通知する。
 *
 * <p>TS 側の定義は {@code src/shared/scan/devices/externalReader.ts}。メソッド名・引数・戻り値の形はそちらと 1 対 1 で合わせる。
 * 登録は {@code MainActivity} で行う（アプリ内に置いたプラグインは自動では登録されないため）。
 */
@CapacitorPlugin(name = "ExternalReader")
public class ExternalReaderPlugin extends Plugin {

    /** JS へ読み取り結果を通知するイベント名（TS 側の addListener('read', ...) と合わせる） */
    static final String EVENT_READ = "read";

    /** 使うアダプター。SDK が届いたら {@link #load()} で差し替える */
    private ReaderAdapter adapter;

    /** プラグインの読み込み時: 使うアダプターを決め、トリガーキーの結果を JS へ流すようにする */
    @Override
    public void load() {
        // TODO(SDK): メーカー SDK が届いたら new XxxReaderAdapter(getContext()) に替える
        adapter = new UnavailableReaderAdapter();
        adapter.setTriggerListener(this::notifyRead);
    }

    /** 画面を閉じるとき（アプリ終了時）: 連続読み取りを止め、機器を切断する */
    @Override
    protected void handleOnDestroy() {
        adapter.stopInventory();
        adapter.close();
    }

    /**
     * 外部機器が使えるか。戻り値: {@code { available: boolean }}。
     *
     * @param call JS からの呼び出し（引数なし）
     */
    @PluginMethod
    public void isAvailable(PluginCall call) {
        JSObject ret = new JSObject();
        ret.put("available", adapter.isAvailable());
        call.resolve(ret);
    }

    /**
     * SDK を初期化し、機器に接続する。読み取り画面を開いたときに呼ばれる。
     *
     * @param call JS からの呼び出し（引数なし）
     */
    @PluginMethod
    public void open(PluginCall call) {
        try {
            adapter.open();
            call.resolve();
        } catch (ReaderException e) {
            call.reject(e.getMessage(), e.code);
        }
    }

    /**
     * 連続読み取りを止め、機器を切断する。読み取り画面を離れるときに呼ばれる。
     *
     * @param call JS からの呼び出し（引数なし）
     */
    @PluginMethod
    public void close(PluginCall call) {
        adapter.stopInventory();
        adapter.close();
        call.resolve();
    }

    /**
     * 1 回読み取る（バーコード／QR／OCR）。
     *
     * <p>引数: {@code type}（必須）、{@code timeoutMs}（任意）。戻り値: {@code { result: ReadResult | null }}。
     *
     * @param call JS からの呼び出し
     */
    @PluginMethod
    public void scan(PluginCall call) {
        String type = call.getString("type");
        if (type == null) {
            call.reject("type を指定してください", "E_INVALID_ARGUMENT");
            return;
        }
        try {
            ReadResult result = adapter.scan(type, call.getInt("timeoutMs"));
            JSObject ret = new JSObject();
            ret.put("result", result == null ? JSObject.NULL : toJS(result));
            call.resolve(ret);
        } catch (ReaderException e) {
            call.reject(e.getMessage(), e.code);
        }
    }

    /**
     * RFID の連続読み取りを始める。読むたびに {@code read} イベントで通知する。
     *
     * <p>引数: {@code power}（"high" / "middle" / "low"。任意）。
     *
     * @param call JS からの呼び出し
     */
    @PluginMethod
    public void startInventory(PluginCall call) {
        try {
            adapter.startInventory(call.getString("power"), this::notifyRead);
            call.resolve();
        } catch (ReaderException e) {
            call.reject(e.getMessage(), e.code);
        }
    }

    /**
     * RFID の連続読み取りを止める。読み取り中でなければ何もしない。
     *
     * @param call JS からの呼び出し（引数なし）
     */
    @PluginMethod
    public void stopInventory(PluginCall call) {
        adapter.stopInventory();
        call.resolve();
    }

    /**
     * 読み取り 1 件を JS へ通知する（連続読み取り・トリガーキー。SDK のスレッドから呼ばれてもよい）。
     *
     * @param result 読み取り結果
     */
    private void notifyRead(ReadResult result) {
        notifyListeners(EVENT_READ, toJS(result));
    }

    /**
     * 読み取り 1 件を JS の形（TS の ExternalReadResult）に詰める。
     *
     * @param r 読み取り結果
     * @return JS へ渡すオブジェクト（symbology が null なら入れない）
     */
    private static JSObject toJS(ReadResult r) {
        JSObject o = new JSObject();
        o.put("type", r.type);
        o.put("value", r.value);
        if (r.symbology != null) {
            o.put("symbology", r.symbology);
        }
        return o;
    }
}
