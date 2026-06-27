import { useState } from 'react'
import { useFinance } from '../context/FinanceContext'

export default function TransactionForm({ editing, onCancel, onSave }) {
  const { expenseCategories, incomeCategories } = useFinance()

  const [type, setType] = useState(editing?.type || 'expense')
  const [amount, setAmount] = useState(editing?.amount?.toString() || '')
  const [categoryId, setCategoryId] = useState(editing?.categoryId || '')
  const [description, setDescription] = useState(editing?.description || '')
  const [date, setDate] = useState(
    editing?.date || new Date().toISOString().split('T')[0]
  )

  const categories = type === 'expense' ? expenseCategories : incomeCategories

  const handleTypeChange = (newType) => {
    setType(newType)
    setCategoryId('')
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const parsed = parseFloat(amount)
    if (!parsed || parsed <= 0 || !categoryId) return

    onSave({
      type,
      amount: parsed,
      categoryId,
      description: description.trim(),
      date,
    })
  }

  return (
    <form className="transaction-form" onSubmit={handleSubmit}>
      <h3 className="section-title">
        {editing ? 'Edit Transaction' : 'Add Transaction'}
      </h3>

      <div className="type-toggle">
        <button
          type="button"
          className={`type-toggle__btn ${type === 'expense' ? 'type-toggle__btn--active type-toggle__btn--expense' : ''}`}
          onClick={() => handleTypeChange('expense')}
        >
          Expense
        </button>
        <button
          type="button"
          className={`type-toggle__btn ${type === 'income' ? 'type-toggle__btn--active type-toggle__btn--income' : ''}`}
          onClick={() => handleTypeChange('income')}
        >
          Income
        </button>
      </div>

      <div className="form-grid">
        <div className="form-field">
          <label htmlFor="amount">Amount</label>
          <input
            id="amount"
            type="number"
            min="0.01"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="date">Date</label>
          <input
            id="date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>

        <div className="form-field form-field--full">
          <label htmlFor="category">Category</label>
          <select
            id="category"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            required
          >
            <option value="">Select category</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field form-field--full">
          <label htmlFor="description">Description</label>
          <input
            id="description"
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What was this for?"
          />
        </div>
      </div>

      <div className="form-actions">
        {editing && (
          <button type="button" className="btn btn--ghost" onClick={onCancel}>
            Cancel
          </button>
        )}
        <button type="submit" className="btn btn--primary">
          {editing ? 'Update' : 'Add Transaction'}
        </button>
      </div>
    </form>
  )
}
