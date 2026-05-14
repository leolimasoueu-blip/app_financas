'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { formatCurrency, formatDate } from '@/lib/utils'
import { Transaction } from '@/types'
import { Pencil, Trash2 } from 'lucide-react'

interface TransactionListProps {
  transactions: Transaction[]
  onEdit: (t: Transaction) => void
  onDeleted: () => void
}

export function TransactionList({ transactions, onEdit, onDeleted }: TransactionListProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null)

  async function handleDelete(id: string) {
    if (!confirm('Excluir esta transação?')) return
    setDeletingId(id)
    const supabase = createClient()
    await supabase.from('transactions').delete().eq('id', id)
    setDeletingId(null)
    onDeleted()
  }

  if (transactions.length === 0) {
    return (
      <Card className="border-0 shadow-sm bg-white">
        <CardContent className="flex items-center justify-center h-32 text-muted-foreground text-sm">
          Nenhuma transação encontrada para os filtros selecionados.
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-0 shadow-sm bg-white overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-[#F2F4F7]">
              <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Data</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Descrição</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden sm:table-cell">Categoria</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden md:table-cell">Tipo</th>
              <th className="text-right px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Valor</th>
              <th className="px-5 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {transactions.map((t) => (
              <tr key={t.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-5 py-3.5 whitespace-nowrap text-muted-foreground">
                  {formatDate(t.date)}
                </td>
                <td className="px-5 py-3.5">
                  <span className="font-medium text-foreground">
                    {t.description || t.category}
                  </span>
                  <span className="sm:hidden ml-2 text-xs text-muted-foreground">
                    · {t.category}
                  </span>
                </td>
                <td className="px-5 py-3.5 hidden sm:table-cell text-muted-foreground">
                  {t.category}
                </td>
                <td className="px-5 py-3.5 hidden md:table-cell">
                  <Badge variant={t.type === 'income' ? 'income' : 'expense'}>
                    {t.type === 'income' ? 'Receita' : 'Despesa'}
                  </Badge>
                </td>
                <td className="px-5 py-3.5 text-right font-semibold whitespace-nowrap">
                  <span className={t.type === 'income' ? 'text-[#27AE60]' : 'text-[#C0392B]'}>
                    {t.type === 'income' ? '+' : '-'} {formatCurrency(Number(t.amount))}
                  </span>
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-1 justify-end">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onEdit(t)}
                      className="h-8 w-8 text-muted-foreground hover:text-[#1E3A5F]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(t.id)}
                      disabled={deletingId === t.id}
                      className="h-8 w-8 text-muted-foreground hover:text-[#C0392B]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}
