"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Target, Edit2, Check, X } from "lucide-react"
import { useAppState } from "@/lib/store"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

export function TargetIncomeCard() {
    const { profile, transactions, updateProfile } = useAppState()
    const [isEditing, setIsEditing] = useState(false)
    const [targetValue, setTargetValue] = useState(profile.targetIncome?.toString() || "")
    const [hasMounted, setHasMounted] = useState(false)

    useEffect(() => {
        setHasMounted(true)
    }, [])

    // Sync targetValue with profile data when it loads/changes
    useEffect(() => {
        if (profile.targetIncome !== undefined) {
            setTargetValue(profile.targetIncome.toString())
        }
    }, [profile.targetIncome])

    // Calculate income for current month
    const currentMonthIncome = transactions
        .filter((tx) => {
            if (tx.type !== "income") return false
            const txDate = tx.date.includes('T') ? new Date(tx.date) : new Date(tx.date + 'T00:00:00')
            const now = new Date()
            return (
                txDate.getMonth() === now.getMonth() &&
                txDate.getFullYear() === now.getFullYear()
            )
        })
        .reduce((sum, tx) => sum + tx.amount, 0)

    const currentTarget = profile.targetIncome || 0
    const currentIncome = currentMonthIncome
    const progress = currentTarget > 0 ? (currentIncome / currentTarget) * 100 : 0
    const isOverTarget = progress >= 100

    const handleSave = async () => {
        const newTarget = Number.parseFloat(targetValue)
        if (isNaN(newTarget) || newTarget <= 0) {
            toast.error("Please enter a valid target amount")
            return
        }

        try {
            await updateProfile({ targetIncome: newTarget })
            toast.success("Target income updated successfully!")
            setIsEditing(false)
        } catch (error) {
            toast.error("Failed to update target income")
        }
    }

    const handleCancel = () => {
        setTargetValue(profile.targetIncome?.toString() || "")
        setIsEditing(false)
    }

    if (!hasMounted) return <div className="h-40 bg-card rounded-xl sm:rounded-2xl border border-border animate-pulse" />

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-gradient-to-br from-primary/20 to-primary/5 rounded-xl sm:rounded-2xl border border-primary/30 p-4 sm:p-6"
        >
            <div className="flex items-start justify-between mb-3 sm:mb-4 gap-3">
                <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl bg-primary flex items-center justify-center shrink-0">
                        <Target className="w-5 h-5 sm:w-6 sm:h-6 text-primary-foreground" />
                    </div>
                    <div className="min-w-0">
                        <h3 className="text-xs sm:text-sm font-medium text-muted-foreground">Monthly Target</h3>
                        {isEditing ? (
                            <div className="flex items-center gap-1.5 sm:gap-2 mt-1">
                                <span className="text-xs sm:text-sm text-muted-foreground">{profile.currency}</span>
                                <Input
                                    type="number"
                                    value={targetValue}
                                    onChange={(e) => setTargetValue(e.target.value)}
                                    className="h-7 sm:h-8 w-24 sm:w-32 bg-card border-border text-xs sm:text-sm"
                                    autoFocus
                                />
                            </div>
                        ) : (
                            <p className="text-lg sm:text-2xl font-bold text-foreground truncate">
                                {profile.currency} {currentTarget.toLocaleString()}
                            </p>
                        )}
                    </div>
                </div>
                {isEditing ? (
                    <div className="flex gap-1.5 sm:gap-2 shrink-0">
                        <Button size="sm" variant="ghost" onClick={handleCancel} className="h-7 sm:h-8 w-7 sm:w-8 p-0">
                            <X className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        </Button>
                        <Button size="sm" onClick={handleSave} className="h-7 sm:h-8 w-7 sm:w-8 p-0 bg-primary text-primary-foreground">
                            <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        </Button>
                    </div>
                ) : (
                    <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setIsEditing(true)}
                        className="h-7 sm:h-8 w-7 sm:w-8 p-0 hover:bg-primary/20 shrink-0"
                    >
                        <Edit2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </Button>
                )}
            </div>

            <div className="space-y-2 sm:space-y-3">
                <div className="flex items-center justify-between text-xs sm:text-sm gap-2">
                    <span className="text-muted-foreground">Received</span>
                    <span className="font-semibold text-foreground truncate">
                        {profile.currency} {currentIncome.toLocaleString()}
                    </span>
                </div>

                <div className="h-2.5 sm:h-3 bg-muted rounded-full overflow-hidden">
                    <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(progress, 100)}%` }}
                        transition={{ duration: 1, ease: "easeOut" }}
                        className={cn("h-full rounded-full", isOverTarget ? "bg-green-500" : "bg-primary")}
                    />
                </div>

                <div className="flex items-center justify-between text-xs sm:text-sm gap-2">
                    <span className={cn("font-medium", isOverTarget ? "text-green-500" : "text-primary")}>
                        {progress.toFixed(1)}% {isOverTarget && "✓"}
                    </span>
                    <span className="text-muted-foreground text-[10px] sm:text-xs text-right max-w-[70%] sm:max-w-none break-words">
                        {currentTarget - currentIncome > 0
                            ? `${profile.currency} ${(currentTarget - currentIncome).toLocaleString()} to go`
                            : "Target reached!"}
                    </span>
                </div>
            </div>
        </motion.div>
    )
}
