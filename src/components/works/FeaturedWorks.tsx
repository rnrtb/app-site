import { Link } from 'react-router-dom'
import { saveWorksListScroll } from '../../lib/homeScroll'
import type { Work } from '../../lib/works'

interface Props {
  works: Work[]
}

/** 代表作（frontmatter に highlight がある作品）。先頭の1件を大きく出す */
export function FeaturedWorks({ works }: Props) {
  if (works.length === 0) return null

  return (
    <ul className="featured-works" aria-label="代表作">
      {works.map((work) => (
        <li key={work.slug}>
          <Link
            to={`/works/${work.slug}`}
            className="featured-work"
            state={{ fromList: true }}
            onClick={() => saveWorksListScroll()}
          >
            {work.thumbnail && <img src={work.thumbnail} alt="" />}
            <span className="featured-work-copy">
              <span className="featured-work-highlight">{work.highlight}</span>
              <span className="featured-work-title">{work.title}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
