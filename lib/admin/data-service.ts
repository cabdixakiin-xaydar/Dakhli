import { db } from "@/lib/firebase/config"
import {
    collection,
    collectionGroup,
    doc,
    getDocs,
    getDoc,
    addDoc,
    updateDoc,
    query,
    orderBy,
    limit,
    onSnapshot,
    serverTimestamp,
    Timestamp,
    type Unsubscribe,
    writeBatch,
} from "firebase/firestore"

// ==================== TYPES ====================

export interface TrialExitData {
    id: string
    userId: string
    industry: string
    incomeLevel: string
    experienceLevel: string
    mainProblem: string
    howDakhliHelped: string
    worthSubscription: string
    completedAt: string
    convertedToPaid: boolean
}

export interface AdminUser {
    id: string
    name: string
    email: string
    role: "user" | "admin" | "super_admin"
    plan: "free" | "pro" | "basic" | null
    status: "active" | "suspended"
    subscriptionStatus?: "trial" | "active" | "paid" | "expired" | "cancelled"
    paymentConfirmationStatus?: "pending" | "approved" | "rejected"
    paymentConfirmationRequestedAt?: string
    paymentSenderName?: string
    paymentSenderPhone?: string
    trialStartDate?: string
    trialEndDate?: string
    nextBillingDate?: string
    paidAt?: string
    joinedAt: string
    lastActive: string
    profession: string
    currency: string
    activityScore: number
}

export interface AdminFinanceStat {
    date: string
    income: number
    expense: number
    savings: number
    volume: number
}

export interface SystemStats {
    totalUsers: number
    activeTrials: number
    activeSubscriptions: number
    expiredUsers: number
    pendingApprovals: number
    monthlyRevenue: number
    conversionRate: number
    updatedAt: Date
}

export interface AdminAuditLog {
    id: string
    admin: string
    action: string
    resource: string
    status: "success" | "failure" | "warning"
    timestamp: string
}

// ==================== REAL-TIME SUBSCRIPTIONS ====================

/**
 * Subscribe to all user profiles in real-time via collection("users").
 * Returns an unsubscribe function.
 */
export function subscribeToAllUsers(callback: (users: AdminUser[]) => void): Unsubscribe {
    const q = query(collection(db, "users"))

    return onSnapshot(q, (snapshot) => {
        const users: AdminUser[] = snapshot.docs.map((docSnap) => {
            const data = docSnap.data() as any
            const userId = docSnap.id

            const lastLogin = data.lastLogin
                ? (data.lastLogin.toDate ? data.lastLogin.toDate() : new Date(data.lastLogin))
                : (data.updatedAt?.toDate ? data.updatedAt.toDate() : new Date())

            const daysSinceLogin = Math.floor(
                (Date.now() - lastLogin.getTime()) / (1000 * 60 * 60 * 24)
            )
            const activityScore = Math.max(0, 100 - daysSinceLogin * 5)

            const createdAt = data.createdAt
                ? (data.createdAt.toDate ? data.createdAt.toDate() : new Date(data.createdAt))
                : new Date()

            // Map the flat UserProfile fields to the expected AdminUser format
            return {
                id: userId,
                name: data.name || "Unknown User",
                email: data.email || "No Email",
                role: data.role || "user",
                plan: data.subscriptionPlan || "free",
                status: data.status === "suspended" ? "suspended" : "active",
                subscriptionStatus: data.subscriptionStatus || "trial",
                paymentConfirmationStatus: data.paymentConfirmationStatus,
                paymentConfirmationRequestedAt: data.paymentConfirmationRequestedAt,
                paymentSenderName: data.paymentSenderName,
                paymentSenderPhone: data.paymentSenderPhone,

                // Keep backward compatibility for existing dashboard components
                trialStartDate: data.trialStart ? (data.trialStart.toDate ? data.trialStart.toDate().toISOString() : data.trialStart) : data.trialStartDate,
                trialEndDate: data.trialEnd ? (data.trialEnd.toDate ? data.trialEnd.toDate().toISOString() : data.trialEnd) : data.trialEndDate,
                nextBillingDate: data.subscriptionEnd ? (data.subscriptionEnd.toDate ? data.subscriptionEnd.toDate().toISOString() : data.subscriptionEnd) : data.nextBillingDate,
                paidAt: data.subscriptionStart ? (data.subscriptionStart.toDate ? data.subscriptionStart.toDate().toISOString() : data.subscriptionStart) : data.paidAt,

                joinedAt: createdAt.toISOString(),
                lastActive: lastLogin.toISOString(),
                profession: data.profession || data.hustle || "Unspecified",
                currency: data.currency || "USD",
                activityScore,
            }
        })

        callback(users)
    }, (error) => {
        console.error("Error subscribing to users:", error)
        callback([])
    })
}

