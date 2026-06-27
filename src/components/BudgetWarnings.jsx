import { useFinance } from '../context/FinanceContext'

export default function BudgetWarnings({ monthKey }) {
  const { getBudgetWarnings } = useFinance()
  const warnings = getBudgetWarnings(monthKey)

  if (warnings.length === 0) return null

  return (
    <div className="budget-warnings">
      <h3 className="section-title">Budget Alerts</h3>
      <div className="budget-warnings__list">
        {warnings.map((w) => (
          <div
            key={w.category.id}
            className={`budget-warning budget-warning--${w.level}`}
          >
            <span className="budget-warning__icon">
              {w.level === 'danger' ? '⚠' : '◉'}
            </span>
            <div className="budget-warning__content">
              <p className="budget-warning__message">{w.message}</p>
              <div className="budget-warning__bar">
                <div
                  className="budget-warning__fill"
                  style={{ width: `${Math.min(w.percent, 100)}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
