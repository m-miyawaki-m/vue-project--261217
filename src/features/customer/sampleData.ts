/**
 * 顧客業務の見本データ（PoC。ワイヤーフレームの代わり）。
 *
 * 画面で「何を表示するか」が分かるように、顧客数件とプルダウンの選択肢をべた書きしている。
 * 通信・ストア・型変換はまだ作らない（データ層は後から分ける。方針書 15 章）。
 *
 * @packageDocumentation
 */
import type { Customer } from './types'

/** 見本の顧客（一覧・詳細・紐づけの ID 確認で使う） */
export const customers: Customer[] = [
  { id: 'C-000001', name: '山田 太郎', kana: 'ヤマダ タロウ', area: '関東', phone: '03-0000-0001', address: '東京都千代田区1-1-1', lastVisit: '2026/12/01', staff: '営業一課 青木', status: '取引中', nextVisit: '2026/12/20', memo: '', notify: true },
  { id: 'C-000002', name: '佐藤 花子', kana: 'サトウ ハナコ', area: '近畿', phone: '06-0000-0002', address: '大阪府大阪市北区2-2-2', lastVisit: '2026/11/15', staff: '営業二課 石井', status: '取引中', nextVisit: '', memo: '午前中の訪問を希望', notify: false },
  { id: 'C-000003', name: '鈴木 一郎', kana: 'スズキ イチロウ', area: '中部', phone: '-', address: '愛知県名古屋市中区3-3-3', lastVisit: '-', staff: '-', status: '休止', nextVisit: '', memo: '', notify: false },
  { id: 'C-000004', name: '高橋 美咲', kana: 'タカハシ ミサキ', area: '関東', phone: '045-000-0004', address: '神奈川県横浜市西区4-4-4', lastVisit: '2026/10/30', staff: '営業一課 青木', status: '取引中', nextVisit: '2027/01/10', memo: '', notify: true },
  { id: 'C-000005', name: '田中 健', kana: 'タナカ ケン', area: '九州', phone: '092-000-0005', address: '福岡県福岡市博多区5-5-5', lastVisit: '2026/09/12', staff: '-', status: '取引終了', nextVisit: '', memo: '2026年9月で取引終了', notify: false },
  { id: 'C-000006', name: '伊藤 さくら', kana: 'イトウ サクラ', area: '東北', phone: '022-000-0006', address: '宮城県仙台市青葉区6-6-6', lastVisit: '2026/12/10', staff: '営業三課 上田', status: '取引中', nextVisit: '', memo: '', notify: true },
]

/** 文字列の並びをプルダウンの選択肢にする */
const toOptions = (values: string[]) => values.map((v) => ({ title: v, value: v }))

/** 地域の選択肢（検索条件） */
export const areas = toOptions(['北海道', '東北', '関東', '中部', '近畿', '中国', '四国', '九州'])

/** 担当者の選択肢（検索条件） */
export const staffs = toOptions(['営業一課 青木', '営業二課 石井', '営業三課 上田'])

/** 状態の選択肢（詳細の編集） */
export const statuses = toOptions(['取引中', '休止', '取引終了'])
