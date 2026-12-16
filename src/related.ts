// Related links: closest topics first, then the next item in publishing order.
// The second part guarantees every page gets at least one inbound link, instead
// of every page in a section pointing at the same first three.
const words = (slug: string) => new Set(slug.split('-').filter((w) => w.length > 2 && !SKIP.has(w)))
const SKIP = new Set(['sach', 'kya', 'kaise', 'aur', 'kyon', 'hota', 'hai', 'kare', 'kami', '2026'])
export function relatedTo<T extends { slug: string }>(all: T[], item: T, count = 4): T[] {
  const freq = new Map<string, number>()
  for (const a of all) for (const w of words(a.slug)) freq.set(w, (freq.get(w) ?? 0) + 1)
  const mine = words(item.slug)
  const scored = all
    .filter((a) => a.slug !== item.slug)
    .map((a) => ({ a, score: [...words(a.slug)].reduce((n, w) => n + (mine.has(w) ? 1 / (freq.get(w) ?? 1) : 0), 0) }))
    .filter((x) => x.score > 0)
    .sort((x, y) => y.score - x.score)
    .slice(0, count - 1)
    .map((x) => x.a)
  const at = all.findIndex((a) => a.slug === item.slug)
  for (let i = 1; scored.length < count && i < all.length; i++) {
    const next = all[(at + i) % all.length]
    if (next.slug !== item.slug && !scored.includes(next)) scored.push(next)
  }
  return scored
}
