import 'vue-router'

export {}

declare module 'vue-router' {
  interface RouteMeta {
    /** ヘッダーのタイトル（MainLayout の title 省略時に使う） */
    title?: string
    /** 履歴がないときの戻り先（ルート name） */
    parent?: string
    /** 業務名。別の業務へ移るときに、この業務のストアを reset する（6.4） */
    feature?: string
    /** 読み取り・紐づけなど全業務共通の画面。業務を離れたとは見なさない */
    common?: boolean
  }
}
