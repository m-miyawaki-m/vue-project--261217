package jp.example.gyomuapp.externalreader;

/**
 * 読み取り 1 件（JS に返す形。TS の {@code ExternalReadResult} と同じ項目）。
 *
 * <p>アダプターがメーカー SDK の結果をこの形に変換し、{@link ExternalReaderPlugin} が JSObject に詰めて JS に返す。
 * Capacitor に依存しないので、アダプターのテストでもそのまま使える。
 */
public final class ReadResult {

    /** 読み取りの種類: "barcode" / "qr" / "ocr" / "rfid"（TS の ScanMode と同じ値） */
    public final String type;
    /** 読み取った文字列（RFID は EPC） */
    public final String value;
    /** SDK が返すバーコード種類名（EAN-13 など）。分からなければ null */
    public final String symbology;

    /**
     * 読み取り 1 件を作る。
     *
     * @param type 読み取りの種類（"barcode" / "qr" / "ocr" / "rfid"）
     * @param value 読み取った文字列
     * @param symbology バーコード種類名。分からなければ null
     */
    public ReadResult(String type, String value, String symbology) {
        this.type = type;
        this.value = value;
        this.symbology = symbology;
    }
}
