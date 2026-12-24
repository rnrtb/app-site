import { useLayoutEffect, useRef } from 'react'
import type { Work } from '../../lib/works'
import { WorkCard } from './WorkCard'

interface Props {
  works: Work[]
}

/**
 * 高さの違うカードを、そのとき一番短い列へ順に積む。
 * DOM の順序は新しい順のままなので、キーボード操作や読み上げの順番は変わらない。
 */
function layoutMasonry(grid: HTMLElement) {
  const cards = Array.from(grid.children) as HTMLElement[]

  // いったん通常のグリッドに戻し、画面幅に応じた列数と高さを測る
  grid.classList.remove('is-masonry')
  for (const card of cards) card.style.gridArea = ''
  const style = getComputedStyle(grid)
  const gap = parseFloat(style.columnGap) || 0
  const bottoms = style.gridTemplateColumns.split(' ').map(() => 0)
  const heights = cards.map((card) => card.offsetHeight)

  cards.forEach((card, index) => {
    const column = bottoms.indexOf(Math.min(...bottoms))
    const span = Math.ceil(heights[index] + gap)
    card.style.gridArea = `${bottoms[column] + 1} / ${column + 1} / span ${span} / auto`
    bottoms[column] += span
  })
  grid.classList.add('is-masonry')
}

export function WorkGrid({ works }: Props) {
  const gridRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const grid = gridRef.current
    if (!grid) return
    layoutMasonry(grid)
    // 画面幅の変更やフォントの読み込みでカードの大きさが変わったら並べ直す
    const observer = new ResizeObserver(() => layoutMasonry(grid))
    for (const card of grid.children) observer.observe(card)
    return () => observer.disconnect()
  }, [works])

  if (works.length === 0) {
    return <p className="empty-state">まだ公開中の作品がありません。</p>
  }

  return (
    <div className="work-grid" ref={gridRef}>
      {works.map((work, index) => (
        <WorkCard key={work.slug} work={work} index={index} />
      ))}
    </div>
  )
}
