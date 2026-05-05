"use client"

import { useMemo } from "react"
import { motion } from "framer-motion"
import { 
  TrendingUp, TrendingDown, Target, Wallet, AlertCircle, Calendar as CalendarIcon 
} from "lucide-react"
import { useAppState } from "@/lib/store"
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from "recharts"
import { DateRangeFilter } from "@/components/date-range-filter"
import { format, subDays, startOfMonth, startOfDay, endOfDay, isSameDay } from "date-fns"
import { Button } from "@/components/ui/button"

export function InsightsDashboard({ onNavigate }: { onNavigate?: (tab: string) => void }) {
  const { 
    filteredTransactions, 
    dues,
    savingsGoals, 
    totalIncome, 
    totalExpenses, 
    profile,
    setDateFilter,
    dateFilter
  } = useAppState()

  // Calculate metrics
  const totalSavings = useMemo(() => {
    return savingsGoals.reduce((sum, goal) => sum + goal.current, 0)
  }, [savingsGoals])

  const totalDuesExpected = useMemo(() => {
    return dues
      .filter((d) => d.type === "owed_to_me" && d.status !== "paid")
      .reduce((sum, d) => sum + d.amount, 0)
  }, [dues])

  const totalDebtsOwed = useMemo(() => {
    return dues
      .filter((d) => d.type === "i_owe" && d.status !== "paid")
      .reduce((sum, d) => sum + d.amount, 0)
  }, [dues])

  // Chart data: Group by date
  const chartData = useMemo(() => {
    const dataByDate: Record<string, { date: string, income: number, expenses: number }> = {}
    
    // Sort transactions by date first to ensure correct order
    const sortedTx = [...filteredTransactions].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

    sortedTx.forEach((tx) => {
      if (!tx.date) return

      try {
        const dateObj = new Date(tx.date.includes('T') ? tx.date : tx.date + 'T00:00:00')
        if (isNaN(dateObj.getTime())) return

        // Use just the YYYY-MM-DD part for grouping
        const dateKey = tx.date.split("T")[0] 
        const displayDate = format(dateObj, 'MMM dd')

        if (!dataByDate[dateKey]) {
          dataByDate[dateKey] = { date: displayDate, income: 0, expenses: 0 }
        }
        
        if (tx.type === "income") {
          dataByDate[dateKey].income += tx.amount
        } else {
          dataByDate[dateKey].expenses += tx.amount
        }
      } catch (err) {
        console.error("Error processing transaction date:", tx.date)
      }
    })

    return Object.values(dataByDate)
  }, [filteredTransactions])

  // Quick Filters
  const setQuickFilter = (type: "daily" | "weekly" | "monthly") => {
    const today = new Date()
    if (type === "daily") {
      setDateFilter(startOfDay(today), endOfDay(today))
    } else if (type === "weekly") {
      setDateFilter(startOfDay(subDays(today, 7)), endOfDay(today))
    } else if (type === "monthly") {
      setDateFilter(startOfMonth(today), endOfDay(today))
    }
  }

  const isFilterActive = (type: "daily" | "weekly" | "monthly") => {
    if (!dateFilter.from || !dateFilter.to) return false
    const today = new Date()
    if (type === "daily") {
      return isSameDay(dateFilter.from, today) && isSameDay(dateFilter.to, today)
    }
    if (type === "weekly") {
      return isSameDay(dateFilter.from, subDays(today, 7)) && isSameDay(dateFilter.to, today)
    }
    if (type === "monthly") {
      return isSameDay(dateFilter.from, startOfMonth(today)) && isSameDay(dateFilter.to, today)
    }
    return false
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header & Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-foreground uppercase tracking-tight">Financial <span className="text-primary italic">Insights</span></h2>
          <p className="text-sm text-muted-foreground mt-1">Analyze your cash flow and net worth over time.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button 
            variant={isFilterActive("daily") ? "default" : "outline"} 
            size="sm" 
            onClick={() => setQuickFilter("daily")}
            className={isFilterActive("daily") ? "bg-primary text-primary-foreground font-bold" : "text-muted-foreground bg-card"}
          >
            Daily
          </Button>
          <Button 
            variant={isFilterActive("weekly") ? "default" : "outline"} 
            size="sm" 
            onClick={() => setQuickFilter("weekly")}
            className={isFilterActive("weekly") ? "bg-primary text-primary-foreground font-bold" : "text-muted-foreground bg-card"}
          >
            Weekly
          </Button>
          <Button 
            variant={isFilterActive("monthly") ? "default" : "outline"} 
            size="sm" 
            onClick={() => setQuickFilter("monthly")}
            className={isFilterActive("monthly") ? "bg-primary text-primary-foreground font-bold" : "text-muted-foreground bg-card"}
          >
            Monthly
          </Button>
          <div className="h-8 w-px bg-border mx-1 hidden sm:block" />
          <DateRangeFilter />
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <SummaryCard 
          title="Total Income" 
          amount={totalIncome} 
          currency={profile.currency} 
          icon={<TrendingUp className="w-5 h-5 text-primary" />} 
          trend="Earned"
        />
        <SummaryCard 
          title="Total Expenses" 
          amount={totalExpenses} 
          currency={profile.currency} 
          icon={<TrendingDown className="w-5 h-5 text-red-500" />} 
          trend="Spent"
        />
        <SummaryCard 
          title="Total Savings" 
          amount={totalSavings} 
          currency={profile.currency} 
          icon={<Target className="w-5 h-5 text-blue-500" />} 
          trend="Secured"
          onClick={() => onNavigate?.("savings")}
        />
        <SummaryCard 
          title="Money Expected" 
          amount={totalDuesExpected} 
          currency={profile.currency} 
          icon={<Wallet className="w-5 h-5 text-green-500" />} 
          trend="Outstanding Dues"
        />
        <SummaryCard 
          title="Money Owed" 
          amount={totalDebtsOwed} 
          currency={profile.currency} 
          icon={<AlertCircle className="w-5 h-5 text-orange-500" />} 
          trend="To Pay"
        />
      </div>

      {/* Cash Flow Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card border border-border rounded-3xl p-6 shadow-xl relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 blur-[100px] rounded-full pointer-events-none" />
        
        <div className="flex items-center justify-between mb-8 relative z-10">
          <div>
            <h3 className="text-xl font-bold text-foreground">Cash Flow Trends</h3>
            <p className="text-sm text-muted-foreground">Income vs Expenses over selected period</p>
          </div>
          <div className="flex gap-4 text-xs font-bold uppercase tracking-widest text-muted-foreground">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-primary" />
              <span>Income</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500" />
              <span>Expenses</span>
            </div>
          </div>
        </div>

        <div className="h-[400px] w-full relative z-10">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="date" stroke="#a3a3a3" fontSize={12} tickLine={false} axisLine={false} dy={10} />
                <YAxis stroke="#a3a3a3" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value >= 1000 ? (value/1000).toFixed(1) + 'k' : value}`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '12px', color: 'hsl(var(--foreground))' }}
                  itemStyle={{ fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="income" name="Income" stroke="hsl(var(--primary))" strokeWidth={3} fillOpacity={1} fill="url(#colorIncome)" />
                <Area type="monotone" dataKey="expenses" name="Expenses" stroke="#ef4444" strokeWidth={3} fillOpacity={1} fill="url(#colorExpense)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full w-full flex items-center justify-center text-muted-foreground flex-col gap-3">
              <CalendarIcon className="w-10 h-10 opacity-20" />
              <p>No transaction data available for the selected period.</p>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  )
}

function SummaryCard({ title, amount, currency, icon, trend, onClick }: { title: string, amount: number, currency: string, icon: React.ReactNode, trend: string, onClick?: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -5 }}
      onClick={onClick}
      className={`bg-card border border-border p-4 sm:p-5 rounded-2xl shadow-lg relative overflow-hidden group ${onClick ? "cursor-pointer hover:border-primary/50" : ""}`}
    >
      {/* Background glow effect on hover */}
      <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      
      <div className="flex justify-between items-start mb-4 relative z-10">
        <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center group-hover:scale-110 transition-transform">
          {icon}
        </div>
      </div>
      
      <div className="relative z-10">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-1">{title}</p>
        <div className="flex items-baseline gap-1 flex-wrap">
          <span className="text-sm font-bold text-primary">{currency}</span>
          <span className="text-xl sm:text-2xl font-black text-foreground tracking-tight">
            {amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>
        <p className="text-[10px] text-muted-foreground mt-2 font-medium">{trend}</p>
      </div>
    </motion.div>
  )
}
