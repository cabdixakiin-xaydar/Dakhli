import type { Transaction, Due, SavingsGoal } from "@/lib/firebase/types"

export interface FinancialSignals {
    expenseRatio: number // Expenses / Income (0-1+)
    incomeStability: "stable" | "unstable" | "irregular"
    savingsRate: number // Savings / Income (0-1)
    outstandingReceivables: number // Total amount owed to user
    runway: number // Months of safety based on current balance and expenses
    healthStatus: "safe" | "watch" | "risk"
    monthlyIncome: number
    monthlyExpenses: number
    netBalance: number
    savingsProgress: number // Percentage towards savings goals
    bucketUsage: {
        needs: number
        savings: number
        lifestyle: number
    }
}

/**
 * Calculate comprehensive financial health signals from user data
 */
export function calculateFinancialHealth(
    transactions: Transaction[],
    dues: Due[],
    savingsGoals: SavingsGoal[],
    spendingLimit: number,
): FinancialSignals {
    const now = new Date()
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)

    // Filter transactions from last 30 days
    const recentTransactions = transactions.filter((tx) => {
        // Simple date parsing - in production, use proper date handling
        return true // For now, use all transactions
    })

    // Calculate income and expenses
    const monthlyIncome = recentTransactions.filter((tx) => tx.type === "income").reduce((sum, tx) => sum + tx.amount, 0)

    const monthlyExpenses = recentTransactions
        .filter((tx) => tx.type === "expense")
        .reduce((sum, tx) => sum + tx.amount, 0)

    const netBalance = monthlyIncome - monthlyExpenses

    // Calculate expense ratio
    const expenseRatio = monthlyIncome > 0 ? monthlyExpenses / monthlyIncome : 0

    // Calculate income stability
    const incomeTransactions = recentTransactions.filter((tx) => tx.type === "income")
    let incomeStability: "stable" | "unstable" | "irregular" = "stable"

    if (incomeTransactions.length === 0) {
        incomeStability = "irregular"
    } else if (incomeTransactions.length < 2) {
        incomeStability = "unstable"
    } else {
        // Check variance in income amounts
        const amounts = incomeTransactions.map((tx) => tx.amount)
        const avg = amounts.reduce((a, b) => a + b, 0) / amounts.length
        const variance = amounts.reduce((sum, amount) => sum + Math.pow(amount - avg, 2), 0) / amounts.length
        const stdDev = Math.sqrt(variance)
        const coefficientOfVariation = avg > 0 ? stdDev / avg : 0

        if (coefficientOfVariation > 0.5) {
            incomeStability = "irregular"
        } else if (coefficientOfVariation > 0.3) {
            incomeStability = "unstable"
        }
    }

    // Calculate savings rate
    const totalSaved = savingsGoals.reduce((sum, goal) => sum + goal.current, 0)
    const savingsRate = monthlyIncome > 0 ? totalSaved / monthlyIncome : 0

    // Calculate outstanding receivables
    const outstandingReceivables = dues.filter((d) => d.type === "owed_to_me").reduce((sum, d) => sum + d.amount, 0)

    // Calculate runway (months of safety)
    const runway = monthlyExpenses > 0 ? netBalance / monthlyExpenses : 0

    // Calculate savings progress
    const totalSavingsTarget = savingsGoals.reduce((sum, goal) => sum + goal.target, 0)
    const savingsProgress = totalSavingsTarget > 0 ? (totalSaved / totalSavingsTarget) * 100 : 0

    // Determine health status
    let healthStatus: "safe" | "watch" | "risk" = "safe"

    // Risk factors
    const isOverBudget = monthlyExpenses > spendingLimit
    const isNegativeBalance = netBalance < 0
    const isHighExpenseRatio = expenseRatio > 0.85
    const isLowRunway = runway < 1
    const hasIrregularIncome = incomeStability === "irregular"

    if (isNegativeBalance || isLowRunway || (isOverBudget && isHighExpenseRatio)) {
        healthStatus = "risk"
    } else if (isOverBudget || isHighExpenseRatio || hasIrregularIncome || runway < 2) {
        healthStatus = "watch"
    }

    return {
        expenseRatio,
        incomeStability,
        savingsRate,
        outstandingReceivables,
        runway,
        healthStatus,
        monthlyIncome,
        monthlyExpenses,
        netBalance,
        savingsProgress,
        bucketUsage: {
            needs: recentTransactions.filter(tx => tx.type === "expense" && tx.bucket === "needs").reduce((sum, tx) => sum + tx.amount, 0),
            savings: recentTransactions.filter(tx => tx.type === "expense" && tx.bucket === "savings").reduce((sum, tx) => sum + tx.amount, 0),
            lifestyle: recentTransactions.filter(tx => tx.type === "expense" && tx.bucket === "lifestyle").reduce((sum, tx) => sum + tx.amount, 0),
        },
    }
}

/**
 * Get a human-readable description of financial health
 */
export function getHealthStatusMessage(status: "safe" | "watch" | "risk"): string {
    switch (status) {
        case "safe":
            return "Your finances are in good shape! 🟢"
        case "watch":
            return "Keep an eye on your spending 🟡"
        case "risk":
            return "Action needed - review your finances 🔴"
    }
}

/**
 * Get color class for health status
 */
export function getHealthStatusColor(status: "safe" | "watch" | "risk"): string {
    switch (status) {
        case "safe":
            return "text-green-500"
        case "watch":
            return "text-yellow-500"
        case "risk":
            return "text-red-500"
    }
}
