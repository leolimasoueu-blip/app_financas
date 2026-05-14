'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { SummaryCards } from '@/components/SummaryCards'
import { ExpenseChart } from '@/components/ExpenseChart'
import { TransactionFilters } from '@/components/TransactionFilters'
import { TransactionForm } from '@/components/TransactionForm'
import { TransactionList } from '@/components/TransactionList'
import { Button } from '@/components/ui/button'
import { MONTHS } from '@/lib/utils'
import { Transaction, FilterState } from '@/types'
import { Plus } from 'lucide-react'

const now = new Date()

export default function DashboardPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Transaction | null>(null)
  const [filters, setFilters] = useState<FilterState>({
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    category: 'all',
    type: 'all',
  })

  const fetchTransactions = useCallback(async () => {
    setLoading(true)
    const supabase = createClient()

    const startDate = `${filters.year}-${String(filters.month).padStart(2, '0')}-01`
    const endDay = new Date(filters.year, filters.month, 0).getDate()
    const endDate = `${filters.year}-${String(filters.month).padStart(2, '0')}-${endDay}`

    let query = supabase
      .from('transactions')
      .select('*')
      .gte('date', startDate)
      .lte('date', endDate)
      .order('date', { ascending: false })

    if (filters.type !== 'all') query = query.eq('type', filters.type)
    if (filters.category !== 'all') query = query.eq('category', filters.category)

    const { data } = await query
    setTransactions((data as Transaction[]) || [])
    setLoading(false)
  }, [filters])

  useEffect(() => {
    fetchTransactions()
  }, [fetchTransactions])

  // Summary uses all transactions for the month (ignores type/category filter)
  const [monthlySummary, setMonthlySummary] = useState({ income: 0, expense: 0 })

  useEffect(() => {
    async function fetchSummary() {
      const supabase = createClient()
      const startDate = `${filters.year}-${String(filters.month).padStart(2, '0')}-01`
      const endDay = new Date(filters.year, filters.month, 0).getDate()
      const endDate = `${filters.year}-${String(filters.month).padStart(2, '0')}-${endDay}`

      const { data } = await supabase
        .from('transactions')
        .select('type, amount')
        .gte('date', startDate)
        .lte('date', endDate)

      if (data) {
        const income = data.filter((t) => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0)
        const expense = data.filter((t) => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0)
        setMonthlySummary({ income, expense })
      }
    }
    fetchSummary()
  }, [filters.year, filters.month, transactions])

  function handleEdit(t: Transaction) {
    setEditing(t)
    setFormOpen(true)
  }

  function handleCloseForm() {
    setFormOpen(false)
    setEditing(null)
  }

  const monthLabel = `${MONTHS[filters.month - 1]} ${filters.year}`

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#1E3A5F]">Dashboard</h1>
          <p className="text-sm text-muted-foreground">{monthLabel}</p>
        </div>
        <Button
          onClick={() => { setEditing(null); setFormOpen(true) }}
          className="gap-2 self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          Nova transação
        </Button>
      </div>

      {/* Summary cards */}
      <SummaryCards
        totalIncome={monthlySummary.income}
        totalExpense={monthlySummary.expense}
      />

      {/* Chart */}
      <ExpenseChart transactions={transactions} />

      {/* Filters + list */}
      <div className="space-y-3">
        <h2 className="text-base font-semibold text-[#1E3A5F]">Transações</h2>
        <TransactionFilters filters={filters} onChange={setFilters} />

        {loading ? (
          <div className="flex items-center justify-center h-32 text-muted-foreground text-sm">
            Carregando...
          </div>
        ) : (
          <TransactionList
            transactions={transactions}
            onEdit={handleEdit}
            onDeleted={fetchTransactions}
          />
        )}
      </div>

      {/* Form modal */}
      <TransactionForm
        open={formOpen}
        onClose={handleCloseForm}
        onSaved={fetchTransactions}
        editing={editing}
      />
    </div>
  )
}
