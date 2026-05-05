// Firestore document types matching the existing app state types

export interface UserProfile {
    // Basic Info
    userId: string
    name: string
    email?: string
    phone?: string
    profileImage?: string
    avatar?: string // Fallback avatar identifier
    hustle: string // This will be used for "Profession"
    profession?: string // Explicit profession if different from hustle
    currency: "USD" | "KES" | "TZS" | "UGX" | "ETB" | "SOS" | "RWF"

    // Configs
    spendingLimit: number
    targetIncome: number
    budgetConfig?: {
        needs: number
        savings: number
        lifestyle: number
    }
    trialFeedbackCompleted?: boolean
    performanceCardDismissed?: boolean

    // --- Subscription Lifecycle Info ---
    // These must now be at the root of the user document for scalable analytics
    subscriptionStatus: "trial" | "active" | "expired" | "cancelled"
    subscriptionPlan: "basic" | "pro" | null
    isSubscribed: boolean

    trialStart: Date
    trialEnd: Date
    subscriptionStart: Date | null
    subscriptionEnd: Date | null

    paymentConfirmationStatus?: 'pending' | 'approved' | 'rejected'
    paymentConfirmationRequestedAt?: string
    paymentSenderName?: string
    paymentSenderPhone?: string
    role: "user" | "admin" | "super_admin"

    // System fields
    createdAt: Date
    updatedAt: Date
    lastLogin: Date
}

export interface Transaction {
    id: string
    userId: string
    client: string
    amount: number
    type: "income" | "expense"
    status: "paid" | "partial" | "due"
    bucket?: "needs" | "savings" | "lifestyle"
    date: string
    category?: string
    context?: string
    paymentMethod?: string // Added for payment method tracking
    by?: string // For shared dashboard - who made this entry
    createdAt: Date
    updatedAt: Date
}

export interface Due {
    id: string
    userId: string
    client: string
    phone?: string // Added phone number support
    amount: number
    dueDate: string
    status: "pending" | "overdue" | "reminded"
    daysLeft: number
    avatar?: string
    type: "owed_to_me" | "i_owe"
    bucket?: "needs" | "savings" | "lifestyle"
    createdAt: Date
    updatedAt: Date
}

export interface SavingsGoal {
    id: string
    userId: string
    title: string
    target: number
    current: number
    deadline: string
    monthlyTarget: number
    emoji: string
    image?: string
    createdAt: Date
    updatedAt: Date
}

export interface Project {
    id: string
    userId: string
    clientName: string
    projectName: string
    totalAmount: number
    receivedAmount: number
    remainingAmount: number
    status: "active" | "completed" | "cancelled"
    milestones: Milestone[]
    createdAt: Date
    updatedAt: Date
}

export interface Milestone {
    id: string
    description: string
    amount: number
    dueDate: string
    status: "pending" | "paid"
    paidDate?: string
}

export interface Partner {
    id: string
    userId: string // The user who sent the invitation
    phone: string
    name: string
    status: "pending" | "accepted"
    invitedAt: string
    avatar?: string
    contribution?: number
    partnerId?: string // The user ID of the partner once they accept
    createdAt: Date
    updatedAt: Date
}

export interface Reminder {
    id: string
    userId: string
    type: "invoice" | "payment_due" | "expense_review" | "savings_goal"
    title: string
    message: string
    dueDate: string
    status: "pending" | "sent" | "dismissed"
    relatedId?: string // ID of related transaction, due, or goal
    createdAt: Date
    updatedAt: Date
}

export interface AIInsight {
    id: string
    userId: string
    type: "spending_alert" | "income_suggestion" | "savings_encouragement" | "financial_health"
    message: string
    severity: "info" | "warning" | "success"
    signals: FinancialSignals
    createdAt: Date
    dismissed: boolean
}

export interface FinancialSignals {
    expenseRatio: number // Expenses / Income
    incomeStability: "stable" | "unstable" | "irregular"
    savingsRate: number // Savings / Income
    outstandingReceivables: number
    runway: number // Months of safety
    healthStatus: "safe" | "watch" | "risk"
}

export interface QuickAddCategory {
    id: string
    userId: string
    name: string
    icon: string
    color: string
    order: number
}

// ==================== SUBSCRIPTIONS ====================

export interface Subscription {
    id: string
    userId: string
    status: "trial" | "active" | "expired" | "cancelled"
    plan: "basic" | "pro" | null
    startDate: Date
    endDate: Date
    paymentProvider?: "stripe" | "paypal" | "manual"
    paymentId?: string
    createdAt: Date
    updatedAt: Date
}

// ==================== SYSTEM STATS ====================

export interface SystemStats {
    totalUsers: number
    activeSubscriptions: number
    activeTrials: number
    expiredUsers: number
    monthlyRevenue: number
    updatedAt: Date
}

// ==================== ADMINS ====================

export interface AdminUser {
    id: string
    email: string
    role: "super_admin" | "admin" | "support"
    createdAt: Date
}
