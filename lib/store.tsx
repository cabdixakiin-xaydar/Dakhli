"use client"

import { createContext, useContext, useState, useEffect, useMemo, type ReactNode } from "react"
import { onAuthChange, getCurrentUser } from "@/lib/firebase/auth"
import {
  subscribeToUserProfile,
  subscribeToTransactions,
  subscribeToDues,
  subscribeToSavingsGoals,
  addTransaction as addTransactionToFirestore,
  updateTransaction as updateTransactionInFirestore,
  addDue as addDueToFirestore,
  deleteDue as deleteDueFromFirestore,
  updateDue as updateDueInFirestore,
  addSavingsGoal as addSavingsGoalToFirestore,
  updateSavingsGoal as updateSavingsGoalInFirestore,
  createUserProfile,
  updateUserProfile as updateUserProfileInFirestore,
} from "@/lib/firebase/firestore"
import { auth } from "@/lib/firebase/config"
import type { UserProfile as FirestoreUserProfile } from "@/lib/firebase/types"

const isDemoMode = () => false // Explicitly disable demo mode for production

export interface Transaction {
  id: string
  client: string
  amount: number
  type: "income" | "expense"
  status: "paid" | "partial" | "due"
  bucket?: "needs" | "savings" | "lifestyle"
  date: string
  category?: string
  context?: string
  paymentMethod?: string
  by?: string
  savingsGoalId?: string
}

export interface Due {
  id: string
  client: string
  amount: number
  dueDate: string
  status: "pending" | "overdue" | "reminded"
  daysLeft: number
  avatar?: string
  phone?: string
  bucket?: "needs" | "savings" | "lifestyle"
  type: "owed_to_me" | "i_owe"
}

export interface SavingsGoal {
  id: string
  title: string
  target: number
  current: number
  deadline: string
  monthlyTarget: number
  emoji: string
  image?: string
}

export interface Partner {
  id: number
  phone: string
  name: string
  status: "pending" | "accepted"
  invitedAt: string
  avatar?: string
  contribution?: number
}

export interface UserProfile {
  userId: string
  name: string
  hustle: string
  profession?: string
  email?: string
  currency: "USD" | "KES" | "TZS" | "UGX" | "ETB" | "SOS" | "RWF"
  plan: "pro"
  planExpiresAt?: string
  spendingLimit: number
  phone?: string
  targetIncome: number // Monthly target income
  profileImage?: string // Profile image URL
  businessLogo?: string // Business logo for invoices/receipts
  avatar?: string // Fallback avatar identifier
  role: "user" | "admin" | "super_admin"
  // Trial & Monetization fields
  subscriptionStatus?: 'trial' | 'active' | 'paid' | 'expired' | 'cancelled'
  trialStartDate?: string
  trialEndDate?: string
  paidAt?: string
  paymentConfirmationStatus?: 'pending' | 'approved' | 'rejected'
  paymentConfirmationRequestedAt?: string
  paymentSenderName?: string
  paymentSenderPhone?: string
  nextBillingDate?: string
  paymentWarningSent?: boolean
  budgetConfig: {
    needs: number
    savings: number
    lifestyle: number
  }
  trialFeedbackCompleted?: boolean
  performanceCardDismissed?: boolean
}

export interface QuickAddCategory {
  id: string
  name: string
  icon: string
  color: string
}

interface AppState {
  transactions: Transaction[]
  dues: Due[]
  savingsGoals: SavingsGoal[]
  partners: Partner[]
  profile: UserProfile
  totalIncome: number
  totalExpenses: number
  isOnboarded: boolean
  isLoggedIn: boolean
  isLoading: boolean
  userId: string | null
  dateFilter: { from: Date | null; to: Date | null }
  filteredTransactions: Transaction[]
  addTransaction: (tx: Omit<Transaction, "id">) => Promise<void>
  updateTransaction: (id: string, updates: Partial<Transaction>) => Promise<void>
  addDue: (due: Omit<Due, "id">) => Promise<void>
  removeDue: (id: string) => Promise<void>
  updateDueStatus: (id: string, status: Due["status"]) => Promise<void>
  updateDue: (id: string, updates: Partial<Due>) => Promise<void>
  addSavingsGoal: (goal: Omit<SavingsGoal, "id">) => Promise<void>
  updateSavingsGoal: (id: string, amount: number) => Promise<void>
  editSavingsGoal: (id: string, updates: Partial<SavingsGoal>) => Promise<void>
  addPartner: (phone: string, name: string) => void
  removePartner: (id: number) => void
  updatePartnerStatus: (id: number, status: Partner["status"]) => void
  updateProfile: (profile: Partial<UserProfile>) => Promise<void>
  setOnboarded: (value: boolean) => void
  upgradePlan: (plan: "pro" | "partner") => Promise<void>
  login: (userId: string) => void
  logout: () => void
  budgetStats: {
    needs: { allocated: number; used: number; remaining: number; percentage: number }
    savings: { allocated: number; used: number; remaining: number; percentage: number }
    lifestyle: { allocated: number; used: number; remaining: number; percentage: number }
  }
  setDateFilter: (from: Date | null, to: Date | null) => void
}

