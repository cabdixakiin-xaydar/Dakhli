"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, Check, Calendar, ChevronDown, Tag, Wallet, Users } from "lucide-react"
import { Input } from "@/components/ui/input"
import { DatePicker } from "@/components/ui/date-picker"
import type { Transaction } from "@/lib/store"
import { cn } from "@/lib/utils"

interface EditTransactionModalProps {
  transaction: Transaction | null
  isOpen: boolean
  onClose: () => void
  onSave: (id: string, updates: Partial<Transaction>) => Promise<void>
  currency: string
}

export function EditTransactionModal({
  transaction,
  isOpen,
  onClose,
  onSave,
  currency,
}: EditTransactionModalProps) {
  const [amount, setAmount] = useState("")
  const [client, setClient] = useState("")
  const [category, setCategory] = useState("")
  const [date, setDate] = useState(new Date().toISOString().split("T")[0])
  const [context, setContext] = useState("")
  const [paymentMethod, setPaymentMethod] = useState("")
  const [status, setStatus] = useState<"paid" | "partial" | "due">("paid")
  const [bucket, setBucket] = useState<"needs" | "savings" | "lifestyle">("lifestyle")
  
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showCategories, setShowCategories] = useState(false)
  const [showPaymentMethods, setShowPaymentMethods] = useState(false)

  const expenseCategories = [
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

  const incomeCategories = [
    "Salary",
    "Project",
    "Side Hustle",
    "Gift",
    "Other",
  ]

  const paymentMethodsList = [
    { id: "evc", name: "EVC Plus", provider: "Hormuud" },
    { id: "zaad", name: "Zaad", provider: "Telesom" },
    { id: "edahab", name: "eDahab", provider: "Somtel" },
    { id: "golis", name: "Golis", provider: "Golis" },
    { id: "other_ea", name: "Other EA Wallet", provider: "Mobile Money" },
    { id: "cash", name: "Cash", provider: "Physical" },
    { id: "bank", name: "Bank Transfer", provider: "Future-proof" },
  ]

  useEffect(() => {
    if (transaction) {
      setAmount(transaction.amount.toString())
      setClient(transaction.client || "")
      setCategory(transaction.category || "")
      // Convert ISO to YYYY-MM-DD
      setDate(transaction.date.split("T")[0])
      setContext(transaction.context || "")
      setPaymentMethod(transaction.paymentMethod || "Cash")
      setStatus(transaction.status || "paid")
      setBucket(transaction.bucket || "lifestyle")
    }
  }, [transaction])

  const handleSubmit = async () => {
    if (!transaction) return
    if (!amount || !client || !category) return

    setIsSubmitting(true)
    try {
      const parsedAmount = Number.parseFloat(amount.replace(/,/g, ""))
      const updates: Partial<Transaction> = {
        amount: parsedAmount,
        client,
        category,
        date: new Date(date).toISOString(),
        context,
        paymentMethod,
      }

      if (transaction.type === "income") {
        updates.status = status
      } else {
        updates.bucket = bucket
      }

      await onSave(transaction.id, updates)
      onClose()
    } catch (error) {
      console.error(error)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!transaction) return null

  const categories = transaction.type === "income" ? incomeCategories : expenseCategories
  const isIncome = transaction.type === "income"

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 z-50 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-x-3 sm:inset-x-4 top-[5%] sm:top-1/2 sm:-translate-y-1/2 z-50 mx-auto max-w-lg max-h-[90vh] overflow-y-auto rounded-xl sm:rounded-2xl"
          >
            <div className="bg-card border border-border rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow-xl">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-foreground">
                  Edit {isIncome ? "Income" : "Expense"}
                </h3>
                <button onClick={onClose} className="p-2 rounded-lg hover:bg-muted text-muted-foreground transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-5">
                {/* Amount */}
                <div>
                  <label className="block text-xs font-bold text-foreground uppercase tracking-widest mb-2">Amount</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">
                      {currency}
                    </span>
                    <Input
                      type="number"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="pl-14 h-14 text-xl font-semibold bg-muted border-none rounded-xl"
                    />
                  </div>
                </div>

                {/* Client / Source */}
                <div>
                  <label className="block text-xs font-bold text-foreground uppercase tracking-widest mb-2">
                    {isIncome ? "Client / Source" : "Recipient / Client"}
                  </label>
                  <div className="relative">
                    <Users className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input
                      value={client}
                      onChange={(e) => setClient(e.target.value)}
                      className="pl-12 h-12 bg-muted border-none rounded-xl"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Category */}
                  <div className="relative">
                    <label className="block text-xs font-bold text-foreground uppercase tracking-widest mb-2">Category</label>
                    <button
                      onClick={() => setShowCategories(!showCategories)}
                      className="w-full flex items-center justify-between bg-muted rounded-xl h-12 px-4 hover:bg-muted/80 transition-colors"
                    >
                      <span className="truncate mr-2">{category || "Select..."}</span>
                      <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />
                    </button>
                    <AnimatePresence>
                      {showCategories && (
                        <motion.div
                          initial={{ opacity: 0, y: -5 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -5 }}
                          className="absolute top-[70px] left-0 right-0 bg-card border border-border rounded-xl shadow-lg z-20 max-h-48 overflow-y-auto py-1"
                        >
                          {categories.map((c) => (
                            <button
                              key={c}
                              onClick={() => { setCategory(c); setShowCategories(false); }}
                              className={cn(
                                "w-full text-left px-4 py-2 hover:bg-muted text-sm transition-colors",
                                category === c && "bg-primary/10 text-primary"
                              )}
                            >
                              {c}
                            </button>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Date */}
                  <div>
                    <label className="block text-xs font-bold text-foreground uppercase tracking-widest mb-2">Date</label>
                    <DatePicker
                      value={new Date(date + 'T00:00:00')}
                      onChange={(d) => {
                        if (d) {
                          const year = d.getFullYear()
                          const month = String(d.getMonth() + 1).padStart(2, '0')
                          const day = String(d.getDate()).padStart(2, '0')
                          setDate(`${year}-${month}-${day}`)
                        }
                      }}
                    />
                  </div>
                </div>

                {/* Specific Fields */}
                {isIncome ? (
                  <div>
                    <label className="block text-xs font-bold text-foreground uppercase tracking-widest mb-2">Status</label>
                    <div className="flex bg-muted rounded-xl p-1">
                      {(["paid", "partial", "due"] as const).map((s) => (
                        <button
                          key={s}
                          onClick={() => setStatus(s)}
                          className={cn(
                            "flex-1 py-2 px-2 rounded-lg text-xs font-bold capitalize transition-colors",
                            status === s ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                          )}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-bold text-foreground uppercase tracking-widest mb-2">Bucket</label>
                    <div className="flex bg-muted rounded-xl p-1">
                      {[
                        { id: "needs", label: "Needs", color: "bg-blue-500 text-white" },
                        { id: "savings", label: "Savings", color: "bg-green-500 text-white" },
                        { id: "lifestyle", label: "Lifestyle", color: "bg-purple-500 text-white" },
                      ].map((b) => (
                        <button
                          key={b.id}
                          onClick={() => setBucket(b.id as any)}
                          className={cn(
                            "flex-1 py-2 px-2 rounded-lg text-xs font-bold transition-colors",
                            bucket === b.id ? b.color : "text-muted-foreground hover:text-foreground"
                          )}
                        >
                          {b.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Payment Method */}
                <div className="relative">
                  <label className="block text-xs font-bold text-foreground uppercase tracking-widest mb-2">Payment Method</label>
                  <button
                    onClick={() => setShowPaymentMethods(!showPaymentMethods)}
                    className="w-full flex items-center justify-between bg-muted rounded-xl h-12 px-4 hover:bg-muted/80 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <Wallet className="w-4 h-4 text-muted-foreground" />
                      <span>{paymentMethod || "Select..."}</span>
                    </div>
                    <ChevronDown className="w-4 h-4 text-muted-foreground" />
                  </button>
                  <AnimatePresence>
                    {showPaymentMethods && (
                      <motion.div
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -5 }}
                        className="absolute bottom-full mb-1 left-0 right-0 bg-card border border-border rounded-xl shadow-lg z-20 max-h-48 overflow-y-auto py-1"
                      >
                        {paymentMethodsList.map((m) => (
                          <button
                            key={m.id}
                            onClick={() => { setPaymentMethod(m.name); setShowPaymentMethods(false); }}
                            className={cn(
                              "w-full text-left px-4 py-2 hover:bg-muted text-sm transition-colors",
                              paymentMethod === m.name && "bg-primary/10 text-primary"
                            )}
                          >
                            <span className="font-semibold block">{m.name}</span>
                            <span className="text-[10px] text-muted-foreground uppercase">{m.provider}</span>
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Context (Notes) */}
                <div>
                  <label className="block text-xs font-bold text-foreground uppercase tracking-widest mb-2">Notes</label>
                  <textarea
                    value={context}
                    onChange={(e) => setContext(e.target.value)}
                    className="w-full bg-muted rounded-xl p-3 text-sm border-none outline-none resize-none"
                    rows={2}
                    placeholder="Additional context..."
                  />
                </div>
              </div>

              {/* Footer */}
              <div className="mt-6">
                <button
                  onClick={handleSubmit}
                  disabled={isSubmitting || !amount || !client || !category}
                  className="w-full h-12 bg-primary text-primary-foreground rounded-xl font-bold flex items-center justify-center gap-2 disabled:opacity-50 transition-transform active:scale-[0.98]"
                >
                  {isSubmitting ? "Saving..." : <> <Check className="w-5 h-5" /> Save Changes </>}
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
