import { useState } from 'react'
import { FinanceProvider, useFinance } from './context/FinanceContext'
import SummaryCards from './components/SummaryCards'
import TransactionForm from './components/TransactionForm'
import TransactionList from './components/TransactionList'
import MonthlyCharts from './components/MonthlyCharts'
import BudgetWarnings from './components/BudgetWarnings'
import BudgetSettings from './components/BudgetSettings'
import CategoryManager from './components/CategoryManager'
import {
  getCurrentMonthKey,
  getMonthOptions,
  monthKeyToLabel,
} from './utils/dateUtils'

const TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: '◫' },
  { id: 'transactions', label: 'Transactions', icon: '☰' },
  { id: 'budgets', label: 'Budgets', icon: '◎' },
  { id: 'categories', label: 'Categories', icon: '▦' },
]

function AppContent() {
  const { transactions, addTransaction, updateTransaction, getMonthSummary } =
    useFinance()

  const [activeTab, setActiveTab] = useState('dashboard')
  const [monthKey, setMonthKey] = useState(getCurrentMonthKey())
  const [editing, setEditing] = useState(null)

  const monthOptions = getMonthOptions(transactions)
  const summary = getMonthSummary(monthKey)

  const handleSave = (data) => {
    if (editing) {
      updateTransaction(editing.id, data)
      setEditing(null)
    } else {
      addTransaction(data)
    }
  }

  const handleEdit = (tx) => {
    setEditing(tx)
    setActiveTab('transactions')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="app">
      <header className="header">
        <div className="header__brand">
          <span className="header__logo">$</span>
          <div>
            <h1>Finance Tracker</h1>
            <p>Track income, expenses & savings</p>
          </div>
        </div>
        <div className="header__month">
          <label htmlFor="month-select">Month</label>
          <select
            id="month-select"
            value={monthKey}
            onChange={(e) => setMonthKey(e.target.value)}
          >
            {monthOptions.map((key) => (
              <option key={key} value={key}>
                {monthKeyToLabel(key)}
              </option>
            ))}
          </select>
        </div>
      </header>

      <nav className="nav">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            className={`nav__tab ${activeTab === tab.id ? 'nav__tab--active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <span className="nav__icon">{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </nav>

      <main className="main">
        <SummaryCards
          income={summary.income}
          expenses={summary.expenses}
          savings={summary.savings}
        />

        <BudgetWarnings monthKey={monthKey} />

        {activeTab === 'dashboard' && (
          <MonthlyCharts monthKey={monthKey} />
        )}

        {activeTab === 'transactions' && (
          <>
            <TransactionForm
              editing={editing}
              onCancel={() => setEditing(null)}
              onSave={handleSave}
            />
            <TransactionList monthKey={monthKey} onEdit={handleEdit} />
          </>
        )}

        {activeTab === 'budgets' && <BudgetSettings />}
        {activeTab === 'categories' && <CategoryManager />}
      </main>

      <footer className="footer">
        Data saved locally in your browser
      </footer>
    </div>
  )
}

export default function App() {
  return (
    <FinanceProvider>
      <AppContent />
    </FinanceProvider>
  )
}
