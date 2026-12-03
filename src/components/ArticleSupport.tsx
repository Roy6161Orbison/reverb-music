type SupportOption = {
  label: string
  envName: string
  href: string | undefined
}

const supportOptions: SupportOption[] = [
  {
    label: 'Stripe',
    envName: 'SUPPORT_STRIPE_URL',
    href: process.env.SUPPORT_STRIPE_URL,
  },
  {
    label: 'PayPal',
    envName: 'SUPPORT_PAYPAL_URL',
    href:
      process.env.SUPPORT_PAYPAL_URL ||
      'https://paypal.me/roy61orbison?locale.x=ja_JP&country.x=JP',
  },
  {
    label: 'OFUSE',
    envName: 'SUPPORT_OFUSE_URL',
    href: process.env.SUPPORT_OFUSE_URL,
  },
  {
    label: 'Ko-fi',
    envName: 'SUPPORT_KOFI_URL',
    href: process.env.SUPPORT_KOFI_URL,
  },
]

function getConfiguredSupportOptions(): {
  options: {label: string; href: string}[]
  hasInvalidUrl: boolean
} {
  let hasInvalidUrl = false
  const options = supportOptions.flatMap(
    ({label, envName, href}): {label: string; href: string}[] => {
      if (!href) return []

      try {
        const url = new URL(href)
        if (url.protocol !== 'https:') {
          throw new Error('URL must use HTTPS')
        }
        return [{label, href: url.toString()}]
      } catch (error) {
        hasInvalidUrl = true
        console.error(`Invalid ${envName}: configure a valid HTTPS support URL.`, error)
        return []
      }
    },
  )

  return {options, hasInvalidUrl}
}

export default function ArticleSupport() {
  const {options, hasInvalidUrl} = getConfiguredSupportOptions()

  return (
    <aside className="my-12 sm:my-16 rounded-lg bg-black px-5 py-10 sm:px-10 sm:py-12 text-center text-white">
      <h2 className="font-serif text-3xl sm:text-4xl mb-4">
        Support Somethin&apos; Else
      </h2>
      <p className="mx-auto max-w-xl text-sm sm:text-base leading-7 text-white/85">
        記事を楽しんでいただけたら、音楽を文化として読む活動へのサポートをご検討ください。
        いただいたご支援は、これからの記事づくりに活用します。
      </p>

      {options.length > 0 && (
        <nav aria-label="支援リンク" className="mt-8 flex flex-col items-center gap-3">
          {options.map(({label, href}) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full max-w-sm items-center justify-center rounded-sm bg-[var(--accent)] px-5 py-3.5 text-base font-medium text-white transition-colors hover:bg-orange-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              {label}で支援
            </a>
          ))}
        </nav>
      )}

      {hasInvalidUrl && (
        <p className="mt-5 text-sm text-white/80">
          一部の支援リンクを表示できませんでした。
        </p>
      )}

      {options.length === 0 && !hasInvalidUrl && (
        <p className="mt-7 text-sm text-white/75">
          支援リンクは現在準備中です。
        </p>
      )}

      {options.length > 0 && (
        <p className="mx-auto mt-5 max-w-xl text-xs leading-6 text-white/75 sm:text-sm">
          {options.length === 1
            ? `金額とお支払い方法は、リンク先（${options[0].label}）のページでお選びいただけます。このサイトで決済情報を入力することはありません。`
            : '金額とお支払い方法は、各リンク先のページでお選びいただけます。このサイトで決済情報を入力することはありません。'}
        </p>
      )}
    </aside>
  )
}
