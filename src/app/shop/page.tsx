import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

// Sim gear we'd point a friend to. The products, the notice and the links come from Sim Doctor's shop feed
// (simdoctor.gg/shop.json, built by the lapdoctor repo's tools/web/build_shop.py), so both sites list the same
// things and every affiliate link goes out through one place. With nothing live, this page doesn't exist.

export const revalidate = 3600

const FEED = 'https://simdoctor.gg/shop.json'
const SIDES: Record<string, string> = { racing: 'Racing', trucks: 'Trucks', flight: 'Flight' }

type Product = { slug: string; name: string; maker: string; kind: string; sides: string[]; why: string; shop: string; link: string }
type Feed = { notice: string; products: Product[] }

async function getShop(): Promise<Feed | null> {
  try {
    const res = await fetch(FEED, { next: { revalidate: 3600 } })
    if (!res.ok) return null
    const feed = (await res.json()) as Feed
    const products = (feed.products || []).filter((p) => p.link?.startsWith('https://simdoctor.gg/go/'))
    return feed.notice && products.length ? { notice: feed.notice, products } : null
  } catch {
    return null
  }
}

export const metadata: Metadata = {
  title: 'Sim racing gear',
  description: 'Sim racing gear we’d point a friend to. Affiliate links, clearly labelled.',
  alternates: { canonical: '/shop' },
}

export default async function ShopPage() {
  const shop = await getShop()
  if (!shop) notFound()

  return (
    <main className="pb-simpage">
      <div className="pb-wrap">
        <section className="pb-simblock" aria-labelledby="shop-h">
          <h1 id="shop-h" className="pb-shop-h">Sim racing gear</h1>
          <p className="pb-shop-notice">{shop.notice}</p>
        </section>
        <div className="pb-ready pb-shop-grid">
          {shop.products.map((p) => (
            <a key={p.slug} href={p.link} rel="sponsored nofollow noopener" target="_blank">
              <b>{p.name}</b>
              <span>{p.maker} · {p.kind} · {p.sides.map((s) => SIDES[s] ?? s).join(', ')}</span>
              <span>{p.why}</span>
              <span className="pb-shop-go">See price at {p.shop} (affiliate link)</span>
            </a>
          ))}
        </div>
      </div>
    </main>
  )
}
