import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts'
import { useFinance } from '../context/FinanceContext'
import { THEME } from '../constants/categories'
import { formatCurrency, getMonthKey } from '../utils/dateUtils'

export default function MonthlyCharts({ monthKey }) {
  const { transactions, expenseCategories } = useFinance()

  const monthTx = transactions.filter(
    (t) => getMonthKey(t.date) === monthKey
  )

  const income = monthTx
    .filter((t) => t.type === 'income')
    .reduce((s, t) => s + t.amount, 0)
  const expenses = monthTx
    .filter((t) => t.type === 'expense')
    .reduce((s, t) => s + t.amount, 0)

  const overviewData = [
    { name: 'Income', amount: income, fill: THEME.toxic },
    { name: 'Expenses', amount: expenses, fill: THEME.lilac },
  ]

  const categoryMap = {}
  monthTx
    .filter((t) => t.type === 'expense')
    .forEach((t) => {
      categoryMap[t.categoryId] = (categoryMap[t.categoryId] || 0) + t.amount
    })

  const categoryData = Object.entries(categoryMap)
    .map(([id, amount]) => {
      const cat = expenseCategories.find((c) => c.id === id)
      return { name: cat?.name || id, value: amount, color: cat?.color || THEME.lilac }
    })
    .sort((a, b) => b.value - a.value)

  const CustomTooltip = ({ active, payload }) => {
    if (!active || !payload?.length) return null
    return (
      <div className="chart-tooltip">
        <p>{payload[0].payload.name || payload[0].name}</p>
        <p>{formatCurrency(payload[0].value)}</p>
      </div>
    )
  }

  const hasData = income > 0 || expenses > 0

  if (!hasData) {
    return (
      <div className="charts">
        <h3 className="section-title">Monthly Overview</h3>
        <div className="empty-state">
          <p>Add transactions to see charts.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="charts">
      <h3 className="section-title">Monthly Overview</h3>
      <div className="charts__grid">
        <div className="chart-card">
          <h4>Income vs Expenses</h4>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={overviewData} barGap={8}>
              <CartesianGrid strokeDasharray="3 3" stroke="#c5d8e8" />
              <XAxis dataKey="name" tick={{ fill: '#7a6b8a', fontSize: 13 }} />
              <YAxis tick={{ fill: '#7a6b8a', fontSize: 12 }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="amount" radius={[6, 6, 0, 0]}>
                {overviewData.map((entry, i) => (
                  <Cell key={i} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {categoryData.length > 0 && (
          <div className="chart-card">
            <h4>Expenses by Category</h4>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={2}
                >
                  {categoryData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  )
}