/**
 * Derive system stats from users array (no extra Firestore call needed).
 * This acts as a fallback or live calculation, though the recommendation is to fetch from system_stats.
 */
export function deriveSystemStats(users: AdminUser[]): SystemStats {
    const totalUsers = users.filter((u) => u.role === "user").length
    const trialUsers = users.filter(
        (u) => u.role === "user" && u.subscriptionStatus === "trial"
    ).length
    const paidUsers = users.filter(
        (u) => u.role === "user" && (u.subscriptionStatus === "active" || u.subscriptionStatus === "paid")
    ).length
    const expiredUsers = users.filter(
        (u) => u.role === "user" && u.subscriptionStatus === "expired"
    ).length
    const pendingApprovals = users.filter(
        (u) => u.paymentConfirmationStatus === "pending"
    ).length
    const estimatedRevenue = paidUsers * 2.5

    return {
        totalUsers,
        activeTrials: trialUsers,
        activeSubscriptions: paidUsers,
        expiredUsers,
        pendingApprovals,
        monthlyRevenue: estimatedRevenue,
        conversionRate: totalUsers > 0 ? (paidUsers / totalUsers) * 100 : 0,
        updatedAt: new Date(),
    } as any // type casting to any here as SystemStats type changed structurally, this acts as a bridging layer for UI
}

// ==================== SUBSCRIPTION MANAGEMENT ====================

/**
 * Approve a user's subscription — sets them to active with a 30-day billing cycle.
 */
export async function approveSubscription(
    userId: string,
    adminName: string
): Promise<void> {
    try {
        const userRef = doc(db, "users", userId)
        const now = new Date()
        const nextBilling = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)

        // Using Batch to update User and create a new Subscription simultaneously
        const batch = writeBatch(db)

        batch.update(userRef, {
            paymentConfirmationStatus: "approved",
            subscriptionStatus: "active",
            subscriptionPlan: "pro",
            isSubscribed: true,
            subscriptionStart: serverTimestamp(),
            subscriptionEnd: nextBilling,
            paidAt: now.toISOString(), // Legacy field fallback
            nextBillingDate: nextBilling.toISOString(), // Legacy field fallback
            planExpiresAt: nextBilling.toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
            }),
            updatedAt: serverTimestamp(),
        })

        // Also add to the scalable Subscriptions collection
        const newSubscriptionRef = doc(collection(db, "subscriptions"))
        batch.set(newSubscriptionRef, {
            userId,
            status: "active",
            plan: "pro",
            startDate: serverTimestamp(),
            endDate: nextBilling,
            paymentProvider: "manual", // Because admin approved it
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
        })

        // Write audit log
        const auditLogRef = doc(collection(db, "admin_logs"))
        batch.set(auditLogRef, {
            adminName,
            action: "Approved subscription",
            resource: userId,
            status: "success",
            timestamp: serverTimestamp(),
        })

        await batch.commit()
    } catch (error: any) {
        console.error("Error approving subscription:", error)
        // Provide more detailed error information
        const errorMessage = error?.message || "Unknown error occurred"
        const errorCode = error?.code || "unknown"
        throw new Error(`Failed to approve subscription: ${errorMessage} (Code: ${errorCode})`)
    }
}

/**
 * Reject a user's subscription payment.
 */
export async function rejectSubscription(
    userId: string,
    adminName: string
): Promise<void> {
    const userRef = doc(db, "users", userId)

    await updateDoc(userRef, {
        paymentConfirmationStatus: "rejected",
        updatedAt: serverTimestamp(),
    })

    await addDoc(collection(db, "admin_logs"), {
        adminName,
        action: "Rejected subscription",
        resource: userId,
        status: "warning",
        timestamp: serverTimestamp(),
    })
}

/**
 * Suspend or activate a user account.
 */
export async function toggleUserStatus(
    userId: string,
    currentStatus: string,
    adminName: string
): Promise<void> {
    const newStatus = currentStatus === "active" ? "suspended" : "active"
    const userRef = doc(db, "users", userId)

    await updateDoc(userRef, {
        status: newStatus,
        updatedAt: serverTimestamp(),
    })

    await addDoc(collection(db, "admin_logs"), {
        adminName,
        action: newStatus === "suspended" ? "Suspended account" : "Activated account",
        resource: userId,
        status: newStatus === "suspended" ? "warning" : "success",
        timestamp: serverTimestamp(),
    })
}

// ==================== FINANCIAL STATS ====================

/**
 * Fetch aggregated financial stats from all user transactions (last 6 months).
 */
