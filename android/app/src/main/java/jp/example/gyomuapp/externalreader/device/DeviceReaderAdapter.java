package jp.example.gyomuapp.externalreader.device;

import jp.example.gyomuapp.externalreader.ReadListener;
import jp.example.gyomuapp.externalreader.ReadResult;
import jp.example.gyomuapp.externalreader.ReaderAdapter;
import jp.example.gyomuapp.externalreader.ReaderException;

/**
 * 付属機器のメーカー SDK（android/app/libs/ の .aar）を包むアダプター（方針書 12.8）。
 *
 * <p>SDK の呼び方はこのクラスだけ、SDK の型から {@link ReadResult} への変換は {@link DeviceResultMapper} だけが知る。
 * SDK が未配置の今は「使えない」を返す空の実装（{@link #isAvailable()} が false なので、Web 側は次の候補へ進む）。
 *
 * <p>SDK が届いたら: libs/ に .aar を置き、各メソッドの TODO(SDK) を SDK の呼び出しに置き換える。
 */
public class DeviceReaderAdapter implements ReaderAdapter {

    /** SDK が組み込まれていないときのエラーコード */
    static final String E_UNAVAILABLE = "E_UNAVAILABLE";

    @Override
    public boolean isAvailable() {
        // TODO(SDK): SDK が初期化できるか・機器が使えるかを返す
        return false;
    }

    @Override
    public void open() throws ReaderException {
        // TODO(SDK): SDK の初期化・接続
    }

    @Override
    public void close() {
        // TODO(SDK): 切断・解放（開いていなければ何もしない）
    }

    @Override
    public ReadResult scan(String type, Integer timeoutMs) throws ReaderException {
        // TODO(SDK): SDK で 1 回読み取り、DeviceResultMapper.toReadResult(...) で変換して返す
        return null;
    }

    @Override
    public void startInventory(String power, ReadListener listener) throws ReaderException {
        // TODO(SDK): power を SDK の出力値に直して連続読み取りを始め、読むたびに listener.onRead(...) を呼ぶ
        throw new ReaderException(E_UNAVAILABLE, "付属機器の SDK が組み込まれていません");
    }

    @Override
    public void stopInventory() {
        // TODO(SDK): 連続読み取りの停止（読み取り中でなければ何もしない）
    }

    @Override
    public void setTriggerListener(ReadListener listener) {
        // TODO(SDK): トリガーキーで読んだ値を listener.onRead(DeviceResultMapper.toReadResult(...)) で流す
    }
}
