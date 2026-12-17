package jp.example.gyomuapp.externalreader;

/**
 * アダプターが SDK の失敗を知らせる例外（SDK の例外の型を外に漏らさないため、これに包み直す）。
 *
 * <p>{@link ExternalReaderPlugin} が {@code call.reject(message, code)} にして JS に返す。
 */
public class ReaderException extends Exception {

    /** JS に返すエラーコード（例: "E_NOT_CONNECTED"） */
    public final String code;

    /**
     * 例外を作る。
     *
     * @param code JS に返すエラーコード
     * @param message 利用者に見せてよいメッセージ（日本語）
     */
    public ReaderException(String code, String message) {
        super(message);
        this.code = code;
    }
}
