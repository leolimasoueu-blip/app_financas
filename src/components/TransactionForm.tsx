'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog'
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '@/lib/utils'
import { Transaction, TransactionFormData, TransactionType } from '@/types'

interface TransactionFormProps {
  open: boolean
  onClose: () => void
  onSaved: () => void
  editing?: Transaction | null
}

const defaultForm: TransactionFormData = {
  type: 'expense',
  amount: '',
  category: '',
  description: '',
  date: new Date().toISOString().split('T')[0],
}

export function TransactionForm({ open, onClose, onSaved, editing }: TransactionFormProps) {
  const [form, setForm] = useState<TransactionFormData>(defaultForm)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (editing) {
      setForm({
        type: editing.type,
        amount: String(editing.amount),
        category: editing.category,
        description: editing.description || '',
        date: editing.date,
      })
    } else {
      setForm(defaultForm)
    }
    setError('')
  }, [editing, open])

  const categories = form.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES

  function set(key: keyof TransactionFormData, value: string) {
    setForm((prev) => {
      const next = { ...prev, [key]: value }
      if (key === 'type') next.category = ''
      return next
    })
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    const amount = parseFloat(form.amount.replace(',', '.'))
    if (isNaN(amount) || amount <= 0) {
      setError('Informe um valor válido maior que zero.')
      return
    }
    if (!form.category) {
      setError('Selecione uma categoria.')
      return
    }

    setLoading(true)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { setError('Sessão expirada.'); setLoading(false); return }

    const payload = {
      user_id: user.id,
      type: form.type as TransactionType,
      amount,
      category: form.category,
      description: form.description || null,
      date: form.date,
    }

    const { error: dbError } = editing
      ? await supabase.from('transactions').update(payload).eq('id', editing.id)
      : await supabase.from('transactions').insert(payload)

    setLoading(false)
    if (dbError) { setError('Erro ao salvar. Tente novamente.'); return }

    onSaved()
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-[#1E3A5F]">
            {editing ? 'Editar Transação' : 'Nova Transação'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="space-y-2">
            <Label>Tipo</Label>
            <div className="grid grid-cols-2 gap-2">
              {(['income', 'expense'] as TransactionType[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => set('type', t)}
                  className={`py-2.5 rounded-md text-sm font-medium border-2 transition-colors ${
                    form.type === t
                      ? t === 'income'
                        ? 'bg-[#27AE60] border-[#27AE60] text-white'
                        : 'bg-[#C0392B] border-[#C0392B] text-white'
                      : 'bg-white border-input text-muted-foreground hover:border-gray-400'
                  }`}
                >
                  {t === 'income' ? '+ Receita' : '− Despesa'}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">Valor (R$)</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              min="0.01"
              placeholder="0,00"
              value={form.amount}
              onChange={(e) => set('amount', e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label>Categoria</Label>
            <Select value={form.category} onValueChange={(v) => set('category', v)}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione..." />
              </SelectTrigger>
              <SelectContent>
                {categories.map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="date">Data</Label>
            <Input
              id="date"
              type="date"
              value={form.date}
              onChange={(e) => set('date', e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descrição (opcional)</Label>
            <Input
              id="description"
              placeholder="Ex: Supermercado, Salário..."
              value={form.description}
              onChange={(e) => set('description', e.target.value)}
            />
          </div>

          {error && (
            <p className="text-sm text-[#C0392B] bg-[#C0392B]/5 border border-[#C0392B]/20 rounded-md px-3 py-2">
              {error}
            </p>
          )}

          <DialogFooter className="gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={loading}
              variant={form.type === 'income' ? 'income' : 'default'}
              className={form.type === 'expense' ? 'bg-[#C0392B] hover:bg-[#C0392B]/90' : ''}
            >
              {loading ? 'Salvando...' : editing ? 'Salvar alterações' : 'Adicionar'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
