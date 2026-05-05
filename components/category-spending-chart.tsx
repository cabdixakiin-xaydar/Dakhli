"use client"

import { useMemo } from "react"
import { motion } from "framer-motion"
import { useAppState } from "@/lib/store"
import { cn } from "@/lib/utils"

export function CategorySpendingChart() {
    const { filteredTransactions, profile } = useAppState()

    const categoryData = useMemo(() => {
        const categories: Record<string, number> = {}

        filteredTransactions
            .filter(tx => tx.type === "expense")
            .forEach(tx => {
                const cat = tx.category || "Other"
                categories[cat] = (categories[cat] || 0) + tx.amount
            })

        return Object.entries(categories)
            .sort((a, b) => b[1] - a[1])
            .map(([name, amount]) => ({ name, amount }))
    }, [filteredTransactions])

    const maxAmount = useMemo(() => {
        return Math.max(...categoryData.map(d => d.amount), 0)
    }, [categoryData])

    if (categoryData.length === 0) {
        return (
            <div className="bg-card rounded-xl sm:rounded-2xl border border-border p-4 sm:p-6 text-center">
                <p className="text-sm sm:text-base text-muted-foreground">No spending data for this period</p>
            </div>
        )
    }

    return (
        <div className="bg-card rounded-xl sm:rounded-2xl border border-border p-4 sm:p-6 shadow-sm">
            <h2 className="text-base sm:text-lg font-semibold text-foreground mb-4 sm:mb-6">Spending by Category</h2>
            <div className="space-y-3 sm:space-y-4">
                {categoryData.slice(0, 5).map((item, index) => (
                    <div key={item.name} className="space-y-1.5 sm:space-y-2">
                        <div className="flex justify-between text-xs sm:text-sm">
                            <span className="text-foreground font-medium truncate pr-2">{item.name}</span>
                            <span className="text-muted-foreground shrink-0">
                                {profile.currency} {item.amount.toLocaleString()}
                            </span>
                        </div>
                        <div className="h-1.5 sm:h-2 bg-muted rounded-full overflow-hidden">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${(item.amount / maxAmount) * 100}%` }}
                                transition={{ duration: 1, delay: index * 0.1 }}
                                className="h-full bg-primary rounded-full"
                            />
                        </div>
                    </div>
                ))}
            </div>
            {categoryData.length > 5 && (
                <p className="text-center text-[10px] sm:text-xs text-muted-foreground mt-3 sm:mt-4">
                    + {categoryData.length - 5} more categories
                </p>
            )}
        </div>
    )
}
