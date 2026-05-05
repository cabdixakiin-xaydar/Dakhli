"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Check, Zap, ShieldCheck } from "lucide-react"
import { useAppState } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"

export function PricingPlans() {
  const { profile } = useAppState()
  const router = useRouter()

  const features = [
    "AI personal finance coach (Unlimited insights)",
    "Real-time 60-20-20 budget tracking",
    "Functional PDF report exports",
    "Mobile Money payments (Zaad, EVC, eDahab, Golis)",
    "Smart reminders & due date tracking",
    "No hidden fees • Cancel anytime"
  ]

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto py-12 px-4">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-black text-foreground mb-4">
          One Simple Price.<br />
          <span className="text-primary">Everything Unlocked.</span>
        </h1>
        <p className="text-muted-foreground text-lg">No confusion. No hidden plans. Just better finances.</p>
      </div>

      <div className="max-w-md mx-auto relative">
        <div className="absolute -inset-1 bg-gradient-to-r from-primary/50 to-primary/20 rounded-[2.5rem] blur opacity-25" />
        <div className="relative bg-card border-2 border-primary rounded-[2.5rem] p-8 md:p-10 shadow-2xl">
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="w-5 h-5 text-primary" />
              <span className="text-xs font-bold text-primary uppercase tracking-widest">Dakhli Pro</span>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-6xl font-black text-foreground">$2.50</span>
              <span className="text-muted-foreground font-medium text-lg">/mo</span>
            </div>
            <p className="text-sm text-muted-foreground mt-2 font-medium">Billed monthly. Cancel anytime.</p>
          </div>

          <ul className="space-y-4 mb-10">
            {features.map((feature, i) => (
              <li key={i} className="flex items-start gap-3">
                <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <span className="text-foreground font-medium">{feature}</span>
              </li>
            ))}
          </ul>

          {profile.subscriptionStatus === 'active' || profile.subscriptionStatus === 'paid' ? (
            <div className="w-full h-20 rounded-3xl bg-primary/10 border-2 border-primary/20 flex flex-col items-center justify-center gap-1">
              <span className="text-primary font-black text-xl uppercase tracking-widest">Active Plan</span>
              <span className="text-primary/70 text-xs font-bold uppercase tracking-tighter flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                Dakhli Pro
              </span>
            </div>
          ) : (
            <Button
              onClick={() => router.push('/upgrade')}
              size="lg"
              className="w-full text-xl h-20 rounded-3xl font-black shadow-xl shadow-primary/30"
            >
              Subscribe Now
            </Button>
          )}

          <div className="mt-6 text-center space-y-3">
            <p className="text-xs text-muted-foreground flex items-center justify-center gap-2">
              <ShieldCheck className="w-4 h-4" />
              7-day free trial included
            </p>
          </div>
        </div>
      </div>

      <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 opacity-50 grayscale hover:grayscale-0 transition-all">
        {["EVC Plus", "Zaad", "eDahab", "Golis"].map(m => (
          <div key={m} className="bg-muted px-4 py-3 rounded-xl flex items-center justify-center font-bold text-xs uppercase tracking-tighter">
            {m}
          </div>
        ))}
      </div>
    </motion.div>
  )
}

