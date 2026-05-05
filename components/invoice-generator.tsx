"use client"

import { useState, useRef, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  X, Download, FileText, Plus, Trash2, Building2, Upload, Eye
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import jsPDF from "jspdf"

// Dakhli Brand Logo (Base64 PNG - 128x128)
// This is a stylized version of the Dakhli lightning bolt icon
const DAKHLI_LOGO = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAYAAADDPmHLAAAACXBIWXMAAAsTAAALEwEAmpwYAAABX0lEQVR4nO3TsQ0AAAjDMCf/PzO0R8A6pS6SRETS3A6AswEAAIADAIAAOAAAAOAAACAA7gFwNgAAAHAAABAAFwAAAHAAABAAFwAAAHAAABAAFwAAAHAAABAAFwAAAHAAABAAFwAAAHAAABAAFwAAAHAAABAAFwAAAHAAABAAFwAAAHAAABAAFwAAAHAAABAAFwAAAHAAABAAFwAAAHAAABAAFwAAAHAAABAAFwAAAHAAABAAFwAAAHAAABAAFwAAAHAAABAAFwAAAHAAABAAFwAAAHAAABAAFwAAAHAAABAAFwAAAHAAABAAFwAAAHAAABAAFwAAAHAAABAAFwAAAHAAABAAFwAAAHAAABAAFwAAAHAAABAAFwAAAHAAABAAFwAAAHAAABAAFwAAAHAAABAAFwAAAHAAABAAFwAAAHAAABAAFwAAAHAAABAAFwAAAHAAABAAFwAAAHAAABAAFwAAAHAAABAAFwAAAHAAABAAF4N4/RcAFAvWAAAAAElFTkSuQmCC"

// ─── Types ────────────────────────────────────────────────────────────────────

export type InvoiceMode = "invoice" | "receipt"

export interface InvoiceLineItem {
  id: string
  description: string
  quantity: number
  unitPrice: number
}

export interface InvoiceData {
  mode: InvoiceMode
  invoiceNumber: string
  issueDate: string
  dueDate?: string
  /** Freelancer / sender info */
  fromName: string
  fromEmail: string
  fromPhone: string
  fromAddress: string
  /** Client / recipient info */
  toName: string
  toEmail: string
  toPhone: string
  toAddress: string
  /** Line items */
  items: InvoiceLineItem[]
  notes: string
  currency: string
  /** Logo as base64 data URL */
  logo?: string
  /** Partial payment info */
  amountReceived?: number
  balanceDue?: number
}

interface InvoiceGeneratorProps {
  isOpen: boolean
  onClose: () => void
  /** Pre-filled defaults from the calling context */
  defaults?: Partial<InvoiceData>
  /** User profile for auto-fill */
  profile: { name: string; email?: string; phone?: string; currency: string; profession?: string; businessLogo?: string }
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const newItem = (): InvoiceLineItem => ({
  id: Math.random().toString(36).slice(2),
  description: "",
  quantity: 1,
  unitPrice: 0,
})

function calcSubtotal(items: InvoiceLineItem[]) {
  return items.reduce((s, i) => s + i.quantity * i.unitPrice, 0)
}

// ─── PDF Builder ──────────────────────────────────────────────────────────────

export async function buildPDF(data: InvoiceData): Promise<void> {
  const doc = new jsPDF({ unit: "mm", format: "a4" })
  const W = 210
  const H = 297
  const margin = 18
  let y = margin

  // Dakhli Brand Colors (Premium Dark Mode)
  const bgDark   = [6, 78, 59]    as [number, number, number]   // Dark Green (#064E3B)
  const primary  = [34, 197, 94]  as [number, number, number]   // Light Green (#22C55E)
  const textMain = [240, 253, 244] as [number, number, number]   // Very Light Green / Off-white
  const accent   = [20, 83, 45]   as [number, number, number]   // Slightly lighter green for bands

  // ── Fill Background ────────────────────────────────────────────────────────
  doc.setFillColor(...bgDark)
  doc.rect(0, 0, W, H, "F")

  const logoToUse = DAKHLI_LOGO

  // ── Header band ────────────────────────────────────────────────────────────
  doc.setFillColor(...accent)
  doc.rect(0, 0, W, 40, "F")

  // Logo
  if (logoToUse) {
    try {
      doc.addImage(logoToUse, "PNG", margin, 7, 26, 26)
    } catch {}
  }

  const labelX = margin + 32
  doc.setTextColor(...textMain)
  doc.setFont("helvetica", "bold")
  doc.setFontSize(22)
  doc.text("Dakhli Finance", labelX, 18)
  doc.setFontSize(9)
  doc.setFont("helvetica", "normal")
  doc.setTextColor(...primary)
  doc.text(data.fromName || "Freelancer", labelX, 24)
  doc.setTextColor(...textMain)
  doc.text(data.fromEmail || "", labelX, 29)
  doc.text(data.fromPhone || "", labelX, 34)

  // INVOICE / RECEIPT label (top-right)
  doc.setFont("helvetica", "bold")
  doc.setFontSize(24)
  doc.setTextColor(...primary)
  const label = data.mode === "invoice" ? "INVOICE" : "RECEIPT"
  doc.text(label, W - margin, 19, { align: "right" })
  
  doc.setFontSize(9)
  doc.setFont("helvetica", "normal")
  doc.setTextColor(...textMain)
  doc.text(`#${data.invoiceNumber}`, W - margin, 25, { align: "right" })
  doc.text(`Date: ${data.issueDate}`, W - margin, 30, { align: "right" })
  if (data.mode === "invoice" && data.dueDate) {
    doc.text(`Due: ${data.dueDate}`, W - margin, 35, { align: "right" })
  }

  y = 55

  // ── Bill To ────────────────────────────────────────────────────────────────
  doc.setFillColor(...accent)
  doc.roundedRect(margin, y, W - margin * 2, 30, 3, 3, "F")
  
  doc.setTextColor(...primary)
  doc.setFont("helvetica", "bold")
  doc.setFontSize(8)
  doc.text("BILL TO", margin + 7, y + 8)
  
  doc.setFont("helvetica", "bold")
  doc.setFontSize(12)
  doc.setTextColor(...textMain)
  doc.text(data.toName || "Client Name", margin + 7, y + 16)
  
  doc.setFont("helvetica", "normal")
  doc.setFontSize(9)
  doc.setTextColor(...textMain)
  const toDetails = [data.toPhone, data.toEmail, data.toAddress].filter(Boolean).join("  •  ")
  doc.text(toDetails, margin + 7, y + 23)

  y += 42

  // ── Items table header ─────────────────────────────────────────────────────
  const colDesc  = margin
  const colQty   = W - margin - 80
  const colPrice = W - margin - 45
  const colTotal = W - margin - 8

  doc.setFillColor(...primary)
  doc.rect(margin, y, W - margin * 2, 9, "F")
  
  doc.setTextColor(...bgDark)
  doc.setFont("helvetica", "bold")
  doc.setFontSize(8)
  doc.text("DESCRIPTION", colDesc + 3, y + 6)
  doc.text("QTY", colQty, y + 6, { align: "right" })
  doc.text("UNIT PRICE", colPrice, y + 6, { align: "right" })
  doc.text("TOTAL", colTotal, y + 6, { align: "right" })

  y += 9

  // ── Rows ──────────────────────────────────────────────────────────────────
  data.items.forEach((item, idx) => {
    const rowH = 10
    if (idx % 2 === 1) {
      doc.setFillColor(...accent)
      doc.rect(margin, y, W - margin * 2, rowH, "F")
    }
    
    doc.setFont("helvetica", "normal")
    doc.setFontSize(9)
    doc.setTextColor(...textMain)
    doc.text(item.description || "—", colDesc + 3, y + 6.5)
    
    doc.text(String(item.quantity), colQty, y + 6.5, { align: "right" })
    doc.text(`${data.currency} ${item.unitPrice.toLocaleString()}`, colPrice, y + 6.5, { align: "right" })
    
    doc.setFont("helvetica", "bold")
    doc.setTextColor(...primary)
    doc.text(`${data.currency} ${(item.quantity * item.unitPrice).toLocaleString()}`, colTotal, y + 6.5, { align: "right" })
    y += rowH
  })

  // Divider Line
  doc.setDrawColor(...primary)
  doc.setLineWidth(0.3)
  doc.line(margin, y + 2, W - margin, y + 2)
  y += 10

  // ── Totals ────────────────────────────────────────────────────────────────
  const subtotal = calcSubtotal(data.items)

  const drawTotal = (label: string, value: string, isMain = false) => {
    doc.setFont("helvetica", isMain ? "bold" : "normal")
    doc.setFontSize(isMain ? 12 : 10)
    doc.setTextColor(...(isMain ? primary : textMain))
    
    doc.text(label, W - margin - 55, y)
    doc.text(value, W - margin, y, { align: "right" })
    y += isMain ? 10 : 7
  }

  drawTotal("Subtotal", `${data.currency} ${subtotal.toLocaleString()}`)
  
  if (data.amountReceived !== undefined && data.mode === "invoice") {
    drawTotal("Amount Received", `${data.currency} ${data.amountReceived.toLocaleString()}`)
    drawTotal("BALANCE DUE", `${data.currency} ${(data.balanceDue ?? (subtotal - data.amountReceived)).toLocaleString()}`, true)
  } else {
    drawTotal("TOTAL AMOUNT", `${data.currency} ${subtotal.toLocaleString()}`, true)
  }

  y += 6

  // ── Notes ──────────────────────────────────────────────────────────────────
  if (data.notes) {
    doc.setFillColor(...accent)
    doc.roundedRect(margin, y, W - margin * 2, 22, 3, 3, "F")
    
    doc.setTextColor(...primary)
    doc.setFont("helvetica", "bold")
    doc.setFontSize(8)
    doc.text("NOTES", margin + 7, y + 7)
    
    doc.setFont("helvetica", "normal")
    doc.setFontSize(9)
    doc.setTextColor(...textMain)
    const wrapped = doc.splitTextToSize(data.notes, W - margin * 2 - 14)
    doc.text(wrapped, margin + 7, y + 13)
  }

  // ── Footer ────────────────────────────────────────────────────────────────
  doc.setFillColor(...accent)
  doc.rect(0, H - 12, W, 12, "F")
  
  doc.setFont("helvetica", "bold")
  doc.setFontSize(8)
  doc.setTextColor(...primary)
  doc.text("Generated by Dakhli Finance", W / 2, H - 5.5, { align: "center" })
  doc.setFontSize(7)
  doc.setTextColor(...textMain)
  doc.text("dakhli.cloud", W / 2, H - 2, { align: "center" })

  const filename = `${data.mode}-${data.invoiceNumber}-${data.toName.replace(/\s+/g, "-")}.pdf`
  doc.save(filename)
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function InvoiceGenerator({ isOpen, onClose, defaults, profile }: InvoiceGeneratorProps) {
  const today = new Date().toISOString().split("T")[0]
  const due14 = new Date(Date.now() + 14 * 86400000).toISOString().split("T")[0]

  const [mode, setMode]       = useState<InvoiceMode>(defaults?.mode ?? "invoice")
  const [step, setStep]       = useState<"form" | "preview">("form")
  const [exporting, setExporting] = useState(false)
  const logo                  = DAKHLI_LOGO
  const logoRef               = useRef<HTMLInputElement>(null)

  const [form, setForm] = useState<Omit<InvoiceData, "mode" | "logo">>({
    invoiceNumber : `INV-${Date.now().toString().slice(-6)}`,
    issueDate     : today,
    dueDate       : due14,
    fromName      : profile.name,
    fromEmail     : profile.email  ?? "",
    fromPhone     : profile.phone  ?? "",
    fromAddress   : "",
    toName        : defaults?.toName  ?? "",
    toEmail       : defaults?.toEmail ?? "",
    toPhone       : defaults?.toPhone ?? "",
    toAddress     : "",
    items         : defaults?.items ?? [{ ...newItem(), description: defaults?.toName ? `Service for ${defaults.toName}` : "", unitPrice: defaults?.items?.[0]?.unitPrice ?? 0 }],
    notes         : defaults?.notes ?? "Thank you for your business!",
    currency      : profile.currency,
  })

  const set = useCallback(<K extends keyof typeof form>(k: K, v: (typeof form)[K]) => {
    setForm(f => ({ ...f, [k]: v }))
  }, [])

  const setItem = (id: string, field: keyof InvoiceLineItem, value: string | number) => {
    setForm(f => ({
      ...f,
      items: f.items.map(i => i.id === id ? { ...i, [field]: field === "description" ? value : Number(value) } : i),
    }))
  }

  const addItem  = () => setForm(f => ({ ...f, items: [...f.items, newItem()] }))
  const dropItem = (id: string) => setForm(f => ({ ...f, items: f.items.filter(i => i.id !== id) }))

  const handleLogo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onloadend = () => setLogo(reader.result as string)
    reader.readAsDataURL(file)
  }

  const handleExport = async () => {
    setExporting(true)
    try {
      await buildPDF({ ...form, mode, logo: DAKHLI_LOGO })
    } finally {
      setExporting(false)
    }
  }

  const subtotal = calcSubtotal(form.items)

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-3 sm:p-4"
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-card border border-border rounded-2xl w-full max-w-2xl max-h-[92vh] flex flex-col shadow-2xl"
        >
          {/* ── Header ──────────────────────────────────────────────────── */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-border shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-primary/20 flex items-center justify-center">
                <FileText className="w-4 h-4 text-primary" />
              </div>
              <div>
                <h2 className="font-bold text-foreground text-sm sm:text-base">
                  {mode === "invoice" ? "Generate Invoice" : "Generate Receipt"}
                </h2>
                <p className="text-[10px] text-muted-foreground">Branded PDF document</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 rounded-xl hover:bg-muted">
              <X className="w-5 h-5 text-muted-foreground" />
            </button>
          </div>

          {/* ── Mode toggle ─────────────────────────────────────────────── */}
          <div className="px-5 pt-4 shrink-0">
            <div className="flex bg-muted rounded-xl p-1">
              {(["invoice", "receipt"] as const).map(m => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={cn(
                    "flex-1 py-2 rounded-lg text-xs font-bold transition-all capitalize",
                    mode === m ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {/* ── Body ────────────────────────────────────────────────────── */}
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">

            {/* Logo display */}
            <div className="flex items-center gap-4 p-4 bg-muted/50 rounded-2xl border border-border">
              <div className="w-16 h-16 rounded-xl bg-black flex items-center justify-center overflow-hidden shrink-0">
                <img src={DAKHLI_LOGO} alt="Dakhli Logo" className="w-full h-full object-contain p-2" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">Dakhli Branded</p>
                <p className="text-xs text-muted-foreground">This document uses official Dakhli branding.</p>
              </div>
            </div>

            {/* Document info */}
            <Section title="Document Info">
              <div className="grid grid-cols-2 gap-3">
                <Field label="Invoice #">
                  <Input value={form.invoiceNumber} onChange={e => set("invoiceNumber", e.target.value)} className="bg-muted border-border" />
                </Field>
                <Field label="Issue Date">
                  <Input type="date" value={form.issueDate} onChange={e => set("issueDate", e.target.value)} className="bg-muted border-border" />
                </Field>
                {mode === "invoice" && (
                  <Field label="Due Date" className="col-span-2">
                    <Input type="date" value={form.dueDate ?? ""} onChange={e => set("dueDate", e.target.value)} className="bg-muted border-border" />
                  </Field>
                )}
              </div>
            </Section>

            {/* From */}
            <Section title="From (Your Business)">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Field label="Business Name">
                  <Input value={form.fromName} onChange={e => set("fromName", e.target.value)} className="bg-muted border-border" />
                </Field>
                <Field label="Email">
                  <Input value={form.fromEmail} onChange={e => set("fromEmail", e.target.value)} className="bg-muted border-border" />
                </Field>
                <Field label="Phone">
                  <Input value={form.fromPhone} onChange={e => set("fromPhone", e.target.value)} className="bg-muted border-border" />
                </Field>
                <Field label="Address (optional)">
                  <Input value={form.fromAddress} onChange={e => set("fromAddress", e.target.value)} className="bg-muted border-border" />
                </Field>
              </div>
            </Section>

            {/* To */}
            <Section title="Bill To (Client)">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Field label="Client Name">
                  <Input value={form.toName} onChange={e => set("toName", e.target.value)} className="bg-muted border-border" />
                </Field>
                <Field label="Email (optional)">
                  <Input value={form.toEmail} onChange={e => set("toEmail", e.target.value)} className="bg-muted border-border" />
                </Field>
                <Field label="Phone (optional)">
                  <Input value={form.toPhone} onChange={e => set("toPhone", e.target.value)} className="bg-muted border-border" />
                </Field>
                <Field label="Address (optional)">
                  <Input value={form.toAddress} onChange={e => set("toAddress", e.target.value)} className="bg-muted border-border" />
                </Field>
              </div>
            </Section>

            {/* Line items */}
            <Section title="Line Items">
              <div className="space-y-2">
                {/* Table header */}
                <div className="grid grid-cols-12 gap-2 px-1">
                  <span className="col-span-5 text-[10px] font-bold text-muted-foreground uppercase">Description</span>
                  <span className="col-span-2 text-[10px] font-bold text-muted-foreground uppercase text-center">Qty</span>
                  <span className="col-span-3 text-[10px] font-bold text-muted-foreground uppercase text-right">Unit Price</span>
                  <span className="col-span-2 text-[10px] font-bold text-muted-foreground uppercase text-right">Total</span>
                </div>
                {form.items.map(item => (
                  <div key={item.id} className="grid grid-cols-12 gap-2 items-center bg-muted/40 rounded-xl p-2">
                    <Input
                      value={item.description}
                      onChange={e => setItem(item.id, "description", e.target.value)}
                      placeholder="Service / Item"
                      className="col-span-5 bg-card border-border h-8 text-xs"
                    />
                    <Input
                      type="number"
                      value={item.quantity}
                      onChange={e => setItem(item.id, "quantity", e.target.value)}
                      min={1}
                      className="col-span-2 bg-card border-border h-8 text-xs text-center"
                    />
                    <Input
                      type="number"
                      value={item.unitPrice}
                      onChange={e => setItem(item.id, "unitPrice", e.target.value)}
                      min={0}
                      className="col-span-3 bg-card border-border h-8 text-xs text-right"
                    />
                    <div className="col-span-2 flex items-center justify-end gap-1">
                      <span className="text-xs font-semibold text-foreground">
                        {(item.quantity * item.unitPrice).toLocaleString()}
                      </span>
                      {form.items.length > 1 && (
                        <button onClick={() => dropItem(item.id)} className="p-0.5 text-red-500 hover:text-red-400">
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                <button
                  onClick={addItem}
                  className="flex items-center gap-2 text-xs text-primary font-medium hover:underline mt-1"
                >
                  <Plus className="w-3 h-3" /> Add line item
                </button>
              </div>

              {/* Subtotal */}
              <div className="mt-4 flex justify-end">
                <div className="bg-primary/10 rounded-xl px-5 py-3 text-right">
                  <p className="text-xs text-muted-foreground mb-0.5">Total</p>
                  <p className="text-xl font-black text-primary">
                    {profile.currency} {subtotal.toLocaleString()}
                  </p>
                </div>
              </div>
            </Section>

            {/* Notes */}
            <Section title="Notes (optional)">
              <textarea
                value={form.notes}
                onChange={e => set("notes", e.target.value)}
                rows={3}
                placeholder="Payment terms, thank you note, bank details…"
                className="w-full bg-muted border border-border rounded-xl p-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/20 resize-none"
              />
            </Section>
          </div>

          {/* ── Footer ──────────────────────────────────────────────────── */}
          <div className="px-5 py-4 border-t border-border flex gap-3 shrink-0">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button
              onClick={handleExport}
              disabled={exporting}
              className="flex-1 bg-primary text-primary-foreground flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              {exporting ? "Generating…" : `Download ${mode === "invoice" ? "Invoice" : "Receipt"} PDF`}
            </Button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

// ─── Small helpers ─────────────────────────────────────────────────────────────

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-3">
      <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{title}</h3>
      {children}
    </div>
  )
}

function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("space-y-1", className)}>
      <label className="text-xs font-medium text-muted-foreground">{label}</label>
      {children}
    </div>
  )
}
