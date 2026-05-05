"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Check, ChevronDown, Calendar, Tag, AlertTriangle, Loader2, Wallet } from "lucide-react"
import { useAppState } from "@/lib/store"
import { feedback, showError } from "@/lib/feedback"
import { cn } from "@/lib/utils"
import { SuccessModal } from "@/components/ui/success-modal"
import { DatePicker } from "@/components/ui/date-picker"

const categories = [
  "Food & Dining",
  "Transportation",
  "Utilities",
  "Office Supplies",
  "Software & Tools",
  "Marketing",
  "Entertainment",
  "Healthcare",
  "Other",
]

export function ExpenseForm() {
  const { addTransaction, totalExpenses, profile } = useAppState()
  const [amount, setAmount] = useState("")
  const [category, setCategory] = useState("")
  const [bucket, setBucket] = useState<"needs" | "savings" | "lifestyle" | "">("")
  const [showCategories, setShowCategories] = useState(false)
  const [date, setDate] = useState(new Date().toISOString().split("T")[0])
  const [notes, setNotes] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showSuccessModal, setShowSuccessModal] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState("Cash")
  const [showPaymentMethods, setShowPaymentMethods] = useState(false)

  const paymentMethods = [
    { id: "evc", name: "EVC Plus", provider: "Hormuud" },
    { id: "zaad", name: "Zaad", provider: "Telesom" },
    { id: "edahab", name: "eDahab", provider: "Somtel" },
    { id: "golis", name: "Golis", provider: "Golis" },
    { id: "other_ea", name: "Other EA Wallet", provider: "Mobile Money" },
    { id: "cash", name: "Cash", provider: "Physical" },
    { id: "bank", name: "Bank Transfer", provider: "Future-proof" },
  ]

  const monthlyLimit = profile.spendingLimit
  const currentSpending = totalExpenses
  const spendingPercentage = (currentSpending / monthlyLimit) * 100
  const isNearLimit = spendingPercentage >= 85

  const handleSubmit = async () => {
    if (!amount || !category || !bucket) {
      showError("Please fill in required fields including bucket classification")
      return
    }

    setIsSubmitting(true)

    try {
      const parsedAmount = Number.parseFloat(amount.replace(/,/g, ""))

      // SUCCESS FIX: We MUST await addTransaction
      await addTransaction({
        client: category,
        amount: parsedAmount,
        type: "expense",
        status: "paid",
        date: new Date(date).toISOString(), // Ensure ISO format
        category,
        bucket: bucket as "needs" | "savings" | "lifestyle",
        context: notes,
        paymentMethod,
      })

      // Show success modal
      setShowSuccessModal(true)

      // Reset form
      setAmount("")
      setCategory("")
      setBucket("")
      setNotes("")
    } catch (error) {
      showError("Failed to save expense. Please try again.")
      console.error(error)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-foreground">New Expense</h1>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="text-primary font-medium hover:underline disabled:opacity-50"
        >
          {isSubmitting ? "Saving..." : "Save"}
        </motion.button>
      </div>

      {/* Spending Alert */}
      <AnimatePresence>
        {isNearLimit && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4 mb-6 flex items-start gap-3"
          >
            <AlertTriangle className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-yellow-500">Approaching spending limit!</p>
              <p className="text-sm text-muted-foreground mt-1">
                You have spent {profile.currency} {currentSpending.toLocaleString()} of your {profile.currency} {monthlyLimit.toLocaleString()}{" "}
                monthly limit ({spendingPercentage.toFixed(0)}%)
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Form Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="bg-card rounded-2xl border border-border p-6 space-y-6"
      >
        {/* Amount */}
        <div className="text-center pb-6 border-b border-border">
          <p className="text-sm text-muted-foreground mb-3">Expense Amount</p>
          <div className="flex items-center justify-center gap-2">
            <button className="flex items-center gap-1 text-2xl md:text-3xl font-bold text-foreground hover:text-red-500 transition-colors">
              {profile.currency}
              <ChevronDown className="w-5 h-5" />
            </button>
            <div className="relative">
              <motion.span
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1, repeat: Number.POSITIVE_INFINITY }}
                className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-10 bg-red-500"
              />
              <input
                type="text"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="text-3xl md:text-4xl font-bold bg-transparent text-foreground placeholder:text-muted-foreground/50 outline-none pl-3 w-40 md:w-48"
              />
            </div>
          </div>
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">Category</label>
          <div className="relative">
            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={() => setShowCategories(!showCategories)}
              className="w-full flex items-center justify-between bg-muted rounded-xl py-4 px-4 text-foreground hover:bg-muted/80 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Tag className="w-5 h-5 text-muted-foreground" />
                <span className={category ? "text-foreground" : "text-muted-foreground"}>
                  {category || "Select Category"}
                </span>
              </div>
              <ChevronDown
                className={`w-5 h-5 text-muted-foreground transition-transform ${showCategories ? "rotate-180" : ""}`}
              />
            </motion.button>
            <AnimatePresence>
              {showCategories && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute top-full left-0 right-0 mt-2 bg-card border border-border rounded-xl shadow-lg z-10 overflow-hidden max-h-64 overflow-y-auto"
                >
                  {categories.map((cat) => (
                    <motion.button
                      key={cat}
                      whileHover={{ x: 4 }}
                      onClick={() => {
                        setCategory(cat)
                        setShowCategories(false)
                      }}
                      className={`w-full px-4 py-3 text-left hover:bg-muted transition-colors ${category === cat ? "bg-primary/10 text-primary" : "text-foreground"
                        }`}
                    >
                      {cat}
                    </motion.button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Bucket Selection */}
        <div className="space-y-3">
          <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <Tag className="w-4 h-4" />
            Classify this expense
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: "needs", label: "Needs", color: "bg-blue-500/10 text-blue-500 border-blue-500/20" },
              { id: "savings", label: "Savings", color: "bg-green-500/10 text-green-500 border-green-500/20" },
              { id: "lifestyle", label: "Lifestyle", color: "bg-purple-500/10 text-purple-500 border-purple-500/20" },
            ].map((b) => (
              <button
                key={b.id}
                onClick={() => setBucket(b.id as any)}
                type="button"
                className={cn(
                  "py-2 px-1 rounded-xl text-xs font-semibold border transition-all",
                  bucket === b.id ? b.color : "bg-muted/50 text-muted-foreground border-transparent hover:bg-muted"
                )}
              >
                {b.label}
              </button>
            ))}
          </div>
        </div>

        {/* Date */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">Date</label>
          <DatePicker
            value={date ? new Date(date + 'T00:00:00') : new Date()}
            onChange={(newDate) => {
              if (newDate) {
                const year = newDate.getFullYear()
                const month = String(newDate.getMonth() + 1).padStart(2, '0')
                const day = String(newDate.getDate()).padStart(2, '0')
                setDate(`${year}-${month}-${day}`)
              } else {
                const now = new Date()
                const year = now.getFullYear()
                const month = String(now.getMonth() + 1).padStart(2, '0')
                const day = String(now.getDate()).padStart(2, '0')
                setDate(`${year}-${month}-${day}`)
              }
            }}
            placeholder="Select date"
          />
        </div>

        {/* Payment Method */}
        <div className="space-y-4">
          <label className="text-sm font-bold text-foreground uppercase tracking-widest">Payment Method</label>
          <div className="relative">
            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={() => setShowPaymentMethods(!showPaymentMethods)}
              className="w-full flex items-center justify-between bg-muted rounded-xl py-4 px-4 text-foreground hover:bg-muted/80 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Wallet className="w-5 h-5 text-muted-foreground" />
                <span className="font-medium">{paymentMethod}</span>
              </div>
              <ChevronDown
                className={`w-5 h-5 text-muted-foreground transition-transform ${showPaymentMethods ? "rotate-180" : ""}`}
              />
            </motion.button>
            <AnimatePresence>
              {showPaymentMethods && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute top-full left-0 right-0 mt-2 bg-card border border-border rounded-xl shadow-lg z-10 overflow-hidden max-h-64 overflow-y-auto"
                >
                  {paymentMethods.map((method) => (
                    <motion.button
                      key={method.id}
                      whileHover={{ x: 4 }}
                      onClick={() => {
                        setPaymentMethod(method.name)
                        setShowPaymentMethods(false)
                      }}
                      className={`w-full px-4 py-3 text-left hover:bg-muted transition-colors flex flex-col ${paymentMethod === method.name ? "bg-primary/10 text-primary" : "text-foreground"
                        }`}
                    >
                      <span className="font-bold text-sm">{method.name}</span>
                      <span className="text-[10px] text-muted-foreground uppercase">{method.provider}</span>
                    </motion.button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Notes */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Notes <span className="text-muted-foreground font-normal">(Optional)</span>
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="What was this expense for?"
            rows={3}
            className="w-full bg-muted rounded-xl py-4 px-4 text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-red-500/50 transition-all resize-none"
          />
        </div>

        {/* Monthly Spending Progress */}
        <div className="bg-muted/50 rounded-xl p-4">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-muted-foreground">Monthly Spending</span>
            <span className="font-medium text-foreground">
              {profile.currency} {currentSpending.toLocaleString()} / {monthlyLimit.toLocaleString()}
            </span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(spendingPercentage, 100)}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
              className={`h-full rounded-full ${isNearLimit ? "bg-yellow-500" : "bg-primary"}`}
            />
          </div>
        </div>

        {/* Save Button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="w-full flex items-center justify-center gap-2 bg-red-500 text-white py-4 rounded-xl font-semibold text-lg hover:bg-red-600 transition-colors disabled:opacity-50"
        >
          {isSubmitting ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <>
              <Check className="w-5 h-5" />
              Save Expense
            </>
          )}
        </motion.button>
      </motion.div>

      {/* Success Modal */}
      <SuccessModal
        isOpen={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        title="Expense Recorded!"
        description="Your expense has been saved and your budget has been updated."
      />
    </motion.div>
  )
}
