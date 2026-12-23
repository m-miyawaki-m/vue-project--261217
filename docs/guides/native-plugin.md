# 自作プラグインの手引き（JS とネイティブのやりとり）

自作の Capacitor プラグイン（`ExternalReader`）にメソッドを足すときや、JS とのやりとりを直すときに読む。
方針は [方針書 12.8](../architecture.md)、置き場所は CLAUDE.md の「Directory Structure」に従う。
ライフサイクル（`load()`・`handleOnPause()` など、どこに何を書くか）は `docs/checklist/スマホアプリ開発TODOチェックリスト.xlsx` の「ライフサイクルの対比」シートを見る。

確認した版: Capacitor 8.7.1（`node_modules/@capacitor/android` のソース）。

## 1. 登録するクラスの決まり

| 決まり | 理由 | 守らないと |
|---|---|---|
| `com.getcapacitor.Plugin` を継承する（`extends Plugin`） | `registerPlugin()` の引数は `Class<? extends Plugin>` だけを受け付ける | ビルドが通らない（型エラー） |
| クラスに `@CapacitorPlugin(name = "...")` を付ける | Capacitor がこの名前で JS から呼べるようにする | アプリの起動時に `No @CapacitorPlugin annotation found` で落ちる（ビルドは通る） |
| `name` を JS 側の `registerPlugin('...')` と同じ文字にする | JS はこの名前でネイティブを探す | JS から呼ぶと「プラグインが実装されていない」エラーになる |
| MainActivity の `onCreate()` で、`super.onCreate()` より前に `registerPlugin(〇〇Plugin.class)` を呼ぶ | アプリの中に置いたプラグインは自動では登録されない | JS から呼ぶと「プラグインが実装されていない」エラーになる |

SDK の処理だけを書くクラス（`camera/`・`device/` の Adapter と Mapper）は、Plugin を継承しないし、登録もしない。
Capacitor を知っているのは `ExternalReaderPlugin` だけにして、Adapter はそこから呼ぶ（Adapter を SDK ごとに差し替えられるようにするため）。

```java
// android/app/src/main/java/jp/example/gyomuapp/MainActivity.java（今のコード）
public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(ExternalReaderPlugin.class); // super.onCreate() より前
        super.onCreate(savedInstanceState);
    }
}
```

## 2. JS から値を受け取る（ボタンを押したときなど）

JS は引数を `{ キー: 値 }` の 1 つのオブジェクトで渡す。Java は `@PluginMethod` を付けたメソッドの `PluginCall` から、キーの名前で取り出す。

```ts
// TS 側（src/shared/scan/devices/sdkReaderDevice.ts から呼ぶ。画面からは直接呼ばない）
await ExternalReader.startInventory({ source: 'device', power: 'middle' })
const { result } = await ExternalReader.scan({ source: 'camera', type: 'barcode', timeoutMs: 5000 })
```

```java
// Java 側（ExternalReaderPlugin.java の今のコード）
@PluginMethod
public void scan(PluginCall call) {
    ReaderAdapter adapter = adapterOf(call);            // source を取り出し、不正なら reject 済み
    if (adapter == null) return;
    String type = call.getString("type");               // 必須の値: 無ければ null
    if (type == null) {
        call.reject("type を指定してください", "E_INVALID_ARGUMENT");
        return;
    }
    try {
        ReadResult result = adapter.scan(type, call.getInt("timeoutMs")); // 任意の値: 無ければ null
        JSObject ret = new JSObject();
        ret.put("result", result == null ? JSObject.NULL : toJS(call.getString("source"), result));
        call.resolve(ret);                              // JS の await の結果になる
    } catch (ReaderException e) {
        call.reject(e.getMessage(), e.code);            // JS では例外（error.code でコードが取れる）
    }
}
```

### 取り出し方

| JS で渡す値 | Java で取り出す | 省略時の値を決めるとき |
|---|---|---|
| 文字列 | `call.getString("key")` | `call.getString("key", "既定")` |
| 整数 | `call.getInt("key")`（`Integer`。無ければ null） | `call.getInt("key", 10)` |
| 小数 | `call.getDouble("key")`・`call.getFloat("key")` | 第 2 引数に既定値 |
| true / false | `call.getBoolean("key")` | `call.getBoolean("key", false)` |
| オブジェクト | `call.getObject("key")`（`JSObject`） | 第 2 引数に既定値 |
| 配列 | `call.getArray("key")`（`JSArray`） | 第 2 引数に既定値 |
| 全部まとめて | `call.getData()`（`JSObject`） | — |

### 守ること

- **キーの名前を JS・TS の型・Java で揃える。** TS の型（`externalReader.ts` の `ExternalReaderPlugin`）が正。Java の Javadoc にも「引数: 〜」を書く（今のコードの書き方）。
- **数値は `Integer`・`Double` などで受け、null を確かめる。** JS が省略すると null になる。`int` にそのまま入れると落ちる。
- **最後に必ず `call.resolve()` か `call.reject()` を 1 回呼ぶ。** 呼ばないと JS の `await` が終わらない。早く return する分かれ道（入力が足りない・source が不正）でも reject してから return する。
- **エラーはコード付きで返す。** `call.reject(メッセージ, コード)`。JS では `catch (e)` の `e.code` で分けられる。今のコードは `E_INVALID_ARGUMENT` と `ReaderException.code` を使う。
- **時間のかかる処理（SDK の接続など）は待たせすぎない。** `resolve` するまで JS は待ち続ける。読み取り結果のように後から何度も届くものは、下の 3 にする。

## 3. 何度も届く値を JS へ送る（読み取り結果・トリガーキー）

1 回の呼び出しに 1 回だけ返す `resolve` と違い、連続読み取りの結果や物理キーで読んだ値は、イベントで送る。

```java
// Java 側: イベント名と中身を決めて送る（SDK のスレッドから呼んでもよい）
notifyListeners("read", toJS(source, result));
```

```ts
// TS 側: addListener で受け、要らなくなったら remove する
const handle = await ExternalReader.addListener('read', (r) => { /* r.value など */ })
await handle.remove()
```

- イベント名（今は `read` だけ）と中身の形（TS の `ExternalReadResult`）を、Java の `toJS()` と揃える。
- JS がまだ `addListener` していない間に送ったイベントは届かない。届かないと困るときは `notifyListeners(名前, 中身, true)`（retainUntilConsumed）にすると、受け手ができるまで最後の 1 件を取っておく。
- 画面を離れるときは必ず `remove()` する（今は `useScanDevice` の `release()` と `onBeforeUnmount` で解除している）。

## 4. メソッドを 1 つ足す手順

1. TS の型 `src/shared/scan/devices/externalReader.ts` の `ExternalReaderPlugin` にメソッドを足す（引数・戻り値の形と TSDoc）。
2. Java の `ExternalReaderPlugin.java` に `@PluginMethod public void 同じ名前(PluginCall call)` を足す。2 の「守ること」どおりに値を取り出し、`resolve` / `reject` する。SDK を呼ぶ部分は `ReaderAdapter` にメソッドを足し、`camera/`・`device/` の Adapter に書く。
3. ブラウザ用の `externalReaderWeb.ts` にも同じメソッドを足す（ブラウザでは「使えない」を返す）。
4. 呼び出しは `sdkReaderDevice.ts` に書く。画面（`useXxxPage`）からプラグインを直接呼ばない。
5. `npm run build`・`npm run docs:check` を通し、Android は `npm run android:apk` でビルドが通ることを確かめる。
