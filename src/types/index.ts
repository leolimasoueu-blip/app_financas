export type TransactionType = 'income' | 'expense'

export interface Transaction {
  id: string
  user_id: string
  type: TransactionType
  amount: number
  category: string
  description: string | null
  date: string
  created_at: string
}

export interface TransactionFormData {
  type: TransactionType
  amount: string
  category: string
  description: string
  date: string
}

export interface FilterState {
  year: number
  month: number
  category: string
  type: 'all' | TransactionType
}