const initialProfile: UserProfile = {
  userId: "",
  name: "Freelancer",
  hustle: "Creative",
  currency: "USD",
  plan: "pro",
  spendingLimit: 2000,
  targetIncome: 0,
  role: "user",
  trialFeedbackCompleted: false,
  budgetConfig: {
    needs: 60,
    savings: 20,
    lifestyle: 20,
  },
}

const AppContext = createContext<AppState | undefined>(undefined)

export function AppProvider({ children }: { children: ReactNode }) {
  const [userId, setUserId] = useState<string | null>(null)
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [dues, setDues] = useState<Due[]>([])
  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>([])
  const [partners, setPartners] = useState<Partner[]>([])
  const [profile, setProfile] = useState<UserProfile>(initialProfile)
  const [isOnboarded, setIsOnboarded] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [dateFilter, setDateFilterState] = useState<{ from: Date | null; to: Date | null }>({ from: null, to: null })

  // Filter transactions based on date range
  const filteredTransactions = useMemo(() => {
    if (!dateFilter.from && !dateFilter.to) {
      return transactions
    }

    return transactions.filter((tx) => {
      // Safe parsing: if it's just YYYY-MM-DD, append T00:00:00 to treat it as local midnight
      const txDate = tx.date.includes('T') ? new Date(tx.date) : new Date(tx.date + 'T00:00:00')

      if (dateFilter.from && txDate < dateFilter.from) return false
      if (dateFilter.to && txDate > dateFilter.to) return false

      return true
    })
  }, [transactions, dateFilter])

  // Listen to authentication state changes
  useEffect(() => {
    const unsubscribe = onAuthChange((user) => {
      if (user) {
        setUserId(user.uid)
        setIsLoggedIn(true)
        console.log("Dakhli Auth: User logged in", user.uid)
      } else {
        setUserId(null)
        setIsLoggedIn(false)
        setIsOnboarded(false)
        setTransactions([])
        setDues([])
        setSavingsGoals([])
        setProfile(initialProfile)
        setIsLoading(false) // Done loading if logged out
      }
    })

    return () => unsubscribe()
  }, [])


  // Subscribe to user profile
  useEffect(() => {
    if (!userId || isDemoMode()) return

    const unsubscribe = subscribeToUserProfile(userId, (data) => {
      if (data) {
        const safeIso = (date: any) => {
          if (!date) return undefined
          const d = (date && typeof date === 'object' && 'toDate' in date) 
            ? (date as any).toDate() 
            : (date && typeof date === 'object' && date.seconds !== undefined)
              ? new Date(date.seconds * 1000)
              : new Date(date)
          return isNaN(d.getTime()) ? undefined : d.toISOString()
        }

        setProfile({
          userId: data.userId || userId,
          name: data.name || "Freelancer",
          hustle: data.hustle || "Creative",
          profession: data.profession || data.hustle || "Creative",
          email: data.email,
          phone: data.phone,
          currency: data.currency || "USD",
          plan: "pro",
          spendingLimit: data.spendingLimit || 2000,
          targetIncome: data.targetIncome || 0,
          profileImage: data.profileImage,
          businessLogo: (data as any).businessLogo,
          avatar: data.avatar,
          subscriptionStatus: (data.subscriptionStatus as any) || "trial",
          createdAt: data.createdAt ? safeIso(data.createdAt) : undefined,
          updatedAt: data.updatedAt ? safeIso(data.updatedAt) : undefined,
          trialStartDate: data.trialStartDate ? safeIso(data.trialStartDate) : (data as any).trialStart ? safeIso((data as any).trialStart) : undefined,
          trialEndDate: data.trialEndDate ? safeIso(data.trialEndDate) : (data as any).trialEnd ? safeIso((data as any).trialEnd) : undefined,
          subscriptionStart: data.subscriptionStart ? safeIso(data.subscriptionStart) : undefined,
          subscriptionEnd: data.subscriptionEnd ? safeIso(data.subscriptionEnd) : undefined,
          paidAt: data.subscriptionStart ? safeIso(data.subscriptionStart) : (data as any).paidAt ? safeIso((data as any).paidAt) : undefined,
          nextBillingDate: data.subscriptionEnd ? safeIso(data.subscriptionEnd) : (data as any).nextBillingDate ? safeIso((data as any).nextBillingDate) : undefined,
          budgetConfig: data.budgetConfig || initialProfile.budgetConfig,
          trialFeedbackCompleted: data.trialFeedbackCompleted || false,
          performanceCardDismissed: data.performanceCardDismissed || false,
          role: data.email === "abdifatahmohamudabdi1@gmail.com" ? "super_admin" : ((data as any).role || "user"),
        })
        setIsOnboarded(true) // Ensure wizard is bypassed
        setIsLoading(false)
      } else {
        console.warn("Dakhli Store: No profile found for user, but skipping onboarding wizard.")
        setIsOnboarded(true)
        setIsLoading(false)
      }
    })

    return () => unsubscribe()
  }, [userId])

  // Subscribe to transactions
  useEffect(() => {
    if (!profile.userId || !isOnboarded) return

    const unsubscribe = subscribeToTransactions(profile.userId, (firestoreTransactions) => {
      setTransactions(
        firestoreTransactions.map((tx) => ({
          id: tx.id,
          client: tx.client,
          amount: tx.amount,
          type: tx.type,
          status: tx.status,
          bucket: tx.bucket,
          date: tx.date,
          category: tx.category,
          context: tx.context,
          by: tx.by,
          savingsGoalId: tx.savingsGoalId,
          paymentMethod: tx.paymentMethod,
        })),
      )
    })

    return () => unsubscribe()
  }, [userId, isOnboarded])

  // Subscribe to dues
  useEffect(() => {
    if (!profile.userId || !isOnboarded) return

    const unsubscribe = subscribeToDues(profile.userId, (firestoreDues) => {
      setDues(
        firestoreDues.map((due) => ({
          id: due.id,
          client: due.client,
          amount: due.amount,
          dueDate: due.dueDate,
          status: due.status,
          daysLeft: due.daysLeft,
          avatar: due.avatar,
          bucket: due.bucket,
          type: due.type,
        })),
      )
    })

    return () => unsubscribe()
  }, [userId, isOnboarded])

  // Subscribe to savings goals
  useEffect(() => {
    if (!profile.userId || !isOnboarded) return

    const unsubscribe = subscribeToSavingsGoals(profile.userId, (firestoreGoals) => {
      setSavingsGoals(
        firestoreGoals.map((goal) => ({
          id: goal.id,
          title: goal.title,
          target: goal.target,
          current: goal.current,
          deadline: goal.deadline,
          monthlyTarget: goal.monthlyTarget,
          emoji: goal.emoji,
          image: goal.image,
        })),
      )
    })

    return () => unsubscribe()
  }, [userId, isOnboarded])

  const totalIncome = useMemo(() => filteredTransactions.filter((tx) => tx.type === "income").reduce((sum, tx) => sum + tx.amount, 0), [filteredTransactions])
  const totalExpenses = useMemo(() => filteredTransactions.filter((tx) => tx.type === "expense").reduce((sum, tx) => sum + tx.amount, 0), [filteredTransactions])

  const addTransaction = async (tx: Omit<Transaction, "id">) => {
    if (!userId) return

    // Demo Mode Detection (REMOVED)

    // Success popup fix: Await the Firestore call
    try {
      if (tx.type === "income" && tx.status === "paid") {
        // Enforce 60/20/20 Logic on Income
        const config = profile.budgetConfig
        const needsAlloc = (tx.amount * config.needs) / 100
        const savingsAlloc = (tx.amount * config.savings) / 100
        const lifestyleAlloc = (tx.amount * config.lifestyle) / 100

        console.log(`Dakhli Logic: Allocated ${tx.amount} -> Needs: ${needsAlloc}, Savings: ${savingsAlloc}, Lifestyle: ${lifestyleAlloc}`)
      }

      await addTransactionToFirestore(userId, tx)
    } catch (error) {
      console.error("Error adding transaction:", error)
      throw error // Propagate to form for error handling
    }
  }

  const updateTransaction = async (id: string, updates: Partial<Transaction>) => {
    if (!userId) return
    try {
      const oldTx = transactions.find((tx) => tx.id === id)
      const oldGoalId = oldTx?.savingsGoalId
      const newGoalId = updates.savingsGoalId ?? oldGoalId

      await updateTransactionInFirestore(userId, id, updates)

      // Recalculate savings goal totals from transaction values so the latest edit always wins.
      if (!oldTx || (!oldGoalId && !newGoalId)) return

      const recalculateGoalCurrent = async (goalId: string) => {
        const goal = savingsGoals.find((g) => g.id === goalId)
        if (!goal) return

        const nextTransactions = transactions.map((tx) => (tx.id === id ? { ...tx, ...updates } : tx))
        const totalForGoal = nextTransactions
          .filter((tx) => tx.savingsGoalId === goalId && tx.type === "expense")
          .reduce((sum, tx) => sum + tx.amount, 0)

        await updateSavingsGoalInFirestore(userId, goalId, {
          current: Math.min(goal.target, Math.max(0, totalForGoal)),
        })
      }

      if (oldGoalId && newGoalId && oldGoalId !== newGoalId) {
        await recalculateGoalCurrent(oldGoalId)
        await recalculateGoalCurrent(newGoalId)
        return
      }

      if (newGoalId) {
        await recalculateGoalCurrent(newGoalId)
      }
    } catch (error) {
      console.error("Error updating transaction:", error)
      throw error
    }
  }

  const addDue = async (due: Omit<Due, "id">) => {
    if (!userId) return

    // Demo Mode Detection (REMOVED)

    try {
      await addDueToFirestore(userId, due)
    } catch (error) {
      console.error("Error adding due:", error)
      throw error
    }
  }

  const budgetStats = useMemo(() => {
    const income = totalIncome
    const config = profile.budgetConfig

    const stats = {
      needs: { allocated: (income * config.needs) / 100, used: 0, remaining: 0, percentage: 0 },
      savings: { allocated: (income * config.savings) / 100, used: 0, remaining: 0, percentage: 0 },
      lifestyle: { allocated: (income * config.lifestyle) / 100, used: 0, remaining: 0, percentage: 0 },
    }

    // Sum from transactions
    transactions.forEach((tx) => {
      if (tx.type === "expense" && tx.bucket) {
        stats[tx.bucket].used += tx.amount
      }
    })

    // Calculate remaining and percentage
    Object.keys(stats).forEach((key) => {
      const k = key as keyof typeof stats
      stats[k].remaining = stats[k].allocated - stats[k].used
      stats[k].percentage = stats[k].allocated > 0 ? (stats[k].used / stats[k].allocated) * 100 : 0
    })

    return stats
  }, [totalIncome, transactions, dues, profile.budgetConfig])

  const removeDue = async (id: string) => {
    if (!userId) return
    await deleteDueFromFirestore(userId, id)
  }

  const updateDueStatus = async (id: string, status: Due["status"]) => {
    if (!userId) return
    await updateDueInFirestore(userId, id, { status })
  }

  const updateDue = async (id: string, updates: Partial<Due>) => {
    if (!userId) return
    await updateDueInFirestore(userId, id, updates)
  }

  const addSavingsGoal = async (goal: Omit<SavingsGoal, "id">) => {
    if (!userId) return
    await addSavingsGoalToFirestore(userId, goal)
  }

  const updateSavingsGoal = async (id: string, amount: number) => {
    if (!userId) return
    const goal = savingsGoals.find((g) => g.id === id)
    if (!goal) return
    const newCurrent = Math.min(goal.current + amount, goal.target)
    await updateSavingsGoalInFirestore(userId, id, { current: newCurrent })
  }

  const editSavingsGoal = async (id: string, updates: Partial<SavingsGoal>) => {
    if (!userId) return
    await updateSavingsGoalInFirestore(userId, id, updates)
  }

  const addPartner = (phone: string, name: string) => {
    setPartners((prev) => [...prev, { id: Date.now(), phone, name, status: "pending", invitedAt: "Just now" }])
  }

  const removePartner = (id: number) => {
    setPartners((prev) => prev.filter((p) => p.id !== id))
  }

  const updatePartnerStatus = (id: number, status: Partner["status"]) => {
    setPartners((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)))
  }

  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!userId) return

    // Demo Mode Detection (REMOVED)

    // If this is the first time setting profile (onboarding), create it
    if (!isOnboarded) {
      await createUserProfile(userId, {
        name: updates.name || profile.name,
        hustle: updates.hustle || profile.hustle,
        profession: updates.profession || profile.profession || "",
        currency: updates.currency || profile.currency,
        subscriptionPlan: (updates.plan as any) || profile.plan,
        subscriptionEnd: updates.planExpiresAt || profile.planExpiresAt || null,
        spendingLimit: updates.spendingLimit || profile.spendingLimit,
        profileImage: updates.profileImage || profile.profileImage,
        avatar: updates.avatar || profile.avatar,
        targetIncome: updates.targetIncome || profile.targetIncome || 0,
        budgetConfig: updates.budgetConfig || profile.budgetConfig,
      } as any)
    } else {
      // Filter out fields that might cause type mismatches with Firebase types if necessary
      // But for now, just pass the updates
      await updateUserProfileInFirestore(userId, updates as any)
    }
  }

  const setOnboardedValue = (value: boolean) => {
    setIsOnboarded(value)
  }

  const upgradePlan = async () => {
    if (!userId) return
    const nextBilling = new Date()
    nextBilling.setDate(nextBilling.getDate() + 30) // 30-day renewal cycle
    await updateUserProfileInFirestore(userId, {
      subscriptionPlan: "pro",
      subscriptionStatus: "active",
      subscriptionStart: new Date().toISOString(),
      subscriptionEnd: nextBilling.toISOString(),
      isSubscribed: true,
      
      // Keep legacy fields populated on writes for smooth UI transition
      plan: "pro",
      paidAt: new Date().toISOString(),
      nextBillingDate: nextBilling.toISOString(),
      planExpiresAt: nextBilling.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
    } as any)
  }

  const login = (uid: string) => {
    setUserId(uid)
    setIsLoggedIn(true)
  }

  const logout = async () => {
    try {
      // Import logoutUser from auth
      const { logoutUser } = await import("@/lib/firebase/auth")

      // Sign out from Firebase
      await logoutUser()

      // Clear local state
      setUserId(null)
      setIsLoggedIn(false)
      setIsOnboarded(false)
      setTransactions([])
      setDues([])
      setSavingsGoals([])
      setProfile(initialProfile)

      // Clear any cached data in storage
      if (typeof window !== "undefined") {
        localStorage.clear()
        sessionStorage.clear()

        // Force a page reload/redirect to login to ensure clean state
        window.location.href = "/auth/login"
      }
    } catch (error) {
      console.error("Logout error:", error)
      // Still clear local state even if Firebase logout fails
      setUserId(null)
      setIsLoggedIn(false)
      setIsOnboarded(false)
      if (typeof window !== "undefined") {
        window.location.href = "/auth/login"
      }
    }
  }

  const setDateFilter = (from: Date | null, to: Date | null) => {
    setDateFilterState({ from, to })
  }

  return (
    <AppContext.Provider
      value={{
        transactions,
        dues,
        savingsGoals,
        partners,
        profile,
        totalIncome,
        totalExpenses,
        isOnboarded,
        isLoggedIn,
        isLoading,
        userId,
        dateFilter,
        filteredTransactions,
        addTransaction,
        updateTransaction,
        addDue,
        removeDue,
        updateDueStatus,
        updateDue,
        addSavingsGoal,
        updateSavingsGoal,
        editSavingsGoal,
        addPartner,
        removePartner,
        updatePartnerStatus,
        updateProfile,
        setOnboarded: setOnboardedValue,
        upgradePlan,
        login,
        logout,
        budgetStats,
        setDateFilter,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useAppState() {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error("useAppState must be used within AppProvider")
  }
  return context
}
