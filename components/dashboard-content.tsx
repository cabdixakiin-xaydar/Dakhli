"use client"
import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  TrendingUp,
  Wallet,
  Target,
  ArrowUpRight,
  ArrowDownRight,
  Utensils,
  Bus,
  Camera,
  Wifi,
  AlertTriangle,
  Bell,
  Plus,
  X,
  Check,
  User,
  Download,
  Pencil,
} from "lucide-react"
import type { Transaction } from "@/lib/store"
import { useAppState } from "@/lib/store"
import { feedback, showError } from "@/lib/feedback"
import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"
import { AICoachWidget } from "@/components/ai-coach-widget"
import { CategorySpendingChart } from "@/components/category-spending-chart"
import { DateRangeFilter } from "@/components/date-range-filter"
import { TargetIncomeCard } from "@/components/target-income-card"
import { BudgetSummaryCards } from "@/components/budget-summary-cards"
import { PerformanceCard } from "@/components/performance-card"
import { EditTransactionModal } from "@/components/edit-transaction-modal"
import { useRouter } from "next/navigation"

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
}

const quickAddCategories = [
  { id: "food", name: "Food & Dining", icon: Utensils, color: "bg-orange-500/20", iconColor: "text-orange-500" },
  { id: "transport", name: "Matatu/Transport", icon: Bus, color: "bg-blue-500/20", iconColor: "text-blue-500" },
  { id: "equipment", name: "Equipment", icon: Camera, color: "bg-purple-500/20", iconColor: "text-purple-500" },
  { id: "airtime", name: "Airtime & Data", icon: Wifi, color: "bg-green-500/20", iconColor: "text-green-500" },
]

interface QuickAddModalProps {
  category: (typeof quickAddCategories)[0] | null
  isOpen: boolean
  onClose: () => void
  onSubmit: (amount: number, description: string) => void
  currency: string
}

