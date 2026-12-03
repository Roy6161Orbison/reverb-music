import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { sanityClient, urlFor } from '@/lib/sanity'
import { ARTICLES_QUERY } from '@/lib/queries'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@/lib/site'

export const revalidate = 60

export const metadata: Metadata = {
  title: '記事一覧',
  description: `${SITE_NAME}の全記事一覧。${SITE_DESCRIPTION}`,
  alternates: {
    canonical: '/article',
    types: { 'application/rss+xml': `${SITE_URL}/feed.xml` },
  },
  openGraph: {
    type: 'website',
    title: `記事一覧 | ${SITE_NAME}`,
    description: SITE_DESCRIPTION,
    url: `${SITE_URL}/article`,
    images: [
      {
        url: `${SITE_URL}/opengraph-image.jpeg`,
        width: 4032,
        height: 2688,
        alt: SITE_NAME,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `記事一覧 | ${SITE_NAME}`,
    description: SITE_DESCRIPTION,
    images: [`${SITE_URL}/opengraph-image.jpeg`],
  },
}

type ArticleListItem = {
  _id: string
  slug: { current: string }
  title: string
  type: string
  excerpt: string
  publishedAt: string
  artist?: string
  score?: { overall: number }
  image?: {
    asset: { _ref: string }
    alt?: string
  }
}

const typeLabel = (type: string) =>
  type === 'music' ? 'Music'
    : type === 'film' ? 'Film'
    : type === 'interview' ? 'Interview'
    : type === 'feature' ? 'Feature'
    : type === 'essay' ? 'Essay'
    : type

export default async function ArticleIndexPage() {
  let articles: ArticleListItem[] = []

  try {
    articles = await sanityClient.fetch(ARTICLES_QUERY, {
      now: new Date().toISOString(),
    })
  } catch (error) {
    console.error('Failed to fetch articles:', error)
  }

  return (
    <main className="min-h-screen">
      <Header />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-7 sm:py-10 md:py-12">
        <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl mb-8 sm:mb-10 leading-tight">
          記事一覧
        </h1>

        {articles.length === 0 ? (
          <p className="text-gray-600">記事がまだありません。</p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {articles.map((article) => (
              <Link
                key={article._id}
                href={`/article/${article.slug.current}`}
                className="group block"
              >
                <article>
                  {article.image && (
                    <div className="mb-3 overflow-hidden rounded-lg">
                      <Image
                        src={urlFor(article.image).width(800).height(500).quality(80).auto('format').url()}
                        alt={article.image.alt || article.title}
                        width={800}
                        height={500}
                        loading="lazy"
                        className="w-full h-44 sm:h-48 object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                    </div>
                  )}
                  <p className="font-label text-[0.6rem] tracking-widest uppercase text-gray-500 mb-1.5 sm:mb-2">
                    {typeLabel(article.type)}
                    <span className="mx-2">•</span>
                    {new Date(article.publishedAt).toLocaleDateString('ja-JP')}
                  </p>
                  <h2 className="font-serif text-lg sm:text-xl mb-1.5 sm:mb-2 leading-snug group-hover:text-orange-700 transition-colors duration-300">
                    {article.title}
                  </h2>
                  {article.artist && (
                    <p className="text-xs sm:text-sm text-gray-600 mb-1.5 sm:mb-2">{article.artist}</p>
                  )}
                  <p className="text-xs sm:text-sm text-gray-700 leading-relaxed line-clamp-3">
                    {article.excerpt}
                  </p>
                  {article.score && (
                    <p className="font-serif text-base sm:text-lg text-orange-700 mt-2">
                      {article.score.overall}
                    </p>
                  )}
                </article>
              </Link>
            ))}
          </div>
        )}
      </div>

      <Footer />
    </main>
  )
}
