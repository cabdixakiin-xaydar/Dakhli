"use client"

import { motion, AnimatePresence } from "framer-motion"
import { FileText, X, Check, Download } from "lucide-react"
import { Button } from "@/components/ui/button"

interface GenerateDocConfirmationProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  type: "invoice" | "receipt"
  title?: string
  description?: string
}

export function GenerateDocConfirmation({
  isOpen,
  onClose,
  onConfirm,
  type,
  title,
  description
}: GenerateDocConfirmationProps) {
  if (!isOpen) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="bg-card border border-border rounded-3xl w-full max-w-md overflow-hidden shadow-2xl"
        >
          {/* Header Icon */}
          <div className="bg-primary/10 py-8 flex flex-col items-center justify-center gap-4 border-b border-border">
            <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center relative">
              <FileText className="w-10 h-10 text-primary" />
              <motion.div 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2 }}
                className="absolute -top-1 -right-1 w-8 h-8 rounded-full bg-primary flex items-center justify-center shadow-lg"
              >
                <Check className="w-5 h-5 text-primary-foreground" />
              </motion.div>
            </div>
            <div className="text-center px-6">
              <h2 className="text-xl font-black text-foreground uppercase tracking-tight">
                {title || `Generate ${type === 'invoice' ? 'Invoice' : 'Receipt'}?`}
              </h2>
              <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                {description || `Action successful! Would you like to generate a professional branded ${type} for this transaction?`}
              </p>
            </div>
          </div>

          {/* Content / Info */}
          <div className="p-6 space-y-4">
            <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-2xl border border-border">
              <div className="w-10 h-10 rounded-xl bg-black flex items-center justify-center shrink-0">
                <img src="/logo-icon.png" alt="Dakhli" className="w-6 h-6 object-contain" onError={(e) => {
                  // Fallback for logo
                  (e.target as any).src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%2322c55e'%3E%3Cpath d='M13 2L3 14h9l-1 8 10-12h-9l1-8z'/%3E%3C/svg%3E"
                }} />
              </div>
              <div className="text-left">
                <p className="text-xs font-bold text-foreground">Dakhli Branded PDF</p>
                <p className="text-[10px] text-muted-foreground">Premium dark mode layout with your details.</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <Button 
                variant="outline" 
                onClick={onClose}
                className="h-12 rounded-2xl border-border text-foreground font-bold hover:bg-muted"
              >
                Cancel
              </Button>
              <Button 
                onClick={() => {
                  onConfirm()
                  onClose()
                }}
                className="h-12 rounded-2xl bg-primary text-primary-foreground font-bold shadow-lg shadow-primary/20 flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                Generate
              </Button>
            </div>
          </div>

          <button 
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full hover:bg-muted text-muted-foreground transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
