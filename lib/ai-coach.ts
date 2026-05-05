import type { FinancialSignals } from "./financial-health"
import type { AIInsight } from "./firebase/types"

export interface AICoachMessage {
    type: "spending_alert" | "income_suggestion" | "savings_encouragement" | "financial_health"
    message: string
    severity: "info" | "warning" | "success"
    emoji: string
}

/**
 * Generate AI coach messages based on financial signals
 * Uses gentle, calm, motivational, and non-judgmental tone
 */
export function generateAICoachMessages(signals: FinancialSignals): AICoachMessage[] {
    const messages: AICoachMessage[] = []

    // Overall financial health message
    if (signals.healthStatus === "safe") {
        messages.push({
            type: "financial_health",
            message: "You are financially safe this month ✅ Keep up the great work!",
            severity: "success",
            emoji: "✅",
        })
    } else if (signals.healthStatus === "watch") {
        messages.push({
            type: "financial_health",
            message: "Your finances need a bit of attention. Let's review together.",
            severity: "warning",
            emoji: "👀",
        })
    } else {
        messages.push({
            type: "financial_health",
            message: "Let's work together to improve your financial situation. You've got this!",
            severity: "warning",
            emoji: "💪",
        })
    }

    // Spending alerts
    if (signals.expenseRatio > 0.9) {
        messages.push({
            type: "spending_alert",
            message: "You're spending quite fast this month. Consider reviewing your expenses to stay on track.",
            severity: "warning",
            emoji: "⚠️",
        })
    } else if (signals.expenseRatio > 0.75) {
        messages.push({
            type: "spending_alert",
            message: "You're using most of your income. A little mindfulness can go a long way!",
            severity: "info",
            emoji: "💡",
        })
    }

    // Income stability suggestions
    if (signals.incomeStability === "irregular") {
        messages.push({
            type: "income_suggestion",
            message: "Your income has been irregular. Consider pushing for one small project to stabilize things.",
            severity: "info",
            emoji: "🎯",
        })
    } else if (signals.incomeStability === "unstable") {
        messages.push({
            type: "income_suggestion",
            message: "Building more consistent income streams could help you feel more secure.",
            severity: "info",
            emoji: "📈",
        })
    }

    // Savings encouragement
    if (signals.savingsProgress < 30) {
        messages.push({
            type: "savings_encouragement",
            message: "You're behind on your savings goals. Every small amount counts - let's get back on track!",
            severity: "warning",
            emoji: "🎯",
        })
    } else if (signals.savingsProgress < 60) {
        messages.push({
            type: "savings_encouragement",
            message: "You're making progress on your savings! Keep the momentum going.",
            severity: "info",
            emoji: "🌟",
        })
    } else if (signals.savingsProgress >= 80) {
        messages.push({
            type: "savings_encouragement",
            message: "Amazing progress on your savings goals! You're almost there! 🎉",
            severity: "success",
            emoji: "🎉",
        })
    }

    // Runway warnings
    if (signals.runway < 0.5) {
        messages.push({
            type: "financial_health",
            message: "Your runway is very short. Let's focus on building a safety buffer together.",
            severity: "warning",
            emoji: "🚨",
        })
    } else if (signals.runway < 1) {
        messages.push({
            type: "financial_health",
            message: "You have less than a month of runway. Consider reducing expenses or increasing income.",
            severity: "warning",
            emoji: "⏰",
        })
    } else if (signals.runway > 3) {
        messages.push({
            type: "financial_health",
            message: "Great job! You have a healthy financial cushion. 🛡️",
            severity: "success",
            emoji: "🛡️",
        })
    }

    // Outstanding receivables reminder
    if (signals.outstandingReceivables > signals.monthlyIncome * 0.5) {
        messages.push({
            type: "income_suggestion",
            message: "You have significant outstanding payments. Consider following up with clients.",
            severity: "info",
            emoji: "📞",
        })
    }

    // Positive reinforcement for good savings rate
    if (signals.savingsRate > 0.2) {
        messages.push({
            type: "savings_encouragement",
            message: "Excellent savings rate! You're building a strong financial foundation. 💪",
            severity: "success",
            emoji: "💪",
        })
    }

    // Bucket-specific coaching
    if (signals.bucketUsage.needs > signals.monthlyIncome * 0.7) {
        messages.push({
            type: "spending_alert",
            message: "Your 'Needs' spending is high (over 70%). Consider if some recurring costs can be optimized.",
            severity: "warning",
            emoji: "🏠",
        })
    }

    if (signals.bucketUsage.lifestyle > signals.monthlyIncome * 0.25) {
        messages.push({
            type: "spending_alert",
            message: "Lifestyle spending is higher than the 20% rule. A small adjustment here could boost your savings!",
            severity: "info",
            emoji: "💅",
        })
    }

    // Baby-Aware Adaptation (Deadline: May 2026)
    const now = new Date()
    const babyDeadline = new Date(2026, 4, 1) // May 2026
    const monthsLeft = (babyDeadline.getFullYear() - now.getFullYear()) * 12 + (babyDeadline.getMonth() - now.getMonth())

    if (monthsLeft > 0 && monthsLeft <= 12) {
        if (signals.savingsRate < 0.25) {
            messages.push({
                type: "savings_encouragement",
                message: `With the baby arriving in ${monthsLeft} months, let's try to bump your savings rate to 25% for extra peace of mind.`,
                severity: "info",
                emoji: "👶",
            })
        } else {
            messages.push({
                type: "savings_encouragement",
                message: "Great job preparing for May 2026! Your consistent savings will make the transition much smoother.",
                severity: "success",
                emoji: "🤱",
            })
        }
    }

    return messages
}

/**
 * Get the most important message to display
 */
export function getPrimaryMessage(messages: AICoachMessage[]): AICoachMessage | null {
    if (messages.length === 0) return null

    // Prioritize warnings, then info, then success
    const warnings = messages.filter((m) => m.severity === "warning")
    if (warnings.length > 0) return warnings[0]

    const info = messages.filter((m) => m.severity === "info")
    if (info.length > 0) return info[0]

    return messages[0]
}

/**
 * Convert AI coach message to Firestore AIInsight format
 */
export function messageToInsight(message: AICoachMessage, signals: FinancialSignals, userId: string): Omit<AIInsight, "id" | "createdAt"> {
    return {
        userId,
        type: message.type,
        message: message.message,
        severity: message.severity,
        signals: {
            expenseRatio: signals.expenseRatio,
            incomeStability: signals.incomeStability,
            savingsRate: signals.savingsRate,
            outstandingReceivables: signals.outstandingReceivables,
            runway: signals.runway,
            healthStatus: signals.healthStatus,
        },
        dismissed: false,
    }
}
