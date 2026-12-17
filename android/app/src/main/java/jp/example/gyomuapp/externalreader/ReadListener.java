package jp.example.gyomuapp.externalreader;

/**
 * 連続読み取り（RFID）やトリガーキーで読んだ値を、アダプターからプラグイン本体へ知らせる口。
 *
 * <p>アダプターが直接 Capacitor の {@code notifyListeners()} を呼ばないように挟む（アダプターを Capacitor から切り離すため）。
 * SDK 内部のスレッドから呼ばれてもよい。
 */
public interface ReadListener {
    /**
     * 1 件読んだ。
     *
     * @param result 読み取り結果（JS に出す形に変換済み）
     */
    void onRead(ReadResult result);
}
