import { Link, useNavigate } from 'react-router-dom'
import imageSizes from 'virtual:image-sizes'
import { saveWorksListScroll } from '../../lib/homeScroll'
import { formatWorkDate, type Work } from '../../lib/works'
import { CategoryList } from './CategoryList'

interface Props {
  work: Work
  index: number
}

export function WorkCard({ work, index }: Props) {
  const navigate = useNavigate()
  // 読み込み前から高さを確保し、並びが途中で動かないようにする
  const [width, height] = (work.thumbnail && imageSizes[work.thumbnail]) || []

  return (
    <article
      className="work-card"
      style={{ animationDelay: `${Math.min(index, 8) * 55}ms` }}
    >
      <Link
        to={`/works/${work.slug}`}
        className="work-card-main"
        state={{ fromList: true }}
        onClick={() => saveWorksListScroll()}
      >
        <div className="work-card-media">
          {work.thumbnail ? (
            <img
              src={work.thumbnail}
              alt=""
              loading="lazy"
              width={width}
              height={height}
            />
          ) : (
            <div className="work-card-fallback" aria-hidden="true" />
          )}
        </div>
        <div className="work-card-body">
          <time dateTime={work.date}>{formatWorkDate(work.date)}</time>
          <h2>{work.title}</h2>
          {work.summary && <p>{work.summary}</p>}
        </div>
      </Link>
      {work.categories.length > 0 && (
        <div className="work-card-categories">
          <CategoryList
            categories={work.categories}
            onSelect={(category) => {
              saveWorksListScroll()
              navigate(`/works?category=${encodeURIComponent(category)}`)
            }}
          />
        </div>
      )}
    </article>
  )
}
