import { useState } from 'react'
import { useFinance } from '../context/FinanceContext'
import { formatCurrency } from '../utils/dateUtils'

export default function BudgetSettings() {
  const { expenseCategories, budgets, setBudget, removeBudget } = useFinance()
  const [editingId, setEditingId] = useState(null)
  const [inputValue, setInputValue] = useState('')

  const startEdit = (categoryId) => {
    setEditingId(categoryId)
    setInputValue(budgets[categoryId]?.toString() || '')
  }

  const saveBudget = (categoryId) => {
    const limit = parseFloat(inputValue)
    if (!isNaN(limit) && limit > 0) {
      setBudget(categoryId, limit)
    } else {
      removeBudget(categoryId)
    }
    setEditingId(null)
    setInputValue('')
  }

  return (
    <div className="budget-settings">
      <h3 className="section-title">Monthly Budget Limits</h3>
      <p className="section-subtitle">
        Set spending limits per category. You&apos;ll get warnings at 80% and 100%.
      </p>
      <div className="budget-settings__list">
        {expenseCategories.map((cat) => (
          <div key={cat.id} className="budget-settings__row">
            <div className="budget-settings__category">
              <span
                className="category-dot"
                style={{ backgroundColor: cat.color }}
              />
              {cat.name}
            </div>
            {editingId === cat.id ? (
              <div className="budget-settings__edit">
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="0.00"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') saveBudget(cat.id)
                    if (e.key === 'Escape') setEditingId(null)
                  }}
                />
                <button className="btn btn--sm btn--primary" onClick={() => saveBudget(cat.id)}>
                  Save
                </button>
              </div>
            ) : (
              <button
                className="budget-settings__limit"
                onClick={() => startEdit(cat.id)}
              >
                {budgets[cat.id] ? formatCurrency(budgets[cat.id]) : 'Set limit'}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
