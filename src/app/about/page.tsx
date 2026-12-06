import type { Metadata } from 'next'
import { cache } from 'react'
import Image from 'next/image'
import { sanityClient, urlFor } from '@/lib/sanity'
import { ABOUT_QUERY } from '@/lib/queries'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import Reveal from '@/components/Reveal'
import PortableTextRendererAbout from '@/components/PortableTextRendererAbout'
import { SITE_NAME, SITE_URL, SUBSTACK_URL } from '@/lib/site'

export const revalidate = 60

type About = {
  _id: string
  title: string
  subtitle?: string
  image?: { asset: { _ref: string }; alt?: string }
  body?: any[]
}

const getAbout = cache(async (): Promise<About | null> => {
  try {
    return await sanityClient.fetch(ABOUT_QUERY)
  } catch (error) {
    console.error('Failed to fetch about page:', error)
    return null
  }
})

export async function generateMetadata(): Promise<Metadata> {
  const about = await getAbout()
  const title = about?.title || 'About Us'
  const description =
    about?.subtitle || `${SITE_NAME}について、音楽と映画の編集方針をご紹介します。`

  // Sanityに画像がない場合はサイト共通のOG画像にフォールバックする
  const ogImage = about?.image
    ? {
        url: urlFor(about.image).width(1200).height(630).fit('crop').url(),
        width: 1200,
        height: 630,
        alt: title,
      }
    : {
        url: `${SITE_URL}/opengraph-image.jpeg`,
        width: 4032,
        height: 2688,
        alt: title,
      }

  return {
    title,
    description,
    alternates: {
      canonical: '/about',
      types: { 'application/rss+xml': `${SITE_URL}/feed.xml` },
    },
    openGraph: {
      type: 'website',
      title,
      description,
      url: `${SITE_URL}/about`,
      images: [ogImage],
    },
  }
}

export default async function AboutPage() {
  const about = await getAbout()

  return (
    <main className="min-h-screen">
      <Header />

      <article className="max-w-3xl mx-auto px-4 sm:px-6 py-7 sm:py-10 md:py-12">
        {!about ? (
          <p className="text-gray-600 py-12 text-center">
            About Us ページがまだ設定されていません。Sanity Studio で「About Us」を作成してください。
          </p>
        ) : (
          <>
            <Reveal as="h1" className="text-reveal font-serif text-3xl sm:text-4xl md:text-5xl mb-3 sm:mb-4 leading-tight" delay={80}>
              <span>{about.title}</span>
            </Reveal>

            {about.subtitle && (
              <p className="text-base sm:text-xl text-gray-600 mb-6 sm:mb-8 anim-fade-in-up anim-delay-2">{about.subtitle}</p>
            )}

            {about.image && (
              <Reveal className="img-reveal mb-7 sm:mb-10 overflow-hidden rounded-lg" delay={120}>
                <Image
                  src={urlFor(about.image).width(1600).height(992).quality(80).auto('format').url()}
                  alt={about.image.alt || about.title}
                  width={1600}
                  height={992}
                  priority
                  className="w-full h-56 sm:h-72 md:h-96 object-cover rounded-lg"
                />
              </Reveal>
            )}

            <div className="article-body prose prose-lg max-w-none text-gray-900">
              {about.body && about.body.length > 0 ? (
                <PortableTextRendererAbout value={about.body} />
              ) : (
                <p className="text-gray-600">[本文がまだありません]</p>
              )}
            </div>
          </>
        )}

        {/* 英語記事とニュースレター（Substack）への案内 */}
        <section className="mt-10 sm:mt-14 border-t border-gray-200 pt-8 sm:pt-10">
          <h2 className="font-label text-[0.65rem] sm:text-xs tracking-widest uppercase text-gray-500 mb-3">
            Substack
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            英語版の記事とニュースレターは Substack で配信しています。
            English articles and our newsletter are available on Substack.
          </p>
          <a
            href={SUBSTACK_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block border border-gray-300 rounded-full px-4 py-2 text-xs sm:text-sm text-gray-700 hover:text-orange-700 hover:border-orange-700 transition-colors"
          >
            Substack を読む / Read on Substack →
          </a>
        </section>
      </article>

      <Footer />
    </main>
  )
}
