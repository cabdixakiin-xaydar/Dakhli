"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Check, ChevronDown, Calendar, Users, Info, Loader2, Wallet, PlusCircle, FileText, Receipt } from "lucide-react"
import { useAppState } from "@/lib/store"
import { feedback, showError } from "@/lib/feedback"
import { SuccessModal } from "@/components/ui/success-modal"
import { DatePicker } from "@/components/ui/date-picker"
import { Input } from "@/components/ui/input"
import { InvoiceGenerator, buildPDF } from "@/components/invoice-generator"
import type { InvoiceMode, InvoiceData } from "@/components/invoice-generator"
import { GenerateDocConfirmation } from "@/components/generate-doc-confirmation"

type PaymentStatus = "paid" | "partial" | "due"

export function IncomeForm() {
  const { addTransaction, addDue, profile } = useAppState()
  const [status, setStatus] = useState<PaymentStatus>("partial")
  const [amount, setAmount] = useState("")
  const [receivedAmount, setReceivedAmount] = useState("")
  const [client, setClient] = useState("")
  const [date, setDate] = useState(new Date().toISOString().split("T")[0])
  const [context, setContext] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showSuccessModal, setShowSuccessModal] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState("Cash")
  const [showPaymentMethods, setShowPaymentMethods] = useState(false)
  const [category, setCategory] = useState("")
  const [showCategories, setShowCategories] = useState(false)
  const [invoiceOpen, setInvoiceOpen] = useState(false)
  const [invoiceMode, setInvoiceMode] = useState<InvoiceMode>("invoice")
  const [showConfirmDoc, setShowConfirmDoc] = useState(false)
  const [pendingDocData, setPendingDocData] = useState<InvoiceData | null>(null)

  const incomeCategories = [
    "Salary",
    "Project",
    "Side Hustle",
    "Gift",
    "Other",
  ]

  const paymentMethods = [
    { id: "evc", name: "EVC Plus", provider: "Hormuud" },
    { id: "zaad", name: "Zaad", provider: "Telesom" },
    { id: "edahab", name: "eDahab", provider: "Somtel" },
    { id: "golis", name: "Golis", provider: "Golis" },
    { id: "other_ea", name: "Other EA Wallet", provider: "Mobile Money" },
    { id: "cash", name: "Cash", provider: "Physical" },
    { id: "bank", name: "Bank Transfer", provider: "Future-proof" },
  ]

  const handleSubmit = async () => {
    if (!amount || !client || !category) {
      showError("Please fill in required fields including category")
      return
    }

    setIsSubmitting(true)

    try {
      const parsedAmount = Number.parseFloat(amount.replace(/,/g, ""))
      const parsedReceived = receivedAmount ? Number.parseFloat(receivedAmount.replace(/,/g, "")) : parsedAmount

      await addTransaction({
        client,
        amount: status === "partial" ? parsedReceived : parsedAmount,
        type: "income",
        status,
        date: date, // Keep as YYYY-MM-DD string
        context,
        paymentMethod,
        category,
      })

      // If partial or due, add to dues list
      if (status === "partial" && parsedAmount > parsedReceived) {
        await addDue({
          client,
          amount: parsedAmount - parsedReceived,
          dueDate: new Date(new Date().setDate(new Date().getDate() + 14)).toISOString().split('T')[0],
          status: "pending",
          daysLeft: 14,
          type: "owed_to_me",
          bucket: "needs",
        })
      } else if (status === "due") {
        await addDue({
          client,
          amount: parsedAmount,
          dueDate: new Date(new Date().setDate(new Date().getDate() + 14)).toISOString().split('T')[0],
          status: "pending",
          daysLeft: 14,
          type: "owed_to_me",
        })
      }

      setStatus("partial")

      // --- PREPARE DOCUMENT DATA (BUT DON'T GENERATE YET) ---
      const docData: InvoiceData = {
        mode: status === "paid" ? "receipt" : "invoice",
        invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
        issueDate: date,
        fromName: profile.name,
        fromEmail: profile.email || "",
        fromPhone: profile.phone || "",
        fromAddress: "",
        toName: client,
        toEmail: "",
        toPhone: "",
        toAddress: "",
        items: [{
          id: "1",
          description: category || "Service",
          quantity: 1,
          unitPrice: parsedAmount
        }],
        notes: context || "Thank you for your business!",
        currency: profile.currency,
      }

      if (status === "partial") {
        docData.amountReceived = parsedReceived
        docData.balanceDue = parsedAmount - parsedReceived
      }

      setPendingDocData(docData)
      setShowConfirmDoc(true)

      setAmount("")
      setReceivedAmount("")
      setClient("")
      setContext("")

    } catch (error) {
      showError("Failed to save income. Please try again.")
      console.error(error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const profileForInvoice = {
    name: profile.name,
    email: profile.email,
    phone: profile.phone,
    currency: profile.currency,
    profession: profile.profession,
    businessLogo: (profile as any).businessLogo,
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto pb-20">

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">New Income</h1>
          <p className="text-sm text-muted-foreground uppercase tracking-widest font-bold">Standardized {profile.currency}</p>
        </div>
        <div className="flex items-center gap-2">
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
      </div>

      {/* Form Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="bg-card border border-border rounded-2xl p-6 space-y-6 shadow-xl"
      >
        {/* Total Project Value */}
        <div className="text-center pb-6 border-b border-border">
          <p className="text-sm text-muted-foreground mb-3 uppercase tracking-widest font-bold">Total Project Value</p>
          <div className="flex items-center justify-center gap-3">
            <span className="text-2xl md:text-3xl font-bold text-primary">{profile.currency}</span>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="text-3xl md:text-4xl font-bold bg-transparent text-foreground placeholder:text-muted-foreground/20 outline-none w-full max-w-[200px] text-center"
            />
          </div>
        </div>

        {/* Payment Status */}
        <div className="space-y-4">
          <label className="text-sm font-bold text-foreground uppercase tracking-widest">Payment Status</label>
          <div className="flex bg-muted rounded-xl p-1">
            {(["paid", "partial", "due"] as const).map((s) => (
              <motion.button
                key={s}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setStatus(s)}
                className={`flex-1 py-3 px-2 rounded-lg text-xs font-bold transition-all capitalize ${status === s ? "bg-primary text-primary-foreground shadow-lg" : "text-muted-foreground hover:text-foreground"
                  }`}
              >
                {s}
              </motion.button>
            ))}
          </div>
        </div>

        {/* Amount Received Now (Conditional) */}
        <AnimatePresence>
          {status === "partial" && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-4"
            >
              <div className="bg-primary/5 border border-primary/20 rounded-2xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <label className="text-sm font-bold text-primary uppercase tracking-widest">Amount Received Now</label>
                  <span className="text-[10px] font-bold bg-primary text-primary-foreground px-2 py-0.5 rounded-full uppercase">Immediate Cash</span>
                </div>
                <div className="relative">
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 text-xl font-bold text-primary/50">{profile.currency}</span>
                  <input
                    type="number"
                    value={receivedAmount}
                    onChange={(e) => setReceivedAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-full bg-transparent text-2xl font-bold text-foreground outline-none pl-14 py-2"
                  />
                </div>
                <p className="mt-3 text-xs text-muted-foreground flex items-center gap-2">
                  <Info className="w-3 h-3 text-primary" />
                  Remaining balance will be added to your Owed list.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Client & Date */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-foreground uppercase tracking-widest">Client / Source</label>
            <div className="relative">
              <Users className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                value={client}
                onChange={(e) => setClient(e.target.value)}
                placeholder="Client Name"
                className="bg-muted border-none h-14 pl-12 rounded-2xl font-medium"
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-foreground uppercase tracking-widest">Date</label>
            <DatePicker
              value={new Date(date + 'T00:00:00')}
              onChange={(d) => {
                if (d) {
                  // Format date as YYYY-MM-DD in local timezone
                  const year = d.getFullYear()
                  const month = String(d.getMonth() + 1).padStart(2, '0')
                  const day = String(d.getDate()).padStart(2, '0')
                  setDate(`${year}-${month}-${day}`)
                } else {
                  const now = new Date()
                  const year = now.getFullYear()
                  const month = String(now.getMonth() + 1).padStart(2, '0')
                  const day = String(now.getDate()).padStart(2, '0')
                  setDate(`${year}-${month}-${day}`)
                }
              }}
            />
          </div>
        </div>

        {/* Income Category */}
        <div className="space-y-2">
          <label className="block text-sm font-bold text-foreground uppercase tracking-widest">Income Category</label>
          <div className="relative">
            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={() => setShowCategories(!showCategories)}
              className="w-full flex items-center justify-between bg-muted rounded-xl py-4 px-4 text-foreground hover:bg-muted/80 transition-colors"
            >
              <div className="flex items-center gap-3">
                <PlusCircle className="w-5 h-5 text-muted-foreground" />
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
                  {incomeCategories.map((cat) => (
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

        {/* Context */}
        <div className="space-y-2">
          <label className="text-sm font-bold text-foreground uppercase tracking-widest">Context (Notes)</label>
          <textarea
            value={context}
            onChange={(e) => setContext(e.target.value)}
            placeholder="What was this for? (e.g. Website Deposit)"
            rows={3}
            className="w-full bg-muted rounded-2xl p-4 text-foreground outline-none focus:ring-2 focus:ring-primary/20 transition-all resize-none"
          />
        </div>

        <motion.button
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="w-full h-16 bg-primary text-primary-foreground rounded-2xl font-bold text-lg shadow-xl shadow-primary/20 flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {isSubmitting ? <Loader2 className="w-6 h-6 animate-spin" /> : <> <Check className="w-6 h-6" /> Save Income Entry </>}
        </motion.button>
      </motion.div>

      <SuccessModal
        isOpen={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        title="Income Captured!"
        description="Your income has been split via the 60/20/20 rule and recorded safely."
      />

      <GenerateDocConfirmation
        isOpen={showConfirmDoc}
        onClose={() => setShowConfirmDoc(false)}
        onConfirm={() => pendingDocData && buildPDF(pendingDocData)}
        type={pendingDocData?.mode || "invoice"}
      />
    </motion.div>
  )
}
