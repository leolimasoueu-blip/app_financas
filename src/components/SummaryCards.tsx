import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatCurrency } from '@/lib/utils'
import { TrendingUp, TrendingDown, Wallet } from 'lucide-react'

interface SummaryCardsProps {
  totalIncome: number
  totalExpense: number
}

export function SummaryCards({ totalIncome, totalExpense }: SummaryCardsProps) {
  const balance = totalIncome - totalExpense

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <Card className="border-0 shadow-sm bg-white">
        <CardHeader className="flex flex-row items-center justify-between pb-2 pt-5 px-5">
          <CardTitle className="text-sm font-medium text-muted-foreground">Total de Receitas</CardTitle>
          <div className="bg-[#27AE60]/10 p-2 rounded-lg">
            <TrendingUp className="h-4 w-4 text-[#27AE60]" />
          </div>
        </CardHeader>
        <CardContent className="px-5 pb-5">
          <p className="text-2xl font-bold text-[#27AE60]">{formatCurrency(totalIncome)}</p>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-sm bg-white">
        <CardHeader className="flex flex-row items-center justify-between pb-2 pt-5 px-5">
          <CardTitle className="text-sm font-medium text-muted-foreground">Total de Despesas</CardTitle>
          <div className="bg-[#C0392B]/10 p-2 rounded-lg">
            <TrendingDown className="h-4 w-4 text-[#C0392B]" />
          </div>
        </CardHeader>
        <CardContent className="px-5 pb-5">
          <p className="text-2xl font-bold text-[#C0392B]">{formatCurrency(totalExpense)}</p>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-sm bg-white">
        <CardHeader className="flex flex-row items-center justify-between pb-2 pt-5 px-5">
          <CardTitle className="text-sm font-medium text-muted-foreground">Saldo</CardTitle>
          <div
            className={`p-2 rounded-lg ${balance >= 0 ? 'bg-[#1E3A5F]/10' : 'bg-[#C0392B]/10'}`}
          >
            <Wallet className={`h-4 w-4 ${balance >= 0 ? 'text-[#1E3A5F]' : 'text-[#C0392B]'}`} />
          </div>
        </CardHeader>
        <CardContent className="px-5 pb-5">
          <p className={`text-2xl font-bold ${balance >= 0 ? 'text-[#1E3A5F]' : 'text-[#C0392B]'}`}>
            {formatCurrency(balance)}
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
