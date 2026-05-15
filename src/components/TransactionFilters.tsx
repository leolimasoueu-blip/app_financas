'use client'

import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, MONTHS } from '@/lib/utils'
import { readAllCustomCategories } from '@/hooks/useCustomCategories'
import { FilterState } from '@/types'

interface TransactionFiltersProps {
  filters: FilterState
  onChange: (filters: FilterState) => void
}

const currentYear = new Date().getFullYear()
const years = [currentYear - 2, currentYear - 1, currentYear, currentYear + 1]

function getAllCategories() {
  const base = Array.from(new Set([...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES]))
  const custom = readAllCustomCategories()
  return Array.from(new Set([...base, ...custom])).sort()
}

export function TransactionFilters({ filters, onChange }: TransactionFiltersProps) {
  const allCategories = getAllCategories()

  function set(key: keyof FilterState, value: string | number) {
    onChange({ ...filters, [key]: value })
  }

  return (
    <div className="flex flex-wrap gap-3">
      <div className="flex-1 min-w-[130px]">
        <Select
          value={String(filters.month)}
          onValueChange={(v) => set('month', Number(v))}
        >
          <SelectTrigger className="bg-white border-0 shadow-sm">
            <SelectValue placeholder="Mês" />
          </SelectTrigger>
          <SelectContent>
            {MONTHS.map((m, i) => (
              <SelectItem key={i} value={String(i + 1)}>
                {m}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex-1 min-w-[100px]">
        <Select
          value={String(filters.year)}
          onValueChange={(v) => set('year', Number(v))}
        >
          <SelectTrigger className="bg-white border-0 shadow-sm">
            <SelectValue placeholder="Ano" />
          </SelectTrigger>
          <SelectContent>
            {years.map((y) => (
              <SelectItem key={y} value={String(y)}>
                {y}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex-1 min-w-[140px]">
        <Select value={filters.type} onValueChange={(v) => set('type', v)}>
          <SelectTrigger className="bg-white border-0 shadow-sm">
            <SelectValue placeholder="Tipo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os tipos</SelectItem>
            <SelectItem value="income">Receitas</SelectItem>
            <SelectItem value="expense">Despesas</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex-1 min-w-[160px]">
        <Select value={filters.category} onValueChange={(v) => set('category', v)}>
          <SelectTrigger className="bg-white border-0 shadow-sm">
            <SelectValue placeholder="Categoria" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas as categorias</SelectItem>
            {allCategories.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  )
}
