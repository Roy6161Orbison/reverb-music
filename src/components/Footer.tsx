import { SUBSTACK_URL } from '@/lib/site'

export default function Footer() {
  return (
    <footer className="border-t border-gray-200 py-6 sm:py-8 mt-8 sm:mt-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 text-center">
        <p className="font-serif text-lg mb-2" style={{ fontWeight: 500 }}>Somethin&apos; Else</p>
        <p className="text-xs text-gray-500 tracking-widest">
          音楽を文化として読む
        </p>
        <nav aria-label="公式アカウント" className="mt-4 flex items-center justify-center gap-5 text-xs tracking-widest">
          <a
            href="https://www.instagram.com/roy_keeping_thefaith99"
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-500 hover:text-orange-700 transition-colors"
          >
            Instagram
          </a>
          <a
            href={SUBSTACK_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-500 hover:text-orange-700 transition-colors"
          >
            Substack
          </a>
        </nav>
      </div>
    </footer>
  )
}
