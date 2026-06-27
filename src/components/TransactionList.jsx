import { useFinance } from '../context/FinanceContext'
import { formatCurrency, formatDate } from '../utils/dateUtils'

export default function TransactionList({ monthKey, onEdit }) {
  const { transactions, expenseCategories, incomeCategories, deleteTransaction } =
    useFinance()

  const allCategories = [...expenseCategories, ...incomeCategories]

  const filtered = transactions
    .filter((t) => {
      const d = new Date(t.date + 'T00:00:00')
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
      return key === monthKey
    })
    .sort((a, b) => new Date(b.date) - new Date(a.date))

  const getCategory = (categoryId) =>
    allCategories.find((c) => c.id === categoryId)

  if (filtered.length === 0) {
    return (
      <div className="transaction-list">
        <h3 className="section-title">Transactions</h3>
        <div className="empty-state">
          <p>No transactions this month.</p>
          <p className="empty-state__hint">Add your first transaction above.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="transaction-list">
      <h3 className="section-title">Transactions ({filtered.length})</h3>
      <div className="transaction-list__items">
        {filtered.map((tx) => {
          const category = getCategory(tx.categoryId)
          return (
            <div key={tx.id} className="transaction-item">
              <div
                className="transaction-item__icon"
                style={{ backgroundColor: category?.color || '#C8A2C8' }}
              >
                {tx.type === 'income' ? '+' : '−'}
              </div>
              <div className="transaction-item__details">
                <span className="transaction-item__desc">
                  {tx.description || category?.name || 'Transaction'}
                </span>
                <span className="transaction-item__meta">
                  {category?.name} · {formatDate(tx.date)}
                </span>
              </div>
              <span
                className={`transaction-item__amount transaction-item__amount--${tx.type}`}
              >
                {tx.type === 'income' ? '+' : '−'}
                {formatCurrency(tx.amount)}
              </span>
              <div className="transaction-item__actions">
                <button
                  className="btn-icon"
                  onClick={() => onEdit(tx)}
                  title="Edit"
                >
                  ✎
                </button>
                <button
                  className="btn-icon btn-icon--danger"
                  onClick={() => deleteTransaction(tx.id)}
                  title="Delete"
                >
                  ✕
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
