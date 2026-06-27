import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { CATEGORY_COLORS } from '../constants/categories'
import { generateId, loadState, saveState } from '../utils/storage'
import { getMonthKey } from '../utils/dateUtils'

const FinanceContext = createContext(null)

export function FinanceProvider({ children }) {
  const [state, setState] = useState(loadState)

  useEffect(() => {
    saveState(state)
  }, [state])

  const addTransaction = (transaction) => {
    setState((prev) => ({
      ...prev,
      transactions: [
        ...prev.transactions,
        { ...transaction, id: generateId() },
      ],
    }))
  }

  const updateTransaction = (id, updates) => {
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.map((t) =>
        t.id === id ? { ...t, ...updates } : t
      ),
    }))
  }

  const deleteTransaction = (id) => {
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((t) => t.id !== id),
    }))
  }

  const setBudget = (categoryId, limit) => {
    setState((prev) => ({
      ...prev,
      budgets: { ...prev.budgets, [categoryId]: limit },
    }))
  }

  const removeBudget = (categoryId) => {
    setState((prev) => {
      const budgets = { ...prev.budgets }
      delete budgets[categoryId]
      return { ...prev, budgets }
    })
  }

  const addCategory = (type, name) => {
    const id = name.toLowerCase().replace(/\s+/g, '-')
    const color = CATEGORY_COLORS[
      (type === 'expense' ? state.expenseCategories : state.incomeCategories).length %
        CATEGORY_COLORS.length
    ]
    const category = { id, name, color }
    setState((prev) => ({
      ...prev,
      [type === 'expense' ? 'expenseCategories' : 'incomeCategories']: [
        ...prev[type === 'expense' ? 'expenseCategories' : 'incomeCategories'],
        category,
      ],
    }))
    return category
  }

  const deleteCategory = (type, categoryId) => {
    setState((prev) => {
      const key = type === 'expense' ? 'expenseCategories' : 'incomeCategories'
      const budgets = { ...prev.budgets }
      delete budgets[categoryId]
      return {
        ...prev,
        [key]: prev[key].filter((c) => c.id !== categoryId),
        budgets,
      }
    })
  }

  const getMonthSummary = (monthKey) => {
    const monthTx = state.transactions.filter(
      (t) => getMonthKey(t.date) === monthKey
    )
    const income = monthTx
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0)
    const expenses = monthTx
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0)
    return { income, expenses, savings: income - expenses, transactions: monthTx }
  }

  const getCategorySpending = (monthKey) => {
    const monthTx = state.transactions.filter(
      (t) => t.type === 'expense' && getMonthKey(t.date) === monthKey
    )
    const spending = {}
    monthTx.forEach((t) => {
      spending[t.categoryId] = (spending[t.categoryId] || 0) + t.amount
    })
    return spending
  }

  const getBudgetWarnings = (monthKey) => {
    const spending = getCategorySpending(monthKey)
    const warnings = []

    Object.entries(state.budgets).forEach(([categoryId, limit]) => {
      if (!limit || limit <= 0) return
      const spent = spending[categoryId] || 0
      const category = state.expenseCategories.find((c) => c.id === categoryId)
      if (!category) return

      const percent = (spent / limit) * 100
      if (percent >= 100) {
        warnings.push({
          category,
          spent,
          limit,
          percent,
          level: 'danger',
          message: `${category.name} budget exceeded by ${formatOver(spent - limit)}`,
        })
      } else if (percent >= 80) {
        warnings.push({
          category,
          spent,
          limit,
          percent,
          level: 'warning',
          message: `${category.name} is at ${Math.round(percent)}% of budget`,
        })
      }
    })

    return warnings.sort((a, b) => b.percent - a.percent)
  }

  const value = useMemo(
    () => ({
      ...state,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      setBudget,
      removeBudget,
      addCategory,
      deleteCategory,
      getMonthSummary,
      getCategorySpending,
      getBudgetWarnings,
    }),
    [state]
  )

  return (
    <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>
  )
}

function formatOver(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount)
}

export function useFinance() {
  const ctx = useContext(FinanceContext)
  if (!ctx) throw new Error('useFinance must be used within FinanceProvider')
  return ctx
}
