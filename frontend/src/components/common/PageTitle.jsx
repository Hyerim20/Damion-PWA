import { Link } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import './PageTitle.css'

export default function PageTitle({ title, description, backTo, action }) {
  return (
    <div className="page-title-row">
      <div className="page-title-row__main">
        {backTo && (
          <Link className="page-title-row__back" to={backTo}>
            <ChevronLeft size={21} />
          </Link>
        )}
        <div>
          <h1>{title}</h1>
          {description && <p>{description}</p>}
        </div>
      </div>
      {action && <div className="page-title-row__action">{action}</div>}
    </div>
  )
}
