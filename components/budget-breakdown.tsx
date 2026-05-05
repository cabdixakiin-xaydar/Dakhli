"use client"

import { motion } from "framer-motion"
import { useAppState } from "@/lib/store"
import { cn } from "@/lib/utils"
import { AlertTriangle, Info } from "lucide-react"

export function BudgetBreakdown() {
    const { budgetStats, profile } = useAppState()

    const buckets = [
        {
            id: "needs",
            label: "Needs",
            limit: 60,
            color: "bg-blue-500",
            data: budgetStats.needs,
            description: "Rent, Food, Transport, Essentials"
        },
        {
            id: "savings",
            label: "Savings",
            limit: 20,
            color: "bg-green-500",
            data: budgetStats.savings,
            description: "Emergency Fund, Stability, Baby Prep"
        },
        {
            id: "lifestyle",
            label: "Lifestyle",
            limit: 20,
            color: "bg-purple-500",
            data: budgetStats.lifestyle,
            description: "Subscriptions, Personal, Extras"
        },
    ]

    return (
        <div className="bg-card rounded-2xl border border-border p-6 shadow-sm overflow-hidden relative">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="text-xl font-bold text-foreground">60 / 20 / 20 Rule</h3>
                    <p className="text-sm text-muted-foreground">Budget control based on actual income</p>
                </div>
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Info className="w-5 h-5 text-primary" />
                </div>
            </div>

            <div className="space-y-8">
                {buckets.map((bucket, index) => {
                    const isOver = bucket.data.percentage > 100
                    const isWarning = bucket.id === "needs" ? bucket.data.percentage > 65 : bucket.id === "lifestyle" ? bucket.data.percentage > 80 : false

                    return (
                        <div key={bucket.id} className="space-y-3">
                            <div className="flex items-end justify-between">
                                <div>
                                    <div className="flex items-center gap-2 mb-0.5">
                                        <span className={cn("w-2 h-2 rounded-full", bucket.color)} />
                                        <span className="font-bold text-foreground text-lg">{bucket.label}</span>
                                        <span className="text-xs text-muted-foreground px-2 py-0.5 rounded-full bg-muted">
                                            {bucket.limit}% Limit
                                        </span>
                                    </div>
                                    <p className="text-xs text-muted-foreground">{bucket.description}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-lg font-bold text-foreground">
                                        {bucket.data.used.toLocaleString()} <span className="text-xs text-muted-foreground font-normal">/ {bucket.data.allocated.toLocaleString()}</span>
                                    </p>
                                    <p className={cn(
                                        "text-sm font-semibold",
                                        isOver ? "text-red-500" : isWarning ? "text-yellow-500" : "text-primary"
                                    )}>
                                        {bucket.data.percentage.toFixed(0)}% Utilized
                                    </p>
                                </div>
                            </div>

                            <div className="relative h-3 bg-muted rounded-full overflow-hidden">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${Math.min(bucket.data.percentage, 100)}%` }}
                                    transition={{ duration: 1, delay: index * 0.1 }}
                                    className={cn(
                                        "h-full rounded-full transition-colors",
                                        isOver ? "bg-red-500" : isWarning ? "bg-yellow-500" : bucket.color
                                    )}
                                />
                                {isOver && (
                                    <motion.div
                                        animate={{ opacity: [1, 0.5, 1] }}
                                        transition={{ duration: 2, repeat: Infinity }}
                                        className="absolute inset-0 bg-red-500/20"
                                    />
                                )}
                            </div>

                            {isOver && (
                                <div className="flex items-center gap-2 text-xs text-red-500 font-medium bg-red-500/10 p-2 rounded-lg">
                                    <AlertTriangle className="w-3 h-3" />
                                    Critical: {bucket.label} limit exceeded by {profile.currency} {(bucket.data.used - bucket.data.allocated).toLocaleString()}
                                </div>
                            )}
                            {isWarning && !isOver && (
                                <div className="flex items-center gap-2 text-xs text-yellow-500 font-medium bg-yellow-500/10 p-2 rounded-lg">
                                    <AlertTriangle className="w-3 h-3" />
                                    Caution: {bucket.label} is higher than recommended.
                                </div>
                            )}
                        </div>
                    )
                })}
            </div>

            {/* Summary Footer */}
            <div className="mt-8 pt-6 border-t border-border">
                <div className="grid grid-cols-3 gap-4 text-center">
                    {buckets.map((b) => (
                        <div key={b.id}>
                            <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Left to Spend</p>
                            <p className={cn(
                                "text-sm font-bold",
                                b.data.remaining < 0 ? "text-red-500" : "text-foreground"
                            )}>
                                {profile.currency} {Math.max(0, b.data.remaining).toLocaleString()}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
