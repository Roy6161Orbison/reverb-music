import Link from 'next/link'

export default function ArticleNotFound() {
  return (
    <main className="min-h-screen flex items-center justify-center px-6">
      <div className="text-center">
        <h1 className="font-serif text-3xl mb-3">記事が見つかりません</h1>
        <p className="text-gray-600 mb-6">URLが変更されたか、公開前の記事の可能性があります。</p>
        <Link href="/" className="text-orange-700 underline">
          ホームに戻る
        </Link>
      </div>
    </main>
  )
}
