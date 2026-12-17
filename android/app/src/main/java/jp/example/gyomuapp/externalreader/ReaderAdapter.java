package jp.example.gyomuapp.externalreader;

/**
 * 1 つのメーカー SDK（カメラ・付属機器）を包むアダプターの共通の形（方針書 12.8）。
 *
 * <p>SDK ごとに違うクラス名・メソッド名・コールバックの形をアダプターの中に閉じ込め、
 * {@link ExternalReaderPlugin} からは同じ形に見えるようにする。SDK を替えるときは、このインターフェースを実装した
 * {@code XxxReaderAdapter}（と、SDK の型を {@link ReadResult} に直す {@code XxxResultMapper}）を足し、
 * {@link ExternalReaderPlugin#load()} で使うアダプターを差し替えるだけにする。
 *
 * <p>約束:
 * <ul>
 *   <li>Capacitor（PluginCall・JSObject など）に依存しない（端末なしの JUnit で試せるように）。</li>
 *   <li>SDK の例外は {@link ReaderException} に直して投げる。</li>
 *   <li>{@link #close()}・{@link #stopInventory()} は何度呼んでも安全にする（止まっていれば何もしない）。</li>
 * </ul>
 *
 * <p>実装:
 * <ul>
 *   <li>{@link UnavailableReaderAdapter}: SDK 未配置のときの空実装（今はこれ）</li>
 *   <li>機種が決まったら: {@code XxxReaderAdapter}（付属機器）、必要なら {@code XxxCameraAdapter}（カメラ）</li>
 * </ul>
 */
public interface ReaderAdapter {

    /**
     * 今使えるか（SDK が組み込まれ、機器が繋がっているか）。
     *
     * @return 使えるなら true
     */
    boolean isAvailable();

    /**
     * SDK を初期化し、機器に接続する（読み取り画面を開いたとき）。
     *
     * @throws ReaderException 初期化・接続に失敗したとき
     */
    void open() throws ReaderException;

    /** 機器を切断し、SDK を解放する（読み取り画面を離れるとき）。開いていなければ何もしない */
    void close();

    /**
     * 1 回読み取る（バーコード／QR／OCR）。結果が出るまで待つ。
     *
     * @param type 読み取りの種類（"barcode" / "qr" / "ocr"）
     * @param timeoutMs 待つ最大時間（ミリ秒）。null なら SDK の既定
     * @return 読み取り結果。読めない・中止・時間切れは null
     * @throws ReaderException 読み取りを始められなかったとき
     */
    ReadResult scan(String type, Integer timeoutMs) throws ReaderException;

    /**
     * RFID の連続読み取りを始める。読むたびに listener を呼ぶ。
     *
     * @param power 出力（"high" / "middle" / "low"）。null なら SDK の既定
     * @param listener 1 件読むたびに呼ばれる
     * @throws ReaderException 始められなかったとき
     */
    void startInventory(String power, ReadListener listener) throws ReaderException;

    /** RFID の連続読み取りを止める。読み取り中でなければ何もしない */
    void stopInventory();

    /**
     * 機器のトリガーキーで読んだときの通知先を設定する。null で解除。
     *
     * @param listener トリガーキーで 1 件読むたびに呼ばれる
     */
    void setTriggerListener(ReadListener listener);
}
