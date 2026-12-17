/**
 * 共通の入力チェック（Vuetify の rules に渡す関数）。
 * 各画面は `rules.required()` のように呼び、`:rules="[rules.required(), rules.maxLength(50)]"` と並べて使う。
 * 戻り値は Vuetify の規約どおり、OK なら true、NG ならエラーメッセージ。
 */
export type Rule = (value: unknown) => true | string

/** 未入力か（''・null・undefined・空配列） */
export function isEmpty(value: unknown): boolean {
  return value === '' || value === null || value === undefined || (Array.isArray(value) && value.length === 0)
}

/** 入力済みか（検索条件の「n 件入力中」などで使う。false の真偽値は未入力扱い） */
export function isFilled(value: unknown): boolean {
  return !isEmpty(value) && value !== false
}

const asText = (value: unknown): string => (isEmpty(value) ? '' : String(value))

export const rules = {
  /** 必須 */
  required:
    (message = '入力してください'): Rule =>
    (v) =>
      !isEmpty(v) || message,

  /** 最大文字数 */
  maxLength:
    (max: number): Rule =>
    (v) =>
      asText(v).length <= max || `${max} 文字以内で入力してください`,

  /** 最小文字数（未入力は OK。必須は required と組み合わせる） */
  minLength:
    (min: number): Rule =>
    (v) =>
      isEmpty(v) || asText(v).length >= min || `${min} 文字以上で入力してください`,

  /** 半角数字のみ */
  digits:
    (): Rule =>
    (v) =>
      isEmpty(v) || /^[0-9]+$/.test(asText(v)) || '半角数字で入力してください',

  /** 数値（整数・小数、マイナス可） */
  numeric:
    (): Rule =>
    (v) =>
      isEmpty(v) || /^-?[0-9]+(\.[0-9]+)?$/.test(asText(v)) || '数値で入力してください',

  /** 半角英数字のみ */
  alphanumeric:
    (): Rule =>
    (v) =>
      isEmpty(v) || /^[0-9A-Za-z]+$/.test(asText(v)) || '半角英数字で入力してください',

  /** 全角カタカナ（スペース可） */
  katakana:
    (): Rule =>
    (v) =>
      isEmpty(v) || /^[ァ-ヶー\s　]+$/.test(asText(v)) || '全角カタカナで入力してください',

  /** 電話番号（数字とハイフン） */
  phone:
    (): Rule =>
    (v) =>
      isEmpty(v) || /^[0-9]{2,5}-?[0-9]{1,4}-?[0-9]{3,4}$/.test(asText(v)) || '電話番号の形式で入力してください',

  /** メールアドレス */
  email:
    (): Rule =>
    (v) =>
      isEmpty(v) || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(asText(v)) || 'メールアドレスの形式で入力してください',

  /** 日付（YYYY-MM-DD または YYYY/MM/DD、実在する日付） */
  date:
    (): Rule =>
    (v) =>
      isEmpty(v) || isValidDate(asText(v)) || '日付は YYYY/MM/DD の形式で入力してください',

  /** 数値の範囲 */
  range:
    (min: number, max: number): Rule =>
    (v) =>
      isEmpty(v) || (Number(v) >= min && Number(v) <= max) || `${min}〜${max} の範囲で入力してください`,
}

function isValidDate(text: string): boolean {
  const m = /^(\d{4})[-/](\d{2})[-/](\d{2})$/.exec(text)
  if (!m) return false
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])]
  const date = new Date(y, mo - 1, d)
  return date.getFullYear() === y && date.getMonth() === mo - 1 && date.getDate() === d
}
