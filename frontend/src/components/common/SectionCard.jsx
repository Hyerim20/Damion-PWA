import ActionButton from './ActionButton'
import './SectionCard.css'

export default function SectionCard({
  title,
  subtitle,
  actionLabel = '전체보기',
  actionTo,
  className = '',
  children,
}) {
  return (
    <section className={`section-card ${className}`}>
      <header className="section-card__header">
        <div>
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {actionTo && <ActionButton to={actionTo}>{actionLabel}</ActionButton>}
      </header>
      <div className="section-card__body">{children}</div>
    </section>
  )
}
