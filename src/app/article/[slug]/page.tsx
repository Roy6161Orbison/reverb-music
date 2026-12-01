import type { Metadata } from 'next'
import { cache } from 'react'
import { sanityClient } from '@/lib/sanity'
import { ARTICLE_BY_SLUG_QUERY } from '@/lib/queries'
import Link from 'next/link'
import { urlFor } from '@/lib/sanity'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import ReadingProgress from '@/components/ReadingProgress'
import ScoreCounter from '@/components/ScoreCounter'
import Reveal from '@/components/Reveal'
import ParallaxImage from '@/components/ParallaxImage'
import PortableTextRenderer from '@/components/PortableTextRenderer'
import ArticleSupport from '@/components/ArticleSupport'
import { SITE_NAME, SITE_URL } from '@/lib/site'
import { notFound } from 'next/navigation'

export const revalidate = 60



type Article = {
  _id: string
  title: string
  slug: { current: string }
  type: string
  excerpt: string
  body: any[]
  publishedAt: string
  _updatedAt?: string
  artist?: string
  seoTitle?: string
  seoDescription?: string
  seoImage?: { asset: { _ref: string } }
  score?: { overall: number }
  featured?: boolean
  image?: {
    asset: {
      _ref: string
    }
    alt?: string
  }
}

// generateMetadata と本体の二重取得を防ぐためキャッシュ
const getArticle = cache(async (slug: string): Promise<Article | null> => {
  try {
    return await sanityClient.fetch(ARTICLE_BY_SLUG_QUERY, {
      slug,
      now: new Date().toISOString(),
    })
  } catch (error) {
    console.error('Failed to fetch article:', error)
    return null
  }
})

export async function generateStaticParams() {
  try {
    const articles = await sanityClient.fetch<{ slug: { current: string } }[]>(
      `*[_type == "article" && defined(slug.current) && publishedAt <= $now]{ slug }`,
      { now: new Date().toISOString() },
    )
    return articles.map((article) => ({ slug: article.slug.current }))
  } catch (error) {
    console.error('Failed to generate article paths:', error)
    return []
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const article = await getArticle(slug)

  if (!article) {
    return {
      title: '記事が見つかりません',
      robots: { index: false, follow: false },
    }
  }

  const metaTitle = article.seoTitle || article.title
  const metaDescription =
    article.seoDescription ||
    article.excerpt ||
    `${article.title}についての${article.type || '記事'}です。`
  const ogImageSource = article.seoImage || article.image
  const ogImage = ogImageSource
    ? urlFor(ogImageSource).width(1200).height(630).fit('crop').url()
    : undefined

  return {
    title: metaTitle,
    description: metaDescription,
    alternates: { canonical: `/article/${slug}` },
    openGraph: {
      type: 'article',
      title: metaTitle,
      description: metaDescription,
      url: `${SITE_URL}/article/${slug}`,
      publishedTime: article.publishedAt,
      modifiedTime: article._updatedAt,
      images: ogImage
        ? [{ url: ogImage, width: 1200, height: 630, alt: metaTitle }]
        : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: metaTitle,
      description: metaDescription,
      images: ogImage ? [ogImage] : undefined,
    },
  }
}

export default async function ArticlePage({
  params
}: {
  params: Promise<{ slug: string }>
}) {
  // params を await で取得
  const { slug } = await params

  const article = await getArticle(slug)

  if (!article) {
    notFound()
  }

  const articleDescription =
    article.seoDescription ||
    article.excerpt ||
    `${article.title}についての${article.type || '記事'}です。`
  const articleImage = article.seoImage || article.image

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: article.title,
      description: articleDescription,
      datePublished: article.publishedAt,
      dateModified: article._updatedAt || article.publishedAt,
      inLanguage: 'ja',
      image: articleImage
        ? urlFor(articleImage).width(1200).height(630).fit('crop').url()
        : undefined,
      // アーティストは記事の「主題」(author ではなく about)
      about: article.artist
        ? { '@type': 'MusicGroup', name: article.artist }
        : undefined,
      author: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
      publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
      mainEntityOfPage: `${SITE_URL}/article/${slug}`,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        {
          '@type': 'ListItem',
          position: 2,
          name: article.title,
          item: `${SITE_URL}/article/${slug}`,
        },
      ],
    },
  ]

  return (
    <main className="min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ReadingProgress />
      <Header />

      <article className="max-w-3xl mx-auto px-4 sm:px-6 py-7 sm:py-10 md:py-12">
        <div className="flex items-center justify-between mb-6 sm:mb-8 anim-fade-in">
          <Link href="/" className="text-xs sm:text-sm text-gray-600 hover:text-gray-900 transition-colors">
            ← ホームに戻る
          </Link>
          {process.env.NODE_ENV === 'development' && (
            <Link href={`/edit/${article._id}`} className="text-xs sm:text-sm text-orange-700 hover:underline tracking-widest uppercase">
              Edit Article
            </Link>
          )}
        </div>

        {/* 記事のメタ情報 */}
        <p className="font-label text-[0.6rem] sm:text-[0.65rem] tracking-widest uppercase text-gray-500 mb-3 sm:mb-4 anim-fade-in-up">
          {article.type === 'music' ? 'Music' : article.type === 'film' ? 'Film' : article.type === 'interview' ? 'Interview' : article.type === 'feature' ? 'Feature' : article.type === 'essay' ? 'Essay' : article.type}
          <span className="mx-2">•</span>
          {new Date(article.publishedAt).toLocaleDateString('ja-JP')}
        </p>

        {/* タイトル */}
        <Reveal as="h1" className="text-reveal font-serif text-3xl sm:text-4xl md:text-5xl mb-3 sm:mb-4 leading-tight" delay={80}>
          <span>{article.title}</span>
        </Reveal>

        {/* アーティスト */}
        {article.artist && (
          <p className="text-base sm:text-xl text-gray-600 mb-4 sm:mb-6 anim-fade-in-up anim-delay-2">{article.artist}</p>
        )}

        {/* スコア */}
        {article.score && (
          <div className="flex items-baseline gap-3 sm:gap-4 mb-6 sm:mb-8 anim-fade-in-up anim-delay-2">
            <span className="font-serif text-5xl sm:text-6xl text-orange-700">
              <ScoreCounter value={article.score.overall} />
            </span>
            <p className="font-label text-[0.55rem] sm:text-[0.6rem] uppercase tracking-widest text-gray-600">Overall score</p>
          </div>
        )}

        {/* カバー画像（パララックス） */}
        {article.image && (
          <Reveal className="img-reveal mb-6 sm:mb-8 overflow-hidden rounded-lg" delay={120}>
            <ParallaxImage
              src={urlFor(article.image).width(2000).height(1240).quality(90).auto('format').url()}
              alt={article.image.alt || article.title}
              className="h-56 sm:h-72 md:h-96 rounded-lg"
            />
          </Reveal>
        )}

        {/* 本文 */}
        <div className="article-body prose prose-lg max-w-none mb-10 sm:mb-12 text-gray-900">
          {article.body && article.body.length > 0 ? (
            <PortableTextRenderer value={article.body} />
          ) : (
            <p className="text-gray-600">[記事本文がまだありません]</p>
          )}
        </div>

        <ArticleSupport />
      </article>

      <Footer />
    </main>
  )
}
