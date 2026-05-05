"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  ArrowLeft,
  Share2,
  ChevronLeft,
  ChevronRight,
  Download,
  Search,
  PiggyBank,
  Clock,
  Building,
  Wallet,
} from "lucide-react"
import { useAppState } from "@/lib/store"
import { cn } from "@/lib/utils"
import { Switch } from "@/components/ui/switch"
import { useToast } from "@/hooks/use-toast"
import { generatePDF } from "@/lib/utils/pdf"

interface ExportReportProps {
  onBack: () => void
}

const months = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
]

export function ExportReport({ onBack }: ExportReportProps) {
  const { transactions, totalIncome, totalExpenses, profile } = useAppState()
  const { toast } = useToast()
  const now = new Date()
  const [currentMonth, setCurrentMonth] = useState(now.getMonth())
  const [currentYear, setCurrentYear] = useState(now.getFullYear())
  const [selectedDays, setSelectedDays] = useState<number[]>([now.getDate()])
  const [includeSavingsGoals, setIncludeSavingsGoals] = useState(true)
  const [includeOutstandingDues, setIncludeOutstandingDues] = useState(true)
  const [includeTaxEstimates, setIncludeTaxEstimates] = useState(false)
  const [showPreview, setShowPreview] = useState(false)
  const [activeRange, setActiveRange] = useState<string | null>(null)

  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate()
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay()

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11)
      setCurrentYear(currentYear - 1)
    } else {
      setCurrentMonth(currentMonth - 1)
    }
    setSelectedDays([])
  }

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0)
      setCurrentYear(currentYear + 1)
    } else {
      setCurrentMonth(currentMonth + 1)
    }
    setSelectedDays([])
  }

  const toggleDay = (day: number) => {
    if (selectedDays.includes(day)) {
      setSelectedDays(selectedDays.filter((d) => d !== day))
    } else {
      setSelectedDays([...selectedDays, day].sort((a, b) => a - b))
    }
  }

  const selectRange = (range: string) => {
    const today = new Date()
    const currentDay = today.getDate()
    const days: number[] = []

    switch (range) {
      case "Today":
        days.push(currentDay)
        break
      case "7 Days":
        for (let i = 0; i < 7; i++) {
          const d = new Date()
          d.setDate(today.getDate() - i)
          if (d.getMonth() === currentMonth && d.getFullYear() === currentYear) {
            days.push(d.getDate())
          }
        }
        break
      case "28 Days":
        for (let i = 0; i < 28; i++) {
          const d = new Date()
          d.setDate(today.getDate() - i)
          if (d.getMonth() === currentMonth && d.getFullYear() === currentYear) {
            days.push(d.getDate())
          }
        }
        break
      default:
        // For months/years, just select all days in current view for now
        for (let i = 1; i <= daysInMonth; i++) days.push(i)
    }
    setSelectedDays(days.sort((a, b) => a - b))
    setActiveRange(range)
    toast({
      title: "Range Selected",
      description: `Selected ${range} in view.`,
    })
  }

  const filteredTransactions = transactions.filter(tx => {
    const txDate = new Date(tx.date)
    return txDate.getMonth() === currentMonth &&
      txDate.getFullYear() === currentYear &&
      (selectedDays.length === 0 || selectedDays.includes(txDate.getDate()))
  })

  const reportIncome = filteredTransactions
    .filter(t => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0)
  const reportExpenses = filteredTransactions
    .filter(t => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0)

  const handleDownloadCSV = () => {
    if (filteredTransactions.length === 0) {
      toast({
        title: "No Data",
        description: "No transactions found for the selected range.",
        variant: "destructive",
      })
      return
    }

    const csvRows = [
      ["Date", "Type", "Category", "Amount", "Currency", "Recipient/Client", "Status"],
      ...filteredTransactions.map(tx => [
        tx.date,
        tx.type,
        tx.category,
        tx.amount,
        profile.currency,
        tx.client || "N/A",
        tx.status || "completed"
      ])
    ]

    const csvContent = csvRows.map(e => e.join(",")).join("\n")
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", `Dakhli_Report_${currentYear}_${months[currentMonth]}_${selectedDays.length > 0 ? 'custom' : 'full'}.csv`)
    link.style.visibility = "hidden"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    toast({
      title: "Export Success",
      description: "CSV report downloaded.",
    })
  }

  const handleDownloadPDF = async () => {
    toast({
      title: "Generating PDF",
      description: "Your professional financial report is being prepared.",
    })

    try {
      const fileName = `Dakhli_Report_${months[currentMonth]}_${currentYear}`
      await generatePDF("report-preview-container", fileName)

      toast({
        title: "Download Ready",
        description: "Your PDF report has been downloaded successfully.",
      })
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "There was an error generating your PDF. Please try again.",
        variant: "destructive",
      })
    }
  }

  const handleShare = () => {
    navigator.clipboard.writeText(`https://dakhli.cloud/report/${profile.userId}/${currentYear}-${currentMonth + 1}`)
    toast({
      title: "Link Copied",
      description: "Report link copied to clipboard.",
    })
  }

  // Generate calendar days
  const calendarDays = []
  for (let i = 0; i < firstDayOfMonth; i++) {
    calendarDays.push(null)
  }
  for (let i = 1; i <= daysInMonth; i++) {
    calendarDays.push(i)
  }

  // Aggregated data for preview
  const incomeByCategory = filteredTransactions
    .filter(t => t.type === "income")
    .reduce((acc, t) => {
      const cat = t.category || "General"
      acc[cat] = (acc[cat] || 0) + t.amount
      return acc
    }, {} as Record<string, number>)

  const expensesByCategory = filteredTransactions
    .filter(t => t.type === "expense")
    .reduce((acc, t) => {
      const cat = t.category || "General"
      acc[cat] = (acc[cat] || 0) + t.amount
      return acc
    }, {} as Record<string, number>)

  const incomeBreakdown = Object.entries(incomeByCategory).map(([label, amount]) => ({ label, amount }))
  const expenseCategories = Object.entries(expensesByCategory).map(([label, amount]) => ({ label, amount }))

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={onBack}
          className="p-2 rounded-lg hover:bg-muted"
        >
          <ArrowLeft className="w-5 h-5 text-muted-foreground" />
        </motion.button>
        <h1 className="text-lg font-semibold text-foreground">Export Report</h1>
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={handleShare}
          className="p-2 rounded-lg hover:bg-muted"
        >
          <Share2 className="w-5 h-5 text-muted-foreground" />
        </motion.button>
      </div>

      <div className="p-4 max-w-2xl mx-auto">
        {/* Quick Range Selection */}
        <div className="flex flex-wrap gap-2 mb-6">
          {["Today", "7 Days", "28 Days", "3 Months", "6 Months", "1 Year"].map((range) => (
            <button
              key={range}
              onClick={() => selectRange(range)}
              className={cn(
                "px-4 py-2 rounded-xl text-xs font-bold transition-all border border-transparent hover:border-primary/30",
                activeRange === range
                  ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
                  : "bg-muted hover:bg-primary/20 hover:text-primary"
              )}
            >
              {range}
            </button>
          ))}
        </div>

        {/* Date Range Header */}
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm text-muted-foreground font-bold uppercase tracking-wider">Historical Selector</span>
          <span className="text-sm text-primary font-bold">
            {months[currentMonth]} {currentYear}
          </span>
        </div>

        {/* Calendar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card border border-border rounded-2xl p-4 mb-6"
        >
          {/* Month Navigation */}
          <div className="flex items-center justify-between mb-4">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={handlePrevMonth}
              className="p-2 rounded-lg bg-muted hover:bg-muted/80"
            >
              <ChevronLeft className="w-4 h-4 text-foreground" />
            </motion.button>
            <span className="font-semibold text-foreground">
              {months[currentMonth]} {currentYear}
            </span>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={handleNextMonth}
              className="p-2 rounded-lg bg-muted hover:bg-muted/80"
            >
              <ChevronRight className="w-4 h-4 text-foreground" />
            </motion.button>
          </div>

          {/* Day Headers */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {["S", "M", "T", "W", "T", "F", "S"].map((day, i) => (
              <div key={i} className="text-center text-xs text-muted-foreground py-2">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((day, i) => (
              <motion.button
                key={i}
                whileHover={day ? { scale: 1.1 } : {}}
                whileTap={day ? { scale: 0.95 } : {}}
                onClick={() => day && toggleDay(day)}
                disabled={!day}
                className={cn(
                  "aspect-square rounded-full flex items-center justify-center text-sm transition-all",
                  !day && "invisible",
                  day && selectedDays.includes(day)
                    ? "bg-primary text-primary-foreground"
                    : day
                      ? "text-foreground hover:bg-muted"
                      : "",
                )}
              >
                {day}
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Preview Section */}
        <div className="mb-4">
          <span className="text-sm text-muted-foreground uppercase tracking-wide">Preview</span>
        </div>

        <motion.div
          id="report-preview-container"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-card border border-border rounded-2xl p-6 mb-4"
        >
          {/* Report Header */}
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Wallet className="w-4 h-4 text-primary-foreground" />
              </div>
              <div>
                <h3 className="font-bold text-foreground">DAKHLI</h3>
                <p className="text-xs text-muted-foreground">FINANCIAL REPORT</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Statement Period</p>
              <p className="text-sm font-medium text-foreground">Oct 01 - Oct 31, 2023</p>
            </div>
          </div>

          {/* Income/Expenses Summary */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-muted/50 rounded-xl p-4">
              <p className="text-xs text-muted-foreground mb-1">Total Income</p>
              <p className="text-lg font-bold text-foreground">{profile.currency} {reportIncome.toLocaleString()}</p>
            </div>
            <div className="bg-muted/50 rounded-xl p-4">
              <p className="text-xs text-muted-foreground mb-1">Total Expenses</p>
              <p className="text-lg font-bold text-foreground">{profile.currency} {reportExpenses.toLocaleString()}</p>
            </div>
          </div>

          {/* Income Breakdown */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-medium text-foreground">Income Breakdown</h4>
              <span className="text-xs text-primary">SUMMARY</span>
            </div>
            <div className="space-y-2">
              {incomeBreakdown.length > 0 ? incomeBreakdown.map((item, i) => (
                <div key={i} className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{item.label}</span>
                  <span className="text-sm font-medium text-foreground">
                    {profile.currency} {item.amount.toLocaleString()}
                  </span>
                </div>
              )) : <p className="text-xs text-muted-foreground">No income found in range</p>}
            </div>
          </div>

          {/* Top Expense Categories */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-medium text-foreground">Top Expense Categories</h4>
              <span className="text-xs text-primary">SUMMARY</span>
            </div>
            <div className="space-y-2">
              {expenseCategories.length > 0 ? expenseCategories.map((item, i) => (
                <div key={i} className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{item.label}</span>
                  <span className="text-sm font-medium text-foreground">
                    {profile.currency} {item.amount.toLocaleString()}
                  </span>
                </div>
              )) : <p className="text-xs text-muted-foreground">No expenses found in range</p>}
            </div>
          </div>
        </motion.div>

        {/* Download Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleDownloadPDF}
            className="py-4 bg-primary text-primary-foreground rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all"
          >
            <Download className="w-5 h-5" />
            Download PDF
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleDownloadCSV}
            className="py-4 bg-card border border-border text-foreground rounded-2xl font-medium flex items-center justify-center gap-2 hover:bg-muted transition-colors"
          >
            <Download className="w-5 h-5" />
            Export CSV
          </motion.button>
        </div>

        {/* Zoom Button */}
        <div className="flex items-center justify-between mb-6 no-pdf">
          <span className="text-xs text-muted-foreground font-bold uppercase tracking-widest">Dakhli Pro Report</span>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowPreview(true)}
            className="flex items-center gap-1 text-sm text-primary font-bold"
          >
            <Search className="w-4 h-4" />
            Zoom
          </motion.button>
        </div>

        {/* Include in Report */}
        <div className="mb-6">
          <span className="text-sm text-muted-foreground uppercase tracking-wide">Include in Report</span>
        </div>

        <div className="space-y-3">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center justify-between bg-card border border-border rounded-xl p-4"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center">
                <PiggyBank className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-medium text-foreground">Savings Goals</p>
                <p className="text-xs text-muted-foreground">Track progress against targets</p>
              </div>
            </div>
            <Switch checked={includeSavingsGoals} onCheckedChange={setIncludeSavingsGoals} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="flex items-center justify-between bg-card border border-border rounded-xl p-4"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center">
                <Clock className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-medium text-foreground">Outstanding Dues</p>
                <p className="text-xs text-muted-foreground">Include unpaid invoices</p>
              </div>
            </div>
            <Switch checked={includeOutstandingDues} onCheckedChange={setIncludeOutstandingDues} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="flex items-center justify-between bg-card border border-border rounded-xl p-4"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center">
                <Building className="w-5 h-5 text-muted-foreground" />
              </div>
              <div>
                <p className="font-medium text-foreground">Tax Estimates</p>
                <p className="text-xs text-muted-foreground">KRA estimated deductions</p>
              </div>
            </div>
            <Switch checked={includeTaxEstimates} onCheckedChange={setIncludeTaxEstimates} />
          </motion.div>
        </div>
      </div>

      {/* Full Preview Modal */}
      <AnimatePresence>
        {showPreview && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-background/95 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowPreview(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-card border border-border rounded-2xl p-6 max-w-lg w-full max-h-[80vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-foreground">Report Preview</h3>
                <button onClick={() => setShowPreview(false)} className="text-muted-foreground hover:text-foreground">
                  ×
                </button>
              </div>
              {/* Full report preview would go here */}
              <p className="text-muted-foreground text-center py-8">Full report preview coming soon...</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
