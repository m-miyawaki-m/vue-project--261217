package jp.example.gyomuapp.externalreader.device;

import jp.example.gyomuapp.externalreader.ReadResult;

/**
 * 付属機器のメーカー SDK の読み取り結果を {@link ReadResult}（JS に返す形）に変換する（方針書 12.8）。
 *
 * <p>SDK 固有の型や名前（バーコード種類の列挙など）を JS 側に出さないため、変換はここだけで行う。
 * SDK が届いたら、引数を SDK の結果の型に替え、種類名を "EAN-13" "QR" のような共通の名前に直す。
 */
final class DeviceResultMapper {

    private DeviceResultMapper() {}

    /**
     * 読み取り結果を JS に返す形に変換する。
     *
     * @param type 読み取りの種類（"barcode" / "qr" / "ocr" / "rfid"）
     * @param value 読み取った文字列
     * @param sdkSymbology SDK が返すバーコード種類名。分からなければ null
     * @return JS に返す形の読み取り結果
     */
    static ReadResult toReadResult(String type, String value, String sdkSymbology) {
        // TODO(SDK): SDK の種類名を共通の名前（EAN-13・CODE128・QR など）に直す
        return new ReadResult(type, value, sdkSymbology);
    }
}
