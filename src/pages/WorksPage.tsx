import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  useLocation,
  useNavigate,
  useNavigationType,
  useSearchParams,
} from 'react-router-dom'
import { CategoryFilter } from '../components/works/CategoryFilter'
import { FeaturedWorks } from '../components/works/FeaturedWorks'
import { WorkGrid } from '../components/works/WorkGrid'
import {
  restoreWorksListScroll,
  saveWorksListScroll,
  type WorksListLocationState,
} from '../lib/homeScroll'
import { getAllCategories, getAllWorks, getFeaturedWorks } from '../lib/works'

export function WorksPage() {
  const allWorks = getAllWorks()
  const featuredWorks = getFeaturedWorks()
  const categories = getAllCategories()
  const [searchParams, setSearchParams] = useSearchParams()
  const selectedCategory = searchParams.get('category')
  const location = useLocation()
  const navigate = useNavigate()
  const navigationType = useNavigationType()
  const listState = (location.state ?? null) as WorksListLocationState | null
  const [instantEntry, setInstantEntry] = useState(
    () => navigationType === 'POP' || Boolean(listState?.restoreWorksListScroll),
  )
  const previousPathnameRef = useRef(location.pathname)
  const gridKey = selectedCategory ?? 'all'

  const works = useMemo(() => {
    if (!selectedCategory) return allWorks
    return allWorks.filter((work) =>
      work.categories.includes(selectedCategory),
    )
  }, [allWorks, selectedCategory])

  useLayoutEffect(() => {
    const previousPathname = previousPathnameRef.current
    previousPathnameRef.current = location.pathname

    if (listState?.restoreWorksListScroll) {
      restoreWorksListScroll()
      navigate(
        {
          pathname: '.',
          search: location.search,
        },
        { replace: true, state: {} },
      )
      return
    }

    // カテゴリ切り替えだけならスクロール位置を維持し、カード登場アニメは有効化
    if (previousPathname === '/works' && location.pathname === '/works') {
      setInstantEntry(false)
      return
    }

    if (navigationType === 'PUSH') {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    }
  }, [
    location.key,
    location.pathname,
    location.search,
    listState,
    navigate,
    navigationType,
  ])

  useLayoutEffect(() => {
    return () => {
      saveWorksListScroll()
    }
  }, [])

  const setCategory = (category: string | null) => {
    setInstantEntry(false)
    if (category == null) {
      setSearchParams({}, { replace: false })
      return
    }
    setSearchParams({ category }, { replace: false })
  }

  return (
    <div className={instantEntry ? 'works-page is-instant' : 'works-page'}>
      <header className="works-intro">
        <h1>
          Works
          <span>やったこと</span>
        </h1>
        <p>ロボコン、ものづくり、教育まわりで手がけた制作の記録。</p>
      </header>

      <FeaturedWorks works={featuredWorks} />

      <section id="works" className="works-section" aria-labelledby="works-heading">
        <div className="section-head">
          <h2 id="works-heading">
            すべての作品
            <span className="works-count">{allWorks.length}</span>
          </h2>
          <CategoryFilter
            categories={categories}
            value={selectedCategory}
            onChange={setCategory}
          />
          {selectedCategory && (
            <p className="filter-status">
              「{selectedCategory}」 {works.length} 件
            </p>
          )}
        </div>
        <WorkGrid key={gridKey} works={works} />
      </section>
    </div>
  )
}
