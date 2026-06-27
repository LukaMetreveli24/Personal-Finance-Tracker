import {
  DEFAULT_EXPENSE_CATEGORIES,
  DEFAULT_INCOME_CATEGORIES,
} from '../constants/categories'

const STORAGE_KEY = 'personalFinanceTracker'

const defaultState = {
  transactions: [],
  expenseCategories: DEFAULT_EXPENSE_CATEGORIES,
  incomeCategories: DEFAULT_INCOME_CATEGORIES,
  budgets: {},
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultState
    const parsed = JSON.parse(raw)
    return {
      ...defaultState,
      ...parsed,
      expenseCategories: parsed.expenseCategories ?? defaultState.expenseCategories,
      incomeCategories: parsed.incomeCategories ?? defaultState.incomeCategories,
      budgets: parsed.budgets ?? {},
    }
  } catch {
    return defaultState
  }
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

export function generateId() {
  return crypto.randomUUID()
}
