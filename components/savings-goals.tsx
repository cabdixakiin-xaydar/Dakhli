"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Plus, Share2, TrendingUp, Sparkles, Loader2, Pencil, Calendar, Tag, Wallet } from "lucide-react"
import { useAppState, type Transaction } from "@/lib/store"
import { feedback, showError, showSuccess } from "@/lib/feedback"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { DatePicker } from "@/components/ui/date-picker"
import { EditTransactionModal } from "@/components/edit-transaction-modal"

const emojis = ["💻", "🛡️", "🔧", "🏠", "🚗", "✈️", "💰", "📱", "🎓", "💍"]

export function SavingsGoals() {
  const { 
    savingsGoals, 
    addSavingsGoal, 
    updateSavingsGoal, 
    editSavingsGoal, 
    profile,
    filteredTransactions,
    addTransaction,
    updateTransaction
  } = useAppState()
  const [addGoalOpen, setAddGoalOpen] = useState(false)

  // Edit Goal State
  const [editGoalOpen, setEditGoalOpen] = useState(false)
  const [editGoalId, setEditGoalId] = useState<string | null>(null)
  const [editTitle, setEditTitle] = useState("")
  const [editTarget, setEditTarget] = useState("")
  const [editDeadline, setEditDeadline] = useState("")
  const [editEmoji, setEditEmoji] = useState("💰")
  const [isEditing, setIsEditing] = useState(false)
  const [addFundsOpen, setAddFundsOpen] = useState<string | number | null>(null)
  const [fundAmount, setFundAmount] = useState("")
  const [newTitle, setNewTitle] = useState("")
  const [newTarget, setNewTarget] = useState("")
  const [newDeadline, setNewDeadline] = useState("")
  const [newEmoji, setNewEmoji] = useState("💰")
  const [isAdding, setIsAdding] = useState(false)

  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)

  const savingsActivities = filteredTransactions
    .filter((tx) => (tx.bucket === "savings" && tx.type === "expense") || tx.savingsGoalId)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

  const totalSaved = savingsGoals.reduce((sum, g) => sum + g.current, 0)
  const totalTarget = savingsGoals.reduce((sum, g) => sum + g.target, 0)
  const totalProgress = totalTarget > 0 ? Math.min(100, (totalSaved / totalTarget) * 100) : 0

  const handleAddGoal = async () => {
    if (!newTitle || !newTarget || !newDeadline) {
      showError("Please fill in all fields")
      return
    }

    setIsAdding(true)
    await new Promise((resolve) => setTimeout(resolve, 500))

    addSavingsGoal({
      title: newTitle,
      target: Number.parseFloat(newTarget),
      current: 0,
      deadline: newDeadline,
      monthlyTarget: Math.round(Number.parseFloat(newTarget) / 6),
      emoji: newEmoji,
    })

    feedback.savingsGoalCreated()
    setNewTitle("")
    setNewTarget("")
    setNewDeadline("")
    setNewEmoji("💰")
    setAddGoalOpen(false)
    setIsAdding(false)
  }

  const handleAddFunds = async (id: string | number) => {
    if (!fundAmount) {
      showError("Please enter an amount")
      return
    }

    const parsedAmount = Number.parseFloat(fundAmount)
    if (Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      showError("Amount must be greater than 0")
      return
    }
    const goal = savingsGoals.find(g => g.id === id)

    addTransaction({
      client: `Funded: ${goal?.title || "Savings"}`,
      amount: parsedAmount,
      type: "expense",
      status: "paid",
      bucket: "savings",
      date: new Date().toISOString(),
      category: "Savings Transfer",
      savingsGoalId: id.toString(),
      paymentMethod: "Bank Transfer", // Default or you can make it selectable
    })

    await new Promise((resolve) => setTimeout(resolve, 300))
    updateSavingsGoal(id.toString(), parsedAmount)
    feedback.fundsAdded(fundAmount, profile.currency)
    setFundAmount("")
    setAddFundsOpen(null)
  }

  const handleShare = (goal: any) => {
    const progress = ((goal.current / goal.target) * 100).toFixed(0)
    const text = `I'm ${progress}% towards my "${goal.title}" savings goal on Dakhli! 🎯`
    navigator.clipboard.writeText(text)
    feedback.copiedToClipboard()
  }

  const openEditGoal = (goal: any) => {
    setEditGoalId(goal.id)
    setEditTitle(goal.title)
    setEditTarget(goal.target.toString())
    setEditDeadline(goal.deadline)
    setEditEmoji(goal.emoji)
    setEditGoalOpen(true)
  }

  const handleEditGoal = async () => {
    if (!editTitle || !editTarget || !editDeadline || !editGoalId) {
      showError("Please fill in all fields")
      return
    }

    setIsEditing(true)
    await new Promise((resolve) => setTimeout(resolve, 500))

    await editSavingsGoal(editGoalId, {
      title: editTitle,
      target: Number.parseFloat(editTarget),
      deadline: editDeadline,
      monthlyTarget: Math.round(Number.parseFloat(editTarget) / 6),
      emoji: editEmoji,
    })

    showSuccess("Goal updated", "Your savings goal has been updated successfully.")
    setEditGoalOpen(false)
    setIsEditing(false)
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">Savings Goals</h1>
          <p className="text-muted-foreground mt-1">Track your progress towards financial goals</p>
        </div>
        <Dialog open={addGoalOpen} onOpenChange={setAddGoalOpen}>
          <DialogTrigger asChild>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-xl font-medium hover:bg-primary/90 transition-colors"
            >
              <Plus className="w-4 h-4" />
              New Goal
            </motion.button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border">
            <DialogHeader>
              <DialogTitle className="text-foreground">Create Savings Goal</DialogTitle>
              <DialogDescription className="text-muted-foreground">
                Set a new financial target to work towards
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">Choose an icon</label>
                <div className="flex gap-2 flex-wrap">
                  {emojis.map((emoji) => (
                    <motion.button
                      key={emoji}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => setNewEmoji(emoji)}
                      className={`text-2xl p-2 rounded-lg transition-colors ${newEmoji === emoji ? "bg-primary/20 ring-2 ring-primary" : "bg-muted hover:bg-muted/80"
                        }`}
                    >
                      {emoji}
                    </motion.button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">Goal Title</label>
                <Input
                  placeholder="e.g. New Laptop"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="bg-muted border-border"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">Target Amount ({profile.currency})</label>
                <Input
                  type="number"
                  placeholder="0.00"
                  value={newTarget}
                  onChange={(e) => setNewTarget(e.target.value)}
                  className="bg-muted border-border"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">Deadline</label>
                <DatePicker
                  value={newDeadline ? new Date(newDeadline) : undefined}
                  onChange={(date) => setNewDeadline(date ? date.toISOString().split("T")[0] : "")}
                  placeholder="Target deadline"
                />
              </div>
              <Button onClick={handleAddGoal} disabled={isAdding} className="w-full bg-primary text-primary-foreground">
                {isAdding ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                Create Goal
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Total Savings Summary */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="bg-gradient-to-br from-primary/20 to-primary/5 rounded-2xl border border-primary/30 p-6 mb-8"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY }}
              className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center"
            >
              <Sparkles className="w-6 h-6 text-primary-foreground" />
            </motion.div>
            <div>
              <p className="text-sm text-muted-foreground">Total Saved</p>
              <p className="text-3xl font-bold text-foreground">{profile.currency} {totalSaved.toLocaleString()}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm text-muted-foreground">Target</p>
            <p className="text-xl font-semibold text-foreground">{profile.currency} {totalTarget.toLocaleString()}</p>
          </div>
        </div>
        <div className="h-3 bg-muted rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${totalProgress}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="h-full bg-primary rounded-full"
          />
        </div>
        <p className="text-sm text-muted-foreground mt-2">
          {totalProgress.toFixed(1)}% of total goals achieved
        </p>
      </motion.div>

      {/* Goals Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <AnimatePresence>
          {savingsGoals.map((goal, index) => {
            const progress = (goal.current / goal.target) * 100
            const clampedProgress = Math.min(100, Math.max(0, progress))
            const remaining = goal.target - goal.current
            return (
              <motion.div
                key={goal.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -4 }}
                className="bg-card rounded-2xl border border-border p-5 hover:border-primary/50 transition-colors"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <motion.span whileHover={{ scale: 1.2, rotate: 10 }} className="text-3xl">
                      {goal.emoji}
                    </motion.span>
                    <div>
                      <h3 className="font-semibold text-foreground">{goal.title}</h3>
                      <p className="text-sm text-muted-foreground">Due: {goal.deadline}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={(e) => { e.stopPropagation(); openEditGoal(goal); }}
                      className="p-2 rounded-lg hover:bg-muted transition-colors"
                      title="Edit Goal"
                    >
                      <Pencil className="w-4 h-4 text-muted-foreground" />
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={(e) => { e.stopPropagation(); handleShare(goal); }}
                      className="p-2 rounded-lg hover:bg-muted transition-colors"
                      title="Share Progress"
                    >
                      <Share2 className="w-4 h-4 text-muted-foreground" />
                    </motion.button>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold text-primary">{profile.currency} {goal.current.toLocaleString()}</span>
                    <span className="text-sm text-muted-foreground">of {profile.currency} {goal.target.toLocaleString()}</span>
                  </div>

                  <div className="h-3 bg-muted rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${clampedProgress}%` }}
                      transition={{ duration: 1, ease: "easeOut", delay: index * 0.1 }}
                      className="h-full bg-primary rounded-full"
                    />
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-primary font-medium">{clampedProgress.toFixed(0)}% complete</span>
                    <span className="text-muted-foreground">{profile.currency} {Math.max(0, remaining).toLocaleString()} to go</span>
                  </div>

                  <div className="pt-3 border-t border-border flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm">
                      <TrendingUp className="w-4 h-4 text-primary" />
                      <span className="text-muted-foreground">Monthly:</span>
                      <span className="font-medium text-foreground">{profile.currency} {goal.monthlyTarget.toLocaleString()}</span>
                    </div>
                    <Dialog
                      open={addFundsOpen === goal.id}
                      onOpenChange={(open) => {
                        setAddFundsOpen(open ? goal.id : null)
                        if (!open) setFundAmount("")
                      }}
                    >
                      <DialogTrigger asChild>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={(e) => e.stopPropagation()}
                          className="text-xs px-3 py-1.5 bg-primary/20 text-primary rounded-lg font-medium hover:bg-primary/30 transition-colors"
                        >
                          Add Funds
                        </motion.button>
                      </DialogTrigger>
                      <DialogContent className="bg-card border-border">
                        <DialogHeader>
                          <DialogTitle className="text-foreground">Add Funds to {goal.title}</DialogTitle>
                          <DialogDescription className="text-muted-foreground">
                            Current: {profile.currency} {goal.current.toLocaleString()} / {goal.target.toLocaleString()}
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 mt-4">
                          <Input
                            type="number"
                            min="0"
                            step="0.01"
                            placeholder={`Amount to add (${profile.currency})`}
                            value={fundAmount}
                            onChange={(e) => setFundAmount(e.target.value)}
                            className="bg-muted border-border"
                          />
                          <Button
                            onClick={() => handleAddFunds(goal.id)}
                            disabled={!fundAmount}
                            className="w-full bg-primary text-primary-foreground"
                          >
                            Add to Savings
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </AnimatePresence>

        {/* Add New Goal Card */}
        <motion.button
          whileHover={{ scale: 1.02, y: -4 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setAddGoalOpen(true)}
          className="bg-muted/50 border-2 border-dashed border-border rounded-2xl p-8 flex flex-col items-center justify-center gap-3 hover:border-primary/50 hover:bg-muted transition-colors"
        >
          <motion.div
            whileHover={{ rotate: 90 }}
            className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center"
          >
            <Plus className="w-6 h-6 text-muted-foreground" />
          </motion.div>
          <span className="font-medium text-muted-foreground">Create New Goal</span>
        </motion.button>
      </div>

      {/* Recent Activities Section */}
      <div className="mt-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-foreground">Recent Activities</h2>
        </div>
        <div className="bg-card rounded-2xl border border-border overflow-hidden">
          {savingsActivities.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground flex flex-col items-center">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
                <Sparkles className="w-8 h-8 text-primary" />
              </div>
              <p>No savings activities yet.</p>
              <p className="text-sm mt-1">Add funds to a goal to see it here.</p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {savingsActivities.slice(0, 10).map((tx) => (
                <motion.div
                  key={tx.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                      <Sparkles className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-foreground text-sm sm:text-base">
                          {tx.client}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(tx.date).toLocaleDateString()}
                        </span>
                        {tx.paymentMethod && (
                          <span className="flex items-center gap-1">
                            <Wallet className="w-3 h-3" />
                            {tx.paymentMethod}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between sm:justify-end gap-4">
                    <span className="text-lg sm:text-xl font-bold text-primary">
                      +{profile.currency} {tx.amount.toLocaleString()}
                    </span>
                    <button
                      onClick={() => {
                        setEditingTransaction(tx)
                        setIsEditModalOpen(true)
                      }}
                      className="p-2 rounded-lg hover:bg-muted text-muted-foreground transition-colors"
                      title="Edit transaction"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Edit Goal Modal */}
      <Dialog open={editGoalOpen} onOpenChange={setEditGoalOpen}>
        <DialogContent className="bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-foreground">Edit Savings Goal</DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Update your financial target
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">Choose an icon</label>
              <div className="flex gap-2 flex-wrap">
                {emojis.map((emoji) => (
                  <motion.button
                    key={emoji}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setEditEmoji(emoji)}
                    className={`text-2xl p-2 rounded-lg transition-colors ${editEmoji === emoji ? "bg-primary/20 ring-2 ring-primary" : "bg-muted hover:bg-muted/80"
                      }`}
                  >
                    {emoji}
                  </motion.button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">Goal Title</label>
              <Input
                placeholder="e.g. New Laptop"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="bg-muted border-border"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">Target Amount ({profile.currency})</label>
              <Input
                type="number"
                placeholder="0.00"
                value={editTarget}
                onChange={(e) => setEditTarget(e.target.value)}
                className="bg-muted border-border"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">Deadline</label>
              <DatePicker
                value={editDeadline ? new Date(editDeadline) : undefined}
                onChange={(date) => setEditDeadline(date ? date.toISOString().split("T")[0] : "")}
                placeholder="Target deadline"
              />
            </div>
            <Button onClick={handleEditGoal} disabled={isEditing} className="w-full bg-primary text-primary-foreground">
              {isEditing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              Save Changes
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <EditTransactionModal
        transaction={editingTransaction}
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false)
          setTimeout(() => setEditingTransaction(null), 200) // Clear after animation
        }}
        onSave={updateTransaction}
        currency={profile.currency}
      />
    </motion.div>
  )
}
