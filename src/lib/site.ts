// サイト全体のSEO設定を一元管理（URL変更時はここだけ直せばOK）
export const SITE_URL = 'https://somethinelse.vercel.app'
export const SITE_NAME = 'Somethin’ Else'
export const SITE_DESCRIPTION =
  '東京発のカルチャー批評サイト。国内外のインディー音楽や実験音楽、映画を批評し、アーティストへのインタビューやライブの記録を掲載します。'

// 表記ゆれ対策: 「Something Else」など別表記でも同一サイトだと検索エンジンに伝える
export const SITE_ALTERNATE_NAMES = [
  'Something Else',
  'サムシン・エルス',
  "Somethin' Else",
]

// 英語記事とニュースレターの受け皿（Substack）
export const SUBSTACK_URL = 'https://roy616199.substack.com'

// 構造化データ（Organization）の sameAs に使う公式アカウント一覧
export const SITE_SAME_AS = [
  'https://www.instagram.com/roy_keeping_thefaith99',
  SUBSTACK_URL,
]
