/**
 * 共通の入力チェック（Vuetify の `rules` に渡す関数）と、入力済み判定。
 *
 * @packageDocumentation
 */

/**
 * 入力チェック関数 1 つの型（Vuetify の `rules` の 1 要素）。
 *
 * 戻り値は Vuetify の規約どおり、OK なら `true`、NG なら画面に出すエラーメッセージ。
 *
 * @param value - 入力欄の現在の値
 * @returns OK なら true、NG ならエラーメッセージ
 */
export type Rule = (value: unknown) => true | string

/**
 * 未入力か。
 *
 * `''`・`null`・`undefined`・空配列を未入力とみなす。数値の 0 や真偽値の false は「入力あり」。
 *
 * @param value - 調べる値
 * @returns 未入力なら true
 */
export function isEmpty(value: unknown): boolean {
  return value === '' || value === null || value === undefined || (Array.isArray(value) && value.length === 0)
}

/**
 * 入力済みか。
 *
 * 検索条件のアコーディオン見出し「n 件入力中」などで使う。
 * {@link isEmpty} と違い、真偽値の false（チェックボックス・スイッチがオフ）も未入力として扱う。
 *
 * @param value - 調べる値
 * @returns 入力済みなら true
 */
export function isFilled(value: unknown): boolean {
  return !isEmpty(value) && value !== false
}

/** 値を文字列にする（未入力は空文字） */
const asText = (value: unknown): string => (isEmpty(value) ? '' : String(value))

/**
 * 共通の入力チェック集。
 *
 * 各チェックは「設定を受け取って {@link Rule} を返す関数」になっている。画面では
 * `:rules="[rules.required(), rules.maxLength(50)]"` のように並べて使う（並べた順に評価され、最初の NG が表示される）。
 *
 * @remarks
 * - `required` 以外は「未入力なら OK」。必須にしたいときは `required()` と組み合わせる。
 * - メッセージを変えたいときは、ここに新しいチェックを足す（画面ごとに正規表現を書かない）。
 *
 * @example
 * ```ts
 * const nameRules = [rules.required(), rules.maxLength(50)]
 * const kanaRules = [rules.katakana()]
 * ```
 *
 * @namespace
 */
export const rules = {
  /**
   * 必須チェック。未入力（{@link isEmpty}）なら NG。
   *
   * @param message - NG のときのメッセージ
   * @returns 入力チェック関数
   */
  required:
    (message = '入力してください'): Rule =>
    (v) =>
      !isEmpty(v) || message,

  /**
   * 最大文字数チェック。文字数が `max` を超えたら NG（未入力は 0 文字として OK）。
   *
   * @param max - 許す最大文字数
   * @returns 入力チェック関数
   */
  maxLength:
    (max: number): Rule =>
    (v) =>
      asText(v).length <= max || `${max} 文字以内で入力してください`,

  /**
   * 最小文字数チェック。文字数が `min` 未満なら NG（未入力は OK。必須は required と組み合わせる）。
   *
   * @param min - 必要な最小文字数
   * @returns 入力チェック関数
   */
  minLength:
    (min: number): Rule =>
    (v) =>
      isEmpty(v) || asText(v).length >= min || `${min} 文字以上で入力してください`,

  /**
   * 半角数字のみかのチェック（`0-9` だけ。符号・小数点は不可）。
   *
   * @returns 入力チェック関数
   */
  digits:
    (): Rule =>
    (v) =>
      isEmpty(v) || /^[0-9]+$/.test(asText(v)) || '半角数字で入力してください',

  /**
   * 数値かのチェック（整数・小数、先頭のマイナス可。例 `-1.5`）。
   *
   * @returns 入力チェック関数
   */
  numeric:
    (): Rule =>
    (v) =>
      isEmpty(v) || /^-?[0-9]+(\.[0-9]+)?$/.test(asText(v)) || '数値で入力してください',

  /**
   * 半角英数字のみかのチェック（`0-9A-Za-z`）。
   *
   * @returns 入力チェック関数
   */
  alphanumeric:
    (): Rule =>
    (v) =>
      isEmpty(v) || /^[0-9A-Za-z]+$/.test(asText(v)) || '半角英数字で入力してください',

  /**
   * 全角カタカナかのチェック（長音「ー」と半角・全角スペースも可）。
   *
   * @returns 入力チェック関数
   */
  katakana:
    (): Rule =>
    (v) =>
      isEmpty(v) || /^[ァ-ヶー\s　]+$/.test(asText(v)) || '全角カタカナで入力してください',

  /**
   * 電話番号の形式かのチェック（数字とハイフン。ハイフンは省略可。例 `03-0000-0001`・`09000000000`）。
   *
   * @returns 入力チェック関数
   */
  phone:
    (): Rule =>
    (v) =>
      isEmpty(v) || /^[0-9]{2,5}-?[0-9]{1,4}-?[0-9]{3,4}$/.test(asText(v)) || '電話番号の形式で入力してください',

  /**
   * メールアドレスの形式かのチェック（`xxx@yyy.zz` の形かだけを見る簡易チェック）。
   *
   * @returns 入力チェック関数
   */
  email:
    (): Rule =>
    (v) =>
      isEmpty(v) || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(asText(v)) || 'メールアドレスの形式で入力してください',

  /**
   * 日付かのチェック（`YYYY-MM-DD` または `YYYY/MM/DD` で、実在する日付。2 月 30 日などは NG）。
   *
   * @returns 入力チェック関数
   */
  date:
    (): Rule =>
    (v) =>
      isEmpty(v) || isValidDate(asText(v)) || '日付は YYYY/MM/DD の形式で入力してください',

  /**
   * 数値の範囲チェック（`min` 以上 `max` 以下。両端を含む）。数値でない入力は NG。
   *
   * @param min - 最小値
   * @param max - 最大値
   * @returns 入力チェック関数
   */
  range:
    (min: number, max: number): Rule =>
    (v) =>
      isEmpty(v) || (Number(v) >= min && Number(v) <= max) || `${min}〜${max} の範囲で入力してください`,
}

/**
 * 実在する日付か（`YYYY-MM-DD` / `YYYY/MM/DD`）。
 * Date に入れて年・月・日が変わらないかで判定する（2026-02-30 は 3 月 2 日にずれるので NG）。
 *
 * @param text - 日付の文字列
 * @returns 実在する日付なら true
 */
function isValidDate(text: string): boolean {
  const m = /^(\d{4})[-/](\d{2})[-/](\d{2})$/.exec(text)
  if (!m) return false
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])]
  const date = new Date(y, mo - 1, d)
  return date.getFullYear() === y && date.getMonth() === mo - 1 && date.getDate() === d
}
