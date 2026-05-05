"use client"

import { motion } from "framer-motion"
import { useAppState } from "@/lib/store"
import { cn } from "@/lib/utils"
import { Wallet, Landmark, Zap } from "lucide-react"

export function BudgetSummaryCards() {
    const { budgetStats, profile } = useAppState()

    const bucketDetails = [
        {
            id: "needs",
            label: "Needs",
            limit: 60,
            icon: Wallet,
            color: "bg-blue-500",
            lightColor: "bg-blue-500/10",
            textColor: "text-blue-500",
            data: budgetStats.needs,
            description: "Rent, Food, Transport",
        },
        {
            id: "savings",
            label: "Savings",
            limit: 20,
            icon: Landmark,
            color: "bg-green-500",
            lightColor: "bg-green-500/10",
            textColor: "text-green-500",
            data: budgetStats.savings,
            description: "Stability, Future",
        },
        {
            id: "lifestyle",
            label: "Lifestyle",
            limit: 20,
            icon: Zap,
            color: "bg-purple-500",
            lightColor: "bg-purple-500/10",
            textColor: "text-purple-500",
            data: budgetStats.lifestyle,
            description: "Personal, Extras",
        },
    ]

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4 md:gap-6">
            {bucketDetails.map((bucket, index) => {
                const isOver = bucket.data.percentage > 100
                const isWarning = bucket.id === "needs" ? bucket.data.percentage > 65 : bucket.id === "lifestyle" ? bucket.data.percentage > 80 : false

                return (
                    <motion.div
                        key={bucket.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="bg-card rounded-xl sm:rounded-2xl border border-border p-4 sm:p-6 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden min-w-0"
                    >
                        {/* Background Decoration */}
                        <div className={cn("absolute -right-4 -top-4 w-24 h-24 rounded-full opacity-5", bucket.color)} />

                        <div className="flex items-start justify-between mb-3 sm:mb-4">
                            <div className={cn("p-2 sm:p-3 rounded-lg sm:rounded-xl shrink-0", bucket.lightColor)}>
                                <bucket.icon className={cn("w-5 h-5 sm:w-6 sm:h-6", bucket.textColor)} />
                            </div>
                            <div className="text-right min-w-0">
                                <span className="text-[9px] sm:text-[10px] md:text-xs font-bold text-muted-foreground uppercase tracking-wider block truncate">{bucket.label} ({bucket.limit}%)</span>
                                <p className="text-base sm:text-xl md:text-2xl font-bold text-foreground mt-0.5 sm:mt-1 truncate">
                                    {profile.currency} {bucket.data.used.toLocaleString()}
                                </p>
                            </div>
                        </div>

                        <div className="space-y-3 sm:space-y-4">
                            <div>
                                <div className="flex justify-between text-[10px] sm:text-xs md:text-sm mb-1.5 sm:mb-2 gap-2">
                                    <span className="text-muted-foreground truncate pr-2">Allocated: {profile.currency} {bucket.data.allocated.toLocaleString()}</span>
                                    <span className={cn(
                                        "font-bold shrink-0",
                                        isOver ? "text-red-500" : isWarning ? "text-yellow-500" : bucket.textColor
                                    )}>
                                        {bucket.data.percentage.toFixed(0)}%
                                    </span>
                                </div>
                                <div className="h-1.5 sm:h-2 bg-muted rounded-full overflow-hidden">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${Math.min(bucket.data.percentage, 100)}%` }}
                                        className={cn(
                                            "h-full rounded-full transition-all duration-1000",
                                            isOver ? "bg-red-500" : isWarning ? "bg-yellow-500" : bucket.color
                                        )}
                                    />
                                </div>
                            </div>

                            <div className="flex items-center justify-between pt-2 border-t border-border/50 gap-2">
                                <span className="text-[10px] sm:text-xs md:text-sm text-muted-foreground shrink-0">Remaining</span>
                                <span className={cn(
                                    "text-sm sm:text-base md:text-lg font-bold truncate",
                                    bucket.data.remaining < 0 ? "text-red-500" : "text-foreground"
                                )}>
                                    {profile.currency} {Math.max(0, bucket.data.remaining).toLocaleString()}
                                </span>
                            </div>
                        </div>
                    </motion.div>
                )
            })}
        </div>
    )
}
