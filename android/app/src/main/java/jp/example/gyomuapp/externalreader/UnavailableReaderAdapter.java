package jp.example.gyomuapp.externalreader;

/**
 * メーカー SDK が未配置のときの空のアダプター（今はこれを使う）。
 *
 * <p>{@link #isAvailable()} が常に false なので、Web 側の {@code getDevice()} は外部機器を使わず、次の候補へ進む。
 * SDK が届いたら {@code XxxReaderAdapter} を作り、{@link ExternalReaderPlugin#load()} で差し替える。
 */
public class UnavailableReaderAdapter implements ReaderAdapter {

    /** 使えないときに返すエラーコード */
    static final String E_UNAVAILABLE = "E_UNAVAILABLE";

    @Override
    public boolean isAvailable() {
        return false;
    }

    @Override
    public void open() {
        // SDK がないので何もしない
    }

    @Override
    public void close() {
        // SDK がないので何もしない
    }

    @Override
    public ReadResult scan(String type, Integer timeoutMs) {
        return null;
    }

    @Override
    public void startInventory(String power, ReadListener listener) throws ReaderException {
        throw new ReaderException(E_UNAVAILABLE, "外部機器の SDK が組み込まれていません");
    }

    @Override
    public void stopInventory() {
        // 読み取っていないので何もしない
    }

    @Override
    public void setTriggerListener(ReadListener listener) {
        // トリガーキーは届かない
    }
}
