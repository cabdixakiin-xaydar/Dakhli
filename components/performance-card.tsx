"use client"

import { motion, AnimatePresence } from "framer-motion"
import { TrendingUp, TrendingDown, Target, Bell, X, Sparkles, ArrowRight, Share2 } from "lucide-react"
import { useAppState } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { useState, useEffect } from "react"
import { cn } from "@/lib/utils"
import { feedback } from "@/lib/feedback"

export function PerformanceCard() {
    const { profile, transactions, dues, savingsGoals, updateProfile } = useAppState()
    const [showShare, setShowShare] = useState(false)
    const [hasMounted, setHasMounted] = useState(false)

    useEffect(() => {
        setHasMounted(true)
    }, [])

    // Calculate metrics
    const totalIncome = transactions.filter(t => t.type === "income").reduce((sum, t) => sum + t.amount, 0)
    const totalExpenses = transactions.filter(t => t.type === "expense").reduce((sum, t) => sum + t.amount, 0)
    const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome) * 100 : 0

    // Financial Score (out of 100)
    const financialScore = Math.min(100, Math.max(0,
        (savingsRate * 1.5) + (savingsGoals.length * 5) - (dues.length * 2) + 40
    ))

    if (!hasMounted || profile.performanceCardDismissed || transactions.length < 5) return null

    const getScoreColor = () => {
        if (financialScore >= 80) return "text-green-500"
        if (financialScore >= 60) return "text-primary"
        if (financialScore >= 40) return "text-yellow-500"
        return "text-red-500"
    }

    const handleDismiss = async () => {
        try {
            await updateProfile({ performanceCardDismissed: true })
            feedback.settingsUpdated()
        } catch (error) {
            console.error("Failed to dismiss performance card:", error)
        }
    }

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="bg-card border-2 border-primary/20 rounded-xl sm:rounded-2xl md:rounded-3xl p-3 sm:p-4 md:p-6 mb-6 sm:mb-8 relative overflow-hidden group h-auto"
        >
            {/* Decorative background sparkles */}
            <div className="absolute -top-12 -right-12 w-32 h-32 bg-primary/10 rounded-full blur-3xl group-hover:bg-primary/20 transition-all pointer-events-none" />

            <div className="flex justify-between items-start mb-4 sm:mb-6 gap-3 sm:gap-4">
                <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                    <div className="w-9 h-9 sm:w-10 sm:h-10 md:w-12 md:h-12 rounded-lg sm:rounded-xl md:rounded-2xl bg-primary/10 flex items-center justify-center shrink-0">
                        <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-primary" />
                    </div>
                    <div className="min-w-0">
                        <h2 className="text-base sm:text-lg md:text-xl font-bold text-foreground truncate">Monthly Performance Card</h2>
                        <p className="text-[10px] sm:text-xs md:text-sm text-muted-foreground truncate">Your monthly financial summary</p>
                    </div>
                </div>
                <button
                    onClick={handleDismiss}
                    className="p-1.5 sm:p-1.5 md:p-2 hover:bg-muted rounded-lg sm:rounded-xl transition-colors shrink-0"
                >
                    <X className="w-4 h-4 sm:w-4 md:w-5 md:h-5 text-muted-foreground" />
                </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-6 mb-6 sm:mb-8">
                {/* Financial Score */}
                <div className="bg-muted/50 rounded-lg sm:rounded-xl md:rounded-2xl p-3 sm:p-4 md:p-6 text-center flex flex-col items-center justify-center min-h-[140px] sm:min-h-[160px]">
                    <p className="text-[10px] sm:text-xs md:text-sm text-muted-foreground mb-1.5 sm:mb-2 font-medium">Financial Score</p>
                    <motion.div
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className={cn(
                            "font-black mb-1.5 sm:mb-2 leading-none",
                            "text-[clamp(2.5rem,8vw,5rem)]",
                            getScoreColor()
                        )}
                    >
                        {Math.round(financialScore)}
                    </motion.div>
                    <div className="h-1 sm:h-1.5 w-full max-w-[100px] sm:max-w-[120px] bg-border rounded-full overflow-hidden mt-1.5 sm:mt-2">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${financialScore}%` }}
                            className="h-full bg-primary"
                        />
                    </div>
                </div>

                {/* Income vs Expense */}
                <div className="bg-muted/50 rounded-lg sm:rounded-xl md:rounded-2xl p-3 sm:p-4 md:p-6 flex flex-col justify-center gap-3 sm:gap-4 min-w-0">
                    <div className="space-y-2 sm:space-y-3">
                        <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 sm:gap-2">
                                <TrendingUp className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-green-500" />
                                <span className="text-[9px] sm:text-[10px] md:text-xs text-muted-foreground uppercase font-bold tracking-wider">Income</span>
                            </div>
                            <span className="text-[10px] sm:text-xs md:text-sm font-bold text-foreground truncate">
                                {profile.currency} {totalIncome.toLocaleString()}
                            </span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 sm:gap-2">
                                <TrendingDown className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-red-500" />
                                <span className="text-[9px] sm:text-[10px] md:text-xs text-muted-foreground uppercase font-bold tracking-wider">Expenses</span>
                            </div>
                            <span className="text-[10px] sm:text-xs md:text-sm font-bold text-foreground truncate">
                                {profile.currency} {totalExpenses.toLocaleString()}
                            </span>
                        </div>
                    </div>
                    <div className="pt-2 sm:pt-3 border-t border-border/50 flex justify-between items-center gap-2">
                        <span className="text-[9px] sm:text-[10px] md:text-xs text-muted-foreground font-bold uppercase tracking-wider shrink-0">Surplus</span>
                        <span className={cn(
                            "text-xs sm:text-sm md:text-base font-bold truncate",
                            totalIncome > totalExpenses ? 'text-green-500' : 'text-red-500'
                        )}>
                            {profile.currency} {(totalIncome - totalExpenses).toLocaleString()}
                        </span>
                    </div>
                </div>

                {/* Savings Goal Progress */}
                <div className="bg-muted/50 rounded-lg sm:rounded-xl md:rounded-2xl p-3 sm:p-4 md:p-6 flex flex-col justify-center min-w-0 sm:col-span-2 lg:col-span-1">
                    <div className="flex items-center gap-1.5 sm:gap-2 mb-2 sm:mb-3">
                        <Target className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-primary" />
                        <span className="text-[9px] sm:text-[10px] md:text-xs text-muted-foreground uppercase font-bold tracking-wider">Savings Progress</span>
                    </div>
                    <p className="text-2xl sm:text-3xl md:text-4xl font-black text-foreground mb-1 leading-tight">{savingsRate.toFixed(1)}%</p>
                    <p className="text-[9px] sm:text-[10px] md:text-xs text-muted-foreground font-medium">Average monthly savings rate</p>
                    <div className="mt-3 sm:mt-4">
                        <Button
                            variant="ghost"
                            size="sm"
                            className="w-full text-[9px] sm:text-[10px] md:text-xs gap-1 sm:gap-1.5 hover:bg-primary/10 hover:text-primary h-7 sm:h-8 rounded-lg"
                            onClick={() => setShowShare(true)}
                        >
                            <Share2 className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                            Share Score
                        </Button>
                    </div>
                </div>
            </div>

            {/* AI Summary/Insight Overlay */}
            <div className="bg-primary/5 border border-primary/10 rounded-lg sm:rounded-xl md:rounded-2xl p-3 sm:p-4 flex flex-col md:flex-row items-center justify-between gap-3 sm:gap-4">
                <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-primary flex items-center justify-center shrink-0">
                        <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary-foreground" />
                    </div>
                    <p className="text-[10px] sm:text-xs md:text-sm text-foreground italic leading-relaxed">
                        "Your savings rate is {savingsRate.toFixed(1)}%. You're in the top 20% of users this month! Try cutting lifestyle spending by 5% next month to hit your laptop goal earlier."
                    </p>
                </div>
                <Button variant="outline" size="sm" className="w-full md:w-auto rounded-lg sm:rounded-xl gap-1.5 sm:gap-2 font-bold text-[10px] sm:text-xs h-8 sm:h-9 shrink-0">
                    View Report
                    <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </Button>
            </div>

            <PerformanceCardShare
                isOpen={showShare}
                onClose={() => setShowShare(false)}
                score={Math.round(financialScore)}
                income={totalIncome}
                expenses={totalExpenses}
                savingsRate={savingsRate}
                currency={profile.currency}
            />
        </motion.div>
    )
}

import { PerformanceCardShare } from "./performance-card-share"