export async function getFinancialStats(): Promise<AdminFinanceStat[]> {
    try {
        const q = query(collectionGroup(db, "transactions"), orderBy("date", "desc"))
        const snapshot = await getDocs(q)

        const statsMap = new Map<string, AdminFinanceStat>()
        const last6Months = Array.from({ length: 6 }).map((_, i) => {
            const d = new Date()
            d.setMonth(d.getMonth() - i)
            return d.toLocaleDateString("en-US", { month: "short", year: "numeric" })
        }).reverse()

        last6Months.forEach((month) => {
            statsMap.set(month, { date: month, income: 0, expense: 0, savings: 0, volume: 0 })
        })

        snapshot.docs.forEach((docSnap) => {
            const tx = docSnap.data() as any
            if (!tx.date) return
            const date = new Date(tx.date)
            const monthKey = date.toLocaleDateString("en-US", { month: "short", year: "numeric" })

            if (statsMap.has(monthKey)) {
                const stat = statsMap.get(monthKey)!
                const amount = Number(tx.amount) || 0
                if (tx.type === "income") stat.income += amount
                else if (tx.type === "expense") stat.expense += amount
                stat.volume += amount
            }
        })

        return Array.from(statsMap.values())
    } catch (error) {
        console.error("Error fetching financial stats:", error)
        return []
    }
}

// ==================== AUDIT LOGS ====================

/**
 * Fetch recent audit log entries.
 */
export async function getAuditLogs(count = 20): Promise<AdminAuditLog[]> {
    try {
        const logsRef = collection(db, "admin_logs")
        const q = query(logsRef, orderBy("timestamp", "desc"), limit(count))
        const snapshot = await getDocs(q)

        return snapshot.docs.map((docSnap) => {
            const data = docSnap.data()
            return {
                id: docSnap.id,
                admin: data.adminName || "System",
                action: data.action,
                resource: data.resource,
                status: data.status,
                timestamp: data.timestamp?.toDate
                    ? data.timestamp.toDate().toLocaleString()
                    : new Date().toLocaleString(),
            } as AdminAuditLog
        })
    } catch (error) {
        console.error("Error fetching audit logs:", error)
        return []
    }
}

// ==================== FEEDBACK ====================

/**
 * Fetch all trial exit feedback entries.
 */
export async function getTrialFeedback(): Promise<TrialExitData[]> {
    try {
        const feedbackRef = collection(db, "trialExitFeedback")
        const q = query(feedbackRef, orderBy("completedAt", "desc"))
        const snapshot = await getDocs(q)

        return snapshot.docs.map((docSnap) => {
            const data = docSnap.data()
            return {
                id: docSnap.id,
                ...data,
                completedAt: data.completedAt?.toDate
                    ? data.completedAt.toDate().toISOString()
                    : new Date().toISOString(),
            } as TrialExitData
        })
    } catch (error) {
        console.error("Error fetching feedback:", error)
        return []
    }
}

// ==================== BULK ACTIONS ====================

/**
 * Reset all non-paid, non-admin users to a fresh 14-day trial.
 * Handles large user bases by chunking writes into batches of 500.
 */
export async function resetAllTrials(): Promise<{ count: number }> {
    try {
        const q = query(collection(db, "users"))
        const snapshot = await getDocs(q)

        let totalCount = 0
        let batch = writeBatch(db)
        let operationsInBatch = 0
        const now = new Date()
        const trialEnd = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000)

        for (const docSnap of snapshot.docs) {
            const data = docSnap.data()
            const isPaid = data.subscriptionStatus === "active" || data.subscriptionStatus === "paid"
            const isAdmin = data.role === "admin" || data.role === "super_admin"

            if (!isPaid && !isAdmin) {
                batch.update(docSnap.ref, {
                    subscriptionStatus: "trial",
                    trialStart: serverTimestamp(),
                    trialEnd: Timestamp.fromDate(trialEnd),
                    isSubscribed: false,
                    trialFeedbackCompleted: false,
                    updatedAt: serverTimestamp(),

                    // Legacy fallbacks
                    trialStartDate: now.toISOString(),
                    trialEndDate: trialEnd.toISOString(),
                })

                totalCount++
                operationsInBatch++

                // Firestore batch limit is 500 operations
                if (operationsInBatch === 500) {
                    await batch.commit()
                    batch = writeBatch(db)
                    operationsInBatch = 0
                }
            }
        }

        if (operationsInBatch > 0) {
            await batch.commit()
        }

        console.log(`Successfully reset trials for ${totalCount} users.`)
        return { count: totalCount }
    } catch (error) {
        console.error("Error resetting trials:", error)
        throw error
    }
}
