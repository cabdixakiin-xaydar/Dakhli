"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Bell, Settings, TrendingUp, Eye, ShoppingCart, Banknote, Wifi, Plus } from "lucide-react"
import { useAppState } from "@/lib/store"
import { cn } from "@/lib/utils"

export function SharedDashboard() {
  const { transactions, savingsGoals, profile, totalIncome, totalExpenses } = useAppState()
  const [showBalance, setShowBalance] = useState(true)

  const totalAvailable = totalIncome - totalExpenses
  const yourContribution = totalAvailable * 0.6
  const partnerContribution = totalAvailable * 0.4

  const recentActivity = transactions.slice(0, 4)

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <span className="text-sm text-primary font-medium uppercase tracking-wide">Shared Dashboard</span>
          <h1 className="text-2xl font-bold text-foreground">Combined View</h1>
        </div>
        <div className="flex items-center gap-3">
          {/* Overlapping Avatars */}
          <div className="flex -space-x-3">
            <div className="w-10 h-10 rounded-full bg-primary/20 border-2 border-background flex items-center justify-center">
              <span className="text-sm font-medium text-primary">Y</span>
            </div>
            <div className="w-10 h-10 rounded-full bg-muted border-2 border-background overflow-hidden">
              <img src="/woman-portrait-avatar.jpg" alt="Partner" className="w-full h-full object-cover" />
            </div>
          </div>
          <div className="flex gap-2">
            <button className="relative p-2 rounded-lg hover:bg-muted">
              <Bell className="w-5 h-5 text-muted-foreground" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
            </button>
            <button className="p-2 rounded-lg hover:bg-muted">
              <Settings className="w-5 h-5 text-muted-foreground" />
            </button>
          </div>
        </div>
      </div>

      {/* Total Balance Card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card border border-border rounded-2xl p-6 mb-6"
      >
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="text-muted-foreground mb-1">Total Available</p>
            <div className="flex items-baseline gap-2">
              <span className="text-muted-foreground text-xl">{profile.currency}</span>
              <motion.span
                className="text-4xl font-bold text-foreground"
                initial={{ opacity: 0 }}
                animate={{ opacity: showBalance ? 1 : 0 }}
              >
                {showBalance ? totalAvailable.toLocaleString() : "•••••"}
              </motion.span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1 px-3 py-1 bg-primary/20 text-primary text-sm rounded-full">
              <TrendingUp className="w-4 h-4" />
              +12%
            </span>
            <button onClick={() => setShowBalance(!showBalance)} className="p-2 rounded-lg hover:bg-muted">
              <Eye className="w-5 h-5 text-muted-foreground" />
            </button>
          </div>
        </div>

        {/* Contribution Bars */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">You (60%)</span>
            <span className="text-muted-foreground">Sarah (40%)</span>
          </div>
          <div className="flex h-3 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: "60%" }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="bg-primary"
            />
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: "40%" }}
              transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
              className="bg-muted-foreground/30"
            />
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-foreground font-medium">
              {profile.currency} {yourContribution.toLocaleString()}
            </span>
            <span className="text-foreground font-medium">
              {profile.currency} {partnerContribution.toLocaleString()}
            </span>
          </div>
        </div>
      </motion.div>

      {/* Partner Goals */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-foreground">Partner Goals</h2>
          <button className="text-sm text-primary hover:underline">See All</button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {savingsGoals.slice(0, 2).map((goal, index) => {
            const progress = (goal.current / goal.target) * 100
            return (
              <motion.div
                key={goal.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.02 }}
                className="bg-card border border-border rounded-2xl overflow-hidden"
              >
                {goal.image && (
                  <div className="h-24 overflow-hidden">
                    <img
                      src={goal.image || "/placeholder.svg"}
                      alt={goal.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="p-4">
                  <h3 className="font-medium text-foreground">{goal.title}</h3>
                  <p className="text-sm text-muted-foreground mb-3">{goal.deadline}</p>
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="text-primary font-medium">{(goal.current / 1000).toFixed(0)}k</span>
                    <span className="text-muted-foreground">Target: {(goal.target / 1000).toFixed(0)}k</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                      transition={{ duration: 1, ease: "easeOut" }}
                      className="h-full bg-primary rounded-full"
                    />
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="relative">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-foreground">Recent Activity</h2>
        </div>
        <div className="space-y-3">
          {recentActivity.map((tx, index) => (
            <motion.div
              key={tx.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ x: 4 }}
              className="flex items-center justify-between p-4 bg-card border border-border rounded-xl"
            >
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center",
                    tx.type === "income" ? "bg-primary/20" : "bg-muted",
                  )}
                >
                  {tx.category === "Food & Dining" ? (
                    <ShoppingCart className="w-5 h-5 text-muted-foreground" />
                  ) : tx.type === "income" ? (
                    <Banknote className="w-5 h-5 text-primary" />
                  ) : (
                    <Wifi className="w-5 h-5 text-muted-foreground" />
                  )}
                </div>
                <div>
                  <p className="font-medium text-foreground">{tx.client}</p>
                  <p className="text-sm text-muted-foreground">{tx.date}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className={cn("font-semibold", tx.type === "income" ? "text-primary" : "text-foreground")}>
                  {tx.type === "income" ? "+" : "-"} {profile.currency} {tx.amount.toLocaleString()}
                </span>
                {tx.by && (
                  <div className="w-6 h-6 rounded-full bg-muted overflow-hidden">
                    {tx.by === "Sarah" ? (
                      <img src="/woman-avatar-small.jpg" alt="Sarah" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-primary/20 flex items-center justify-center">
                        <span className="text-xs text-primary">Y</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>

        {/* FAB */}
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className="fixed bottom-6 right-6 w-14 h-14 bg-primary rounded-full flex items-center justify-center shadow-lg shadow-primary/30"
        >
          <Plus className="w-6 h-6 text-primary-foreground" />
        </motion.button>
      </div>
    </motion.div>
  )
}
