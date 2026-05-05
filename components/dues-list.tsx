"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Bell, Check, Plus, Phone, MoreHorizontal, AlertTriangle, CheckCircle2, Edit3, Trash2, FileText, Receipt } from "lucide-react"
import { useAppState } from "@/lib/store"
import { feedback, showError } from "@/lib/feedback"
import { InvoiceGenerator, buildPDF } from "@/components/invoice-generator"
import type { InvoiceMode, InvoiceData } from "@/components/invoice-generator"
import { GenerateDocConfirmation } from "@/components/generate-doc-confirmation"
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
import { cn } from "@/lib/utils"
import { DatePicker } from "@/components/ui/date-picker"

export function DuesList() {
  const { dues, removeDue, updateDueStatus, updateDue, addDue, addTransaction, profile } = useAppState()
  const [activeTab, setActiveTab] = useState<"owed_to_me" | "i_owe">("owed_to_me")
  const [addDueOpen, setAddDueOpen] = useState(false)
  const [newClient, setNewClient] = useState("")
  const [newPhone, setNewPhone] = useState("") // Added phone state
  const [newAmount, setNewAmount] = useState("")
  const [newDueDate, setNewDueDate] = useState(new Date().toISOString().split("T")[0])
  const [newBucket, setNewBucket] = useState<"needs" | "savings" | "lifestyle">("needs")
  const [loadingId, setLoadingId] = useState<string | null>(null) // UUIDs are strings
  const [editingDue, setEditingDue] = useState<any>(null)
  const [isEditOpen, setIsEditOpen] = useState(false)
  // Invoice state
  const [invoiceOpen, setInvoiceOpen] = useState(false)
  const [invoiceMode, setInvoiceMode] = useState<InvoiceMode>("invoice")
  const [invoiceDue, setInvoiceDue] = useState<any>(null)
  const [showConfirmDoc, setShowConfirmDoc] = useState(false)
  const [pendingDocData, setPendingDocData] = useState<InvoiceData | null>(null)

  const filteredDues = dues.filter((d) => d.type === activeTab)
  const totalToCollect = dues.filter((d) => d.type === "owed_to_me").reduce((sum, d) => sum + d.amount, 0)
  const totalIOwe = dues.filter((d) => d.type === "i_owe").reduce((sum, d) => sum + d.amount, 0)

  const markAsPaid = async (id: string, client: string, amount: number) => {
    setLoadingId(id)
    try {
      await addTransaction({
        client: `Payment from ${client}`,
        amount,
        type: activeTab === "owed_to_me" ? "income" : "expense",
        status: "paid",
        date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      })

      await removeDue(id)
      feedback.paymentAdded()

      // --- PREPARE RECEIPT DATA (BUT DON'T GENERATE YET) ---
      const receiptData: InvoiceData = {
        mode: "receipt",
        invoiceNumber: `RCT-${Date.now().toString().slice(-6)}`,
        issueDate: new Date().toISOString().split("T")[0],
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
          description: `Payment for debt — ${client}`,
          quantity: 1,
          unitPrice: amount
        }],
        notes: "Thank you for clearing your balance!",
        currency: profile.currency,
      }

      setPendingDocData(receiptData)
      setShowConfirmDoc(true)
    } catch (error) {
      showError("Failed to mark as paid")
    } finally {
      setLoadingId(null)
    }
  }

  const sendReminder = async (id: string, client: string) => {
    setLoadingId(id)
    try {
      await updateDueStatus(id, "reminded")
      feedback.reminderSent(client)
    } catch (error) {
      showError("Failed to send reminder")
    } finally {
      setLoadingId(null)
    }
  }

  const handleAddDue = async () => {
    if (!newClient || !newAmount || !newDueDate) {
      showError("Please fill in all fields")
      return
    }

    try {
      await addDue({
        client: newClient,
        phone: newPhone,
        amount: Number.parseFloat(newAmount),
        dueDate: new Date(newDueDate).toISOString().split("T")[0],
        status: "pending",
        daysLeft: 14,
        type: activeTab,
      })

      feedback.dueAdded()
      setNewClient("")
      setNewPhone("")
      setNewAmount("")
      setNewDueDate(new Date().toISOString().split("T")[0])
      setNewBucket("needs")
      setAddDueOpen(false)
    } catch (error) {
      showError("Failed to add debt")
    }
  }

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this entry?")) {
      await removeDue(id)
      feedback.settingsUpdated()
    }
  }

  const handleEdit = (due: any) => {
    setEditingDue({ ...due })
    setIsEditOpen(true)
  }

  const handleUpdate = async () => {
    if (!editingDue) return
    try {
      await updateDue(editingDue.id, {
        client: editingDue.client,
        phone: editingDue.phone,
        amount: Number.parseFloat(editingDue.amount.toString()),
        dueDate: editingDue.dueDate,
      })
      setIsEditOpen(false)
      setEditingDue(null)
      feedback.dueAdded() // Reuse feedback for update
    } catch (error) {
      showError("Failed to update entry")
    }
  }

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .filter(n => n)
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  const openInvoice = (due: any, mode: InvoiceMode) => {
    setInvoiceDue(due)
    setInvoiceMode(mode)
    setInvoiceOpen(true)
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">Dues & Debts</h1>
          <p className="text-sm text-muted-foreground">Manage your receivables and payables</p>
        </div>
        <Button
          onClick={() => setAddDueOpen(true)}
          className="rounded-xl flex items-center gap-2 shadow-lg shadow-primary/20"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">
            {activeTab === "owed_to_me" ? "Add Due" : "Add Debt"}
          </span>
          <span className="sm:hidden">Add</span>
        </Button>
      </div>

      <div className="bg-muted rounded-2xl p-1 flex mb-6">
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={() => setActiveTab("owed_to_me")}
          className={cn(
            "flex-1 py-3 rounded-xl text-sm font-medium transition-all",
            activeTab === "owed_to_me"
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          People Owe Me
        </motion.button>
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={() => setActiveTab("i_owe")}
          className={cn(
            "flex-1 py-3 rounded-xl text-sm font-medium transition-all",
            activeTab === "i_owe"
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          I Owe
        </motion.button>
      </div>

      {/* Total Amount */}
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center mb-8"
      >
        <p className="text-muted-foreground mb-1">{activeTab === "owed_to_me" ? "Total to collect" : "Total I owe"}</p>
        <div className="flex items-baseline justify-center gap-2">
          <span className="text-muted-foreground text-xl">{profile.currency}</span>
          <motion.span
            key={activeTab === "owed_to_me" ? totalToCollect : totalIOwe}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-bold text-foreground"
          >
            {(activeTab === "owed_to_me" ? totalToCollect : totalIOwe).toLocaleString()}
          </motion.span>
        </div>
      </motion.div>

      {/* Dues List */}
      <div className="space-y-4">
        <AnimatePresence mode="popLayout">
          {filteredDues.map((due, index) => (
            <motion.div
              key={due.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -100 }}
              transition={{ delay: index * 0.05 }}
              layout
              className="bg-card rounded-2xl border border-border p-5"
            >
              <div className="flex items-start gap-4">
                {/* Avatar */}
                <motion.div whileHover={{ scale: 1.1 }} className="relative">
                  {due.avatar ? (
                    <img
                      src={due.avatar || "/placeholder.svg"}
                      alt={due.client}
                      className="w-14 h-14 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-full bg-primary/20 flex items-center justify-center">
                      <span className="text-lg font-semibold text-primary">{getInitials(due.client)}</span>
                    </div>
                  )}
                  {due.status === "overdue" && (
                    <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center">
                      <AlertTriangle className="w-3 h-3 text-white" />
                    </div>
                  )}
                </motion.div>

                {/* Info */}
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-foreground text-lg">{due.client}</h3>
                      {due.phone && (
                        <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
                          <Phone className="w-3 h-3" />
                          {due.phone}
                        </p>
                      )}
                      <p className={cn("text-sm", due.status === "overdue" ? "text-red-500" : "text-primary")}>
                        {due.status === "overdue" ? (
                          <span className="flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                            Overdue • {due.dueDate}
                          </span>
                        ) : (
                          <span className="flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                            Due {due.dueDate}
                          </span>
                        )}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-bold text-foreground">{due.amount.toLocaleString()}</p>
                      <p className="text-sm text-muted-foreground">{profile.currency}</p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 mt-4 flex-wrap">
                    {due.status === "overdue" ? (
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => sendReminder(due.id, due.client)}
                        disabled={loadingId === due.id}
                        className="flex-1 flex items-center justify-center gap-2 py-3 bg-primary text-primary-foreground rounded-xl font-medium disabled:opacity-50"
                      >
                        <Bell className="w-4 h-4" />
                        Remind
                      </motion.button>
                    ) : (
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => markAsPaid(due.id, due.client, due.amount)}
                        disabled={loadingId === due.id}
                        className="flex-1 flex items-center justify-center gap-2 py-3 bg-muted text-foreground rounded-xl font-medium disabled:opacity-50 hover:bg-muted/80"
                      >
                        <Check className="w-4 h-4" />
                        Mark Paid
                      </motion.button>
                    )}

                    
                    {due.phone && (
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => {
                          const cleanPhone = due.phone?.replace(/\s+/g, "")
                          window.location.href = `tel:${cleanPhone}`
                        }}
                        className="p-3 bg-muted rounded-xl"
                        title="Call"
                      >
                        <Phone className="w-5 h-5 text-muted-foreground" />
                      </motion.button>
                    )}

                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleEdit(due)}
                      className="p-3 bg-muted rounded-xl hover:bg-muted/80 transition-colors"
                      title="Edit"
                    >
                      <Edit3 className="w-5 h-5 text-muted-foreground" />
                    </motion.button>

                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleDelete(due.id)}
                      className="p-3 bg-red-500/10 rounded-xl hover:bg-red-500/20 transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-5 h-5 text-red-500" />
                    </motion.button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {filteredDues.length === 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-12">
            <CheckCircle2 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">All caught up!</p>
          </motion.div>
        )}
      </div>

      {/* FAB */}
      <Dialog open={addDueOpen} onOpenChange={setAddDueOpen}>
        <DialogTrigger asChild>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            className="fixed bottom-6 right-6 w-14 h-14 bg-primary rounded-full flex items-center justify-center shadow-lg shadow-primary/30"
          >
            <Plus className="w-6 h-6 text-primary-foreground" />
          </motion.button>
        </DialogTrigger>
        <DialogContent className="bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-foreground">
              {activeTab === "owed_to_me" ? "Add Someone Who Owes You" : "Add Someone You Owe"}
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Track a new {activeTab === "owed_to_me" ? "receivable" : "payable"}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">Name</label>
              <Input
                placeholder="Enter name"
                value={newClient}
                onChange={(e) => setNewClient(e.target.value)}
                className="bg-muted border-border"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">Phone Number (Optional)</label>
              <Input
                placeholder="e.g. +254 7XX XXX XXX"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                className="bg-muted border-border"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">Amount ({profile.currency})</label>
              <Input
                type="number"
                placeholder="0.00"
                value={newAmount}
                onChange={(e) => setNewAmount(e.target.value)}
                className="bg-muted border-border"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">Due Date</label>
              <DatePicker
                value={newDueDate ? new Date(newDueDate + 'T00:00:00') : new Date()}
                onChange={(date) => {
                  if (date) {
                    const year = date.getFullYear()
                    const month = String(date.getMonth() + 1).padStart(2, '0')
                    const day = String(date.getDate()).padStart(2, '0')
                    setNewDueDate(`${year}-${month}-${day}`)
                  } else {
                    setNewDueDate("")
                  }
                }}
                placeholder="Select due date"
              />
            </div>
            <Button onClick={handleAddDue} className="w-full bg-primary text-primary-foreground">
              Add
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-foreground">Edit Entry</DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Update the details for this {activeTab === "owed_to_me" ? "receivable" : "payable"}
            </DialogDescription>
          </DialogHeader>
          {editingDue && (
            <div className="space-y-4 mt-4">
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">Name</label>
                <Input
                  placeholder="Enter name"
                  value={editingDue.client}
                  onChange={(e) => setEditingDue({ ...editingDue, client: e.target.value })}
                  className="bg-muted border-border"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">Phone Number (Optional)</label>
                <Input
                  placeholder="e.g. +254 7XX XXX XXX"
                  value={editingDue.phone || ""}
                  onChange={(e) => setEditingDue({ ...editingDue, phone: e.target.value })}
                  className="bg-muted border-border"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">Amount ({profile.currency})</label>
                <Input
                  type="number"
                  placeholder="0.00"
                  value={editingDue.amount}
                  onChange={(e) => setEditingDue({ ...editingDue, amount: e.target.value })}
                  className="bg-muted border-border"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">Due Date</label>
                <DatePicker
                  value={editingDue.dueDate ? new Date(editingDue.dueDate + 'T00:00:00') : new Date()}
                  onChange={(date) => {
                    if (date) {
                      const year = date.getFullYear()
                      const month = String(date.getMonth() + 1).padStart(2, '0')
                      const day = String(date.getDate()).padStart(2, '0')
                      setEditingDue({ ...editingDue, dueDate: `${year}-${month}-${day}` })
                    }
                  }}
                  placeholder="Select due date"
                />
              </div>
              <Button onClick={handleUpdate} className="w-full bg-primary text-primary-foreground">
                Update Entry
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <GenerateDocConfirmation
        isOpen={showConfirmDoc}
        onClose={() => setShowConfirmDoc(false)}
        onConfirm={() => pendingDocData && buildPDF(pendingDocData)}
        type={pendingDocData?.mode || "invoice"}
      />
    </motion.div>
  )
}
