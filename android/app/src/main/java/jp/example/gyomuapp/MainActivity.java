package jp.example.gyomuapp;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;
import jp.example.gyomuapp.externalreader.ExternalReaderPlugin;

/**
 * アプリの唯一の画面（Capacitor の WebView で Vue のアプリを表示する）。
 *
 * <p>アプリ内に置いた自作プラグインは、ここで {@code super.onCreate()} より前に登録する（Capacitor 8 のカスタムコードの手順）。
 */
public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        // 自作プラグイン（外部機器の読み取り。方針書 12.8）
        registerPlugin(ExternalReaderPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
