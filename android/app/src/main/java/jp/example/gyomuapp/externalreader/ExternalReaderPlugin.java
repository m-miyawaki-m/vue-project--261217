package jp.example.gyomuapp.externalreader;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.HashMap;
import java.util.Map;
import jp.example.gyomuapp.externalreader.camera.CameraReaderAdapter;
import jp.example.gyomuapp.externalreader.device.DeviceReaderAdapter;

/**
 * メーカー SDK（カメラ用・付属機器用の 2 つ）を Web 側から呼ぶための自作 Capacitor プラグイン（方針書 12.8）。
 *
 * <p>Capacitor を知っているのはこのクラスだけ。JS からの呼び出しを、引数 {@code source}（"camera" / "device"）で選んだ
 * {@link ReaderAdapter} に渡し、結果を JSObject に詰めて返す。連続読み取り・トリガーキーの結果は {@code read} イベントで
 * JS に通知する（どちらの SDK から来たかは {@code source} で分かる）。
 *
 * <p>TS 側の定義は {@code src/shared/scan/devices/externalReader.ts}。メソッド名・引数・戻り値の形はそちらと 1 対 1 で合わせる。
 * 登録は {@code MainActivity} で行う（アプリ内に置いたプラグインは自動では登録されないため）。
 */
@CapacitorPlugin(name = "ExternalReader")
public class ExternalReaderPlugin extends Plugin {

    /** JS へ読み取り結果を通知するイベント名（TS 側の addListener('read', ...) と合わせる） */
    static final String EVENT_READ = "read";
    /** source の値: カメラのメーカー SDK */
    static final String SOURCE_CAMERA = "camera";
    /** source の値: 付属機器のメーカー SDK */
    static final String SOURCE_DEVICE = "device";

    /** source → アダプター */
    private final Map<String, ReaderAdapter> adapters = new HashMap<>();

    /** プラグインの読み込み時: SDK ごとのアダプターを用意し、トリガーキーの結果を JS へ流すようにする */
    @Override
    public void load() {
        adapters.put(SOURCE_CAMERA, new CameraReaderAdapter());
        adapters.put(SOURCE_DEVICE, new DeviceReaderAdapter());
        for (Map.Entry<String, ReaderAdapter> e : adapters.entrySet()) {
            String source = e.getKey();
            e.getValue().setTriggerListener((r) -> notifyRead(source, r));
        }
    }

    /** アプリ終了時: すべての SDK の連続読み取りを止め、切断する */
    @Override
    protected void handleOnDestroy() {
        for (ReaderAdapter a : adapters.values()) {
            a.stopInventory();
            a.close();
        }
    }

    /**
     * SDK が使えるか。引数: {@code source}。戻り値: {@code { available: boolean }}。
     *
     * @param call JS からの呼び出し
     */
    @PluginMethod
    public void isAvailable(PluginCall call) {
        ReaderAdapter adapter = adapterOf(call);
        if (adapter == null) return;
        JSObject ret = new JSObject();
        ret.put("available", adapter.isAvailable());
        call.resolve(ret);
    }

    /**
     * SDK を初期化し、機器に接続する（読み取り画面を開いたとき）。引数: {@code source}。
     *
     * @param call JS からの呼び出し
     */
    @PluginMethod
    public void open(PluginCall call) {
        ReaderAdapter adapter = adapterOf(call);
        if (adapter == null) return;
        try {
            adapter.open();
            call.resolve();
        } catch (ReaderException e) {
            call.reject(e.getMessage(), e.code);
        }
    }

    /**
     * 連続読み取りを止め、切断する（読み取り画面を離れるとき）。引数: {@code source}。
     *
     * @param call JS からの呼び出し
     */
    @PluginMethod
    public void close(PluginCall call) {
        ReaderAdapter adapter = adapterOf(call);
        if (adapter == null) return;
        adapter.stopInventory();
        adapter.close();
        call.resolve();
    }

    /**
     * 1 回読み取る（バーコード／QR／OCR）。
     *
     * <p>引数: {@code source}・{@code type}（必須）、{@code timeoutMs}（任意）。戻り値: {@code { result: ReadResult | null }}。
     *
     * @param call JS からの呼び出し
     */
    @PluginMethod
    public void scan(PluginCall call) {
        ReaderAdapter adapter = adapterOf(call);
        if (adapter == null) return;
        String type = call.getString("type");
        if (type == null) {
            call.reject("type を指定してください", "E_INVALID_ARGUMENT");
            return;
        }
        try {
            ReadResult result = adapter.scan(type, call.getInt("timeoutMs"));
            JSObject ret = new JSObject();
            ret.put("result", result == null ? JSObject.NULL : toJS(call.getString("source"), result));
            call.resolve(ret);
        } catch (ReaderException e) {
            call.reject(e.getMessage(), e.code);
        }
    }

    /**
     * RFID の連続読み取りを始める。読むたびに {@code read} イベントで通知する。
     *
     * <p>引数: {@code source}、{@code power}（"high" / "middle" / "low"。任意）。
     *
     * @param call JS からの呼び出し
     */
    @PluginMethod
    public void startInventory(PluginCall call) {
        ReaderAdapter adapter = adapterOf(call);
        if (adapter == null) return;
        String source = call.getString("source");
        try {
            adapter.startInventory(call.getString("power"), (r) -> notifyRead(source, r));
            call.resolve();
        } catch (ReaderException e) {
            call.reject(e.getMessage(), e.code);
        }
    }

    /**
     * RFID の連続読み取りを止める。読み取り中でなければ何もしない。引数: {@code source}。
     *
     * @param call JS からの呼び出し
     */
    @PluginMethod
    public void stopInventory(PluginCall call) {
        ReaderAdapter adapter = adapterOf(call);
        if (adapter == null) return;
        adapter.stopInventory();
        call.resolve();
    }

    /**
     * 引数 {@code source} のアダプターを返す。不正な値なら呼び出しを reject して null を返す。
     *
     * @param call JS からの呼び出し
     * @return アダプター。不正な source なら null（reject 済み）
     */
    private ReaderAdapter adapterOf(PluginCall call) {
        ReaderAdapter adapter = adapters.get(call.getString("source", ""));
        if (adapter == null) {
            call.reject("source は camera か device を指定してください", "E_INVALID_ARGUMENT");
        }
        return adapter;
    }

    /**
     * 読み取り 1 件を JS へ通知する（連続読み取り・トリガーキー。SDK のスレッドから呼ばれてもよい）。
     *
     * @param source どちらの SDK か
     * @param result 読み取り結果
     */
    private void notifyRead(String source, ReadResult result) {
        notifyListeners(EVENT_READ, toJS(source, result));
    }

    /**
     * 読み取り 1 件を JS の形（TS の ExternalReadResult）に詰める。
     *
     * @param source どちらの SDK か
     * @param r 読み取り結果
     * @return JS へ渡すオブジェクト（symbology が null なら入れない）
     */
    private static JSObject toJS(String source, ReadResult r) {
        JSObject o = new JSObject();
        o.put("source", source);
        o.put("type", r.type);
        o.put("value", r.value);
        if (r.symbology != null) {
            o.put("symbology", r.symbology);
        }
        return o;
    }
}
