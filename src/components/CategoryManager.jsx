import { useState } from 'react'
import { useFinance } from '../context/FinanceContext'

export default function CategoryManager() {
  const {
    expenseCategories,
    incomeCategories,
    addCategory,
    deleteCategory,
  } = useFinance()

  const [newExpense, setNewExpense] = useState('')
  const [newIncome, setNewIncome] = useState('')

  const handleAdd = (type, name, setter) => {
    const trimmed = name.trim()
    if (!trimmed) return
    const categories = type === 'expense' ? expenseCategories : incomeCategories
    const exists = categories.some(
      (c) => c.name.toLowerCase() === trimmed.toLowerCase()
    )
    if (exists) return
    addCategory(type, trimmed)
    setter('')
  }

  const renderList = (type, categories, newName, setNewName) => (
    <div className="category-manager__section">
      <h4>{type === 'expense' ? 'Expense' : 'Income'} Categories</h4>
      <div className="category-manager__add">
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="New category name"
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleAdd(type, newName, setNewName)
          }}
        />
        <button
          className="btn btn--sm btn--primary"
          onClick={() => handleAdd(type, newName, setNewName)}
        >
          Add
        </button>
      </div>
      <div className="category-manager__list">
        {categories.map((cat) => (
          <div key={cat.id} className="category-tag">
            <span
              className="category-dot"
              style={{ backgroundColor: cat.color }}
            />
            {cat.name}
            <button
              className="category-tag__remove"
              onClick={() => deleteCategory(type, cat.id)}
              title="Remove category"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </div>
  )

  return (
    <div className="category-manager">
      <h3 className="section-title">Manage Categories</h3>
      <p className="section-subtitle">
        Customize categories for your income and expenses.
      </p>
      {renderList('expense', expenseCategories, newExpense, setNewExpense)}
      {renderList('income', incomeCategories, newIncome, setNewIncome)}
    </div>
  )
}
