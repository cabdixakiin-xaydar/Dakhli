"use client"

import { motion } from "framer-motion"
import { Clock, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { getTrialTimeRemaining } from "@/lib/trial/checker"
import { useAppState } from "@/lib/store"
import { useState, useEffect } from "react"

export function TrialBanner() {
    const { profile } = useAppState()
    const [dismissed, setDismissed] = useState(false)
    const [timeRemaining, setTimeRemaining] = useState(getTrialTimeRemaining(profile))
    const [hasMounted, setHasMounted] = useState(false)

    useEffect(() => {
        setHasMounted(true)
    }, [])

    const nextBilling = profile.nextBillingDate ? new Date(profile.nextBillingDate) : null
    const daysUntilRenewal = nextBilling ? Math.ceil((nextBilling.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)) : null

    const isWarningZone = daysUntilRenewal !== null && daysUntilRenewal <= 5 && daysUntilRenewal > 0
    const isPaid = profile.subscriptionStatus === 'paid' || profile.subscriptionStatus === 'active'

    // Update countdown every minute
    useEffect(() => {
        if (!isPaid && !timeRemaining.isExpired) {
            const interval = setInterval(() => {
                setTimeRemaining(getTrialTimeRemaining(profile))
            }, 60000) // Update every minute

            return () => clearInterval(interval)
        }
    }, [isPaid, profile, timeRemaining.isExpired])

    if (!hasMounted || dismissed || (isPaid && !isWarningZone) || (!isPaid && timeRemaining.isExpired)) {
        return null
    }

    const formatTimeRemaining = () => {
        if (timeRemaining.days > 0) {
            return `${timeRemaining.days} day${timeRemaining.days !== 1 ? 's' : ''}, ${timeRemaining.hours} hour${timeRemaining.hours !== 1 ? 's' : ''} remaining`
        } else if (timeRemaining.hours > 0) {
            return `${timeRemaining.hours} hour${timeRemaining.hours !== 1 ? 's' : ''}, ${timeRemaining.minutes} minute${timeRemaining.minutes !== 1 ? 's' : ''} remaining`
        } else {
            return `${timeRemaining.minutes} minute${timeRemaining.minutes !== 1 ? 's' : ''} remaining`
        }
    }

    const message = isPaid
        ? `Your subscription renews in ${daysUntilRenewal} days. Keep your access uninterrupted.`
        : formatTimeRemaining()

    const buttonLabel = isPaid ? "Manage Billing" : "Activate Subscription for $2.50 / mo"

    return (
        <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-r from-primary/20 to-primary/10 border-b border-primary/30 px-4 py-3"
        >
            <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <Clock className="w-5 h-5 text-primary flex-shrink-0" />
                    <p className="text-sm md:text-base text-foreground">
                        <span className="font-semibold">{message}</span>
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <Button
                        size="sm"
                        className="rounded-xl font-bold"
                        onClick={() => {
                            window.location.href = isPaid ? "/settings" : "/upgrade"
                        }}
                    >
                        {buttonLabel}
                    </Button>
                    <button
                        onClick={() => setDismissed(true)}
                        className="p-1 hover:bg-muted rounded-lg transition-colors"
                    >
                        <X className="w-4 h-4 text-muted-foreground" />
                    </button>
                </div>
            </div>
        </motion.div>
    )
}