function QuickAddModal({ category, isOpen, onClose, onSubmit, currency }: QuickAddModalProps) {
  const [amount, setAmount] = useState("")
  const [description, setDescription] = useState("")

  const handleSubmit = () => {
    if (!amount || Number.parseFloat(amount) <= 0) {
      showError("Please enter a valid amount")
      return
    }
    onSubmit(Number.parseFloat(amount), description || category?.name || "")
    setAmount("")
    setDescription("")
    onClose()
  }

  if (!category) return null

  const Icon = category.icon

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 z-50"
          />
          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-x-3 sm:inset-x-4 top-1/2 -translate-y-1/2 z-50 mx-auto max-w-md"
          >
            <div className="bg-card border border-border rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow-xl">
              {/* Header */}
              <div className="flex items-center justify-between mb-4 sm:mb-6">
                <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                  <div className={cn("w-10 h-10 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl flex items-center justify-center shrink-0", category.color)}>
                    <Icon className={cn("w-5 h-5 sm:w-6 sm:h-6", category.iconColor)} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base sm:text-lg font-semibold text-foreground truncate">Add {category.name}</h3>
                    <p className="text-xs sm:text-sm text-muted-foreground">Quick expense entry</p>
                  </div>
                </div>
                <button onClick={onClose} className="p-1.5 sm:p-2 rounded-lg hover:bg-muted text-muted-foreground shrink-0 ml-2">
                  <X className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
              </div>

              {/* Amount Input */}
              <div className="mb-3 sm:mb-4">
                <label className="block text-xs sm:text-sm font-medium text-foreground mb-2">Amount</label>
                <div className="relative">
                  <span className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-medium text-sm sm:text-base">
                    {currency}
                  </span>
                  <Input
                    type="number"
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="pl-12 sm:pl-14 h-12 sm:h-14 text-xl sm:text-2xl font-semibold bg-muted border-border"
                    autoFocus
                  />
                </div>
              </div>

              {/* Description Input */}
              <div className="mb-4 sm:mb-6">
                <label className="block text-xs sm:text-sm font-medium text-foreground mb-2">Description (Optional)</label>
                <Input
                  placeholder={`e.g. ${category.name === "Food & Dining" ? "Lunch at cafe" : category.name === "Matatu/Transport" ? "Uber to office" : category.name === "Equipment" ? "USB Cable" : "Monthly data bundle"}`}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="h-10 sm:h-12 bg-muted border-border text-sm sm:text-base"
                />
              </div>

              {/* Quick Amount Buttons */}
              <div className="mb-4 sm:mb-6">
                <p className="text-xs sm:text-sm text-muted-foreground mb-2">Quick amounts</p>
                <div className="flex gap-1.5 sm:gap-2 flex-wrap">
                  {[100, 200, 500, 1000, 2000, 5000].map((quickAmount) => (
                    <motion.button
                      key={quickAmount}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setAmount(quickAmount.toString())}
                      className={cn(
                        "px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors",
                        amount === quickAmount.toString()
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-foreground hover:bg-muted/80",
                      )}
                    >
                      {quickAmount.toLocaleString()}
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Submit Button */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSubmit}
                className="w-full h-12 sm:h-14 bg-primary text-primary-foreground rounded-lg sm:rounded-xl font-semibold flex items-center justify-center gap-2 text-sm sm:text-base"
              >
                <Check className="w-4 h-4 sm:w-5 sm:h-5" />
                Add Expense
              </motion.button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

export function DashboardContent({ onNavigate }: { onNavigate?: (tab: string) => void }) {
  const {
    transactions,
    dues,
    savingsGoals,
    totalIncome,
    totalExpenses,
    profile,
    addTransaction,
    updateTransaction,
    filteredTransactions
  } = useAppState()
  const router = useRouter()
  const [quickAddCategory, setQuickAddCategory] = useState<(typeof quickAddCategories)[0] | null>(null)
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false)
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null)
  const [hasMounted, setHasMounted] = useState(false)

  useEffect(() => {
    setHasMounted(true)
  }, [])

  const netBalance = totalIncome - totalExpenses
  const totalOutstanding = dues.reduce((sum, d) => sum + d.amount, 0)
  const budgetUsed = totalExpenses
  const budgetPercentage = (budgetUsed / profile.spendingLimit) * 100
  const isOverBudget = budgetPercentage >= 85

  // Use filtered transactions for recent activity and sort by date descending
  const sortedActivities = [...filteredTransactions].sort((a, b) =>
    new Date(b.date).getTime() - new Date(a.date).getTime()
  ).slice(0, 10)

  const handleQuickAdd = (category: (typeof quickAddCategories)[0]) => {
    setQuickAddCategory(category)
    setIsQuickAddOpen(true)
  }

  const handleQuickAddSubmit = (amount: number, description: string) => {
    const category = quickAddCategory
    if (!category) return

    const bucketMap: Record<string, "needs" | "lifestyle" | "savings"> = {
      food: "needs",
      transport: "needs",
      equipment: "lifestyle",
      airtime: "lifestyle",
    }

    addTransaction({
      client: description,
      amount,
      type: "expense",
      status: "paid",
      date: new Date().toISOString().split("T")[0],
      category: category.name,
      bucket: bucketMap[category.id] || "lifestyle",
    })

    feedback.expenseRecorded()
  }

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return "Good Morning"
    if (hour < 17) return "Good Afternoon"
    return "Good Evening"
  }

  const handleSaveTransaction = async (id: string, updates: Partial<Transaction>) => {
    try {
      await updateTransaction(id, updates)
      // Custom feedback message could go here if needed
    } catch (error) {
      showError("Failed to update transaction.")
    }
  }

  if (!hasMounted) return <div className="min-h-screen animate-pulse bg-background/50" />

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-5 sm:space-y-6">
      <QuickAddModal
        category={quickAddCategory}
        isOpen={isQuickAddOpen}
        onClose={() => setIsQuickAddOpen(false)}
        onSubmit={handleQuickAddSubmit}
        currency={profile.currency}
      />
      
      <EditTransactionModal
        transaction={editingTransaction}
        isOpen={!!editingTransaction}
        onClose={() => setEditingTransaction(null)}
        onSave={handleSaveTransaction}
        currency={profile.currency}
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-6 mb-5 sm:mb-8">
        <div className="min-w-0 flex-1">
          <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-black text-foreground tracking-tight break-words">
            {getGreeting()}, {profile.name.split(" ")[0]}!
          </h1>
          <p className="text-muted-foreground mt-1 text-xs sm:text-sm md:text-base">Here's your financial overview for today</p>
        </div>
        <div className="flex items-center flex-wrap justify-end gap-2 sm:gap-3 self-end sm:self-auto shrink-0 w-full sm:w-auto">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 md:px-5 py-2 sm:py-2 md:py-2.5 bg-card hover:bg-muted text-foreground rounded-xl sm:rounded-2xl border border-border transition-all font-bold shadow-sm text-xs sm:text-sm"
            onClick={() => onNavigate?.("export")}
          >
            <Download className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary" />
            <span className="hidden sm:inline">Export Report</span>
            <span className="sm:hidden">Export</span>
          </motion.button>
          <button className="relative p-2 sm:p-2.5 rounded-lg sm:rounded-xl hover:bg-muted group border border-transparent hover:border-border transition-all">
            <Bell className="w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground group-hover:text-primary transition-colors" />
            <span className="absolute top-1.5 sm:top-2.5 right-1.5 sm:right-2.5 w-1.5 h-1.5 sm:w-2 sm:h-2 bg-primary rounded-full border-2 border-background" />
          </button>
          <div className="w-9 h-9 sm:w-10 sm:h-10 md:w-11 md:h-11 rounded-full bg-primary/20 overflow-hidden flex items-center justify-center border-2 border-primary/20 shrink-0">
            {profile.profileImage ? (
              <img src={profile.profileImage} alt={profile.name} className="w-full h-full object-cover" />
            ) : (
              <User className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
            )}
          </div>
        </div>
      </div>

      <PerformanceCard />

      {/* Target Income & Progress */}
      <motion.div variants={itemVariants}>
        <TargetIncomeCard />
      </motion.div>

      {/* 60 / 20 / 20 Budget Summary Cards */}
      <motion.div variants={itemVariants}>
        <BudgetSummaryCards />
      </motion.div>



      {/* Category Spending Chart */}
      <motion.div variants={itemVariants}>
        <CategorySpendingChart />
      </motion.div>


      <motion.div variants={itemVariants}>
        <div className="flex items-center justify-between mb-3 sm:mb-4">
          <h2 className="text-base sm:text-lg font-semibold text-foreground">Quick Add</h2>
          <button className="text-xs sm:text-sm text-primary hover:underline">Edit Grid</button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
          {quickAddCategories.map((category, index) => {
            const Icon = category.icon
            return (
              <motion.button
                key={category.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleQuickAdd(category)}
                className="bg-card border border-border rounded-xl sm:rounded-2xl p-3 sm:p-4 text-left hover:border-primary/50 transition-colors min-w-0"
              >
                <div className={cn("w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl flex items-center justify-center mb-2 sm:mb-3", category.color)}>
                  <Icon className={cn("w-4 h-4 sm:w-5 sm:h-5", category.iconColor)} />
                </div>
                <h3 className="font-medium text-foreground text-sm sm:text-base leading-tight">{category.name}</h3>
                <p className="text-xs sm:text-sm text-muted-foreground">Tap to add</p>
              </motion.button>
            )
          })}
        </div>
      </motion.div>

      <motion.div variants={itemVariants} className="relative pb-20 lg:pb-0">
        <div className="flex items-center justify-between mb-3 sm:mb-4">
          <h2 className="text-base sm:text-lg font-semibold text-foreground">Recent Activity</h2>
        </div>
        <div className="space-y-2 sm:space-y-3">
          {sortedActivities.length > 0 ? (
            sortedActivities.map((tx, index) => (
              <motion.div
                key={tx.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ x: 4 }}
                className="flex items-center justify-between gap-2 p-2.5 sm:p-3 bg-card border border-border rounded-lg sm:rounded-xl cursor-default"
              >
                <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                  <motion.div
                    whileHover={{ scale: 1.1 }}
                    className={cn(
                      "w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl flex items-center justify-center shrink-0",
                      tx.type === "income" ? "bg-primary/20" : "bg-muted",
                    )}
                  >
                    {tx.category === "Food & Dining" ? (
                      <Utensils className="w-4 h-4 sm:w-5 sm:h-5 text-orange-500" />
                    ) : tx.category === "Transport" || tx.category === "Matatu/Transport" ? (
                      <Bus className="w-4 h-4 sm:w-5 sm:h-5 text-blue-500" />
                    ) : tx.category === "Equipment" ? (
                      <Camera className="w-4 h-4 sm:w-5 sm:h-5 text-purple-500" />
                    ) : tx.category === "Airtime & Data" ? (
                      <Wifi className="w-4 h-4 sm:w-5 sm:h-5 text-green-500" />
                    ) : tx.type === "income" ? (
                      <ArrowUpRight className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
                    ) : (
                      <ArrowDownRight className="w-4 h-4 sm:w-5 sm:h-5 text-red-500" />
                    )}
                  </motion.div>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-foreground text-xs sm:text-sm md:text-base truncate">{tx.client}</p>
                    <p className="text-[10px] sm:text-xs text-muted-foreground truncate">
                      {new Date(tx.date).toLocaleDateString()} {tx.category && `• ${tx.category}`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 sm:gap-4 shrink-0 max-w-[45%] sm:max-w-none ml-1 sm:ml-4">
                  <p className={cn("font-semibold text-xs sm:text-sm md:text-base whitespace-nowrap truncate text-right", tx.type === "income" ? "text-primary" : "text-foreground")}>
                    {tx.type === "income" ? "+" : "-"} {profile.currency} {tx.amount.toLocaleString()}
                  </p>
                  <button
                    onClick={() => setEditingTransaction(tx)}
                    className="p-1.5 sm:p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                    title="Edit transaction"
                  >
                    <Pencil className="w-4 h-4 sm:w-5 sm:h-5" />
                  </button>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="text-center py-6 sm:py-8 text-muted-foreground border border-dashed border-border rounded-lg sm:rounded-xl text-sm sm:text-base">
              No activity matching filters
            </div>
          )}
        </div>

      </motion.div>

      <div className="fixed bottom-0 left-0 right-0 bg-card border-t border-border px-1.5 sm:px-2 pt-1.5 sm:pt-2 pb-[max(0.375rem,env(safe-area-inset-bottom))] flex justify-around lg:hidden z-30">
        {[
          { id: "dashboard", label: "Home", icon: Wallet, active: true },
          { id: "savings", label: "Savings", icon: Target, active: false },
          { id: "settings", label: "Profile", icon: User, active: false },
        ].map((item) => {
          const Icon = item.icon
          return (
            <button
              key={item.id}
              onClick={() => onNavigate?.(item.id)}
              className={cn(
                "flex flex-col items-center gap-0.5 sm:gap-1 px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg",
                item.active ? "text-primary" : "text-muted-foreground",
              )}
            >
              <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="text-[10px] sm:text-xs">{item.label}</span>
            </button>
          )
        })}
      </div>
    </motion.div>
  )
}
