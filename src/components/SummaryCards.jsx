import { formatCurrency } from '../utils/dateUtils'

export default function SummaryCards({ income, expenses, savings }) {
  const cards = [
    {
      label: 'Income',
      value: income,
      className: 'summary-card--income',
      icon: '↑',
    },
    {
      label: 'Expenses',
      value: expenses,
      className: 'summary-card--expense',
      icon: '↓',
    },
    {
      label: 'Savings',
      value: savings,
      className: savings >= 0 ? 'summary-card--savings' : 'summary-card--deficit',
      icon: savings >= 0 ? '✦' : '!',
    },
  ]

  return (
    <div className="summary-cards">
      {cards.map((card) => (
        <div key={card.label} className={`summary-card ${card.className}`}>
          <div className="summary-card__icon">{card.icon}</div>
          <div className="summary-card__content">
            <span className="summary-card__label">{card.label}</span>
            <span className="summary-card__value">{formatCurrency(card.value)}</span>
          </div>
        </div>
      ))}
    </div>
  )
}
