import {
    collection,
    doc,
    getDoc,
    getDocs,
    setDoc,
    addDoc,
    updateDoc,
    deleteDoc,
    query,
    where,
    orderBy,
    limit,
    onSnapshot,
    type Unsubscribe,
    serverTimestamp,
    Timestamp,
} from "firebase/firestore"
import { db, auth } from "./config"
import type {
    UserProfile,
    Transaction,
    Due,
    SavingsGoal,
    Project,
    Partner,
    Reminder,
    AIInsight,
    QuickAddCategory,
} from "./types"

// Helper to convert Firestore timestamp to Date
function timestampToDate(timestamp: any): Date {
    if (!timestamp) return new Date()
    if (timestamp instanceof Timestamp) {
        return timestamp.toDate()
    }
    if (typeof timestamp === 'object' && timestamp.seconds !== undefined) {
        // Fallback for cases where it's a plain object representation of a Timestamp
        return new Date(timestamp.seconds * 1000)
    }
    const d = new Date(timestamp)
    return isNaN(d.getTime()) ? new Date() : d
}

// ==================== USER PROFILE ====================

export async function createUserProfile(userId: string, profile: Partial<UserProfile>): Promise<void> {
    const userRef = doc(db, "users", userId)

    // Initialize 7-day trial for new users
    const now = new Date()
    const trialEnd = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)

    await setDoc(userRef, {
        ...profile,
        userId,
        // System Auth & Lifecycle Fields
        subscriptionStatus: "trial",
        subscriptionPlan: null,
        isSubscribed: false,
        trialStart: serverTimestamp(),
        trialEnd: Timestamp.fromDate(trialEnd),
        subscriptionStart: null,
        subscriptionEnd: null,

        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        lastLogin: serverTimestamp(),
    })
}

export async function getUserProfile(userId: string): Promise<UserProfile | null> {
    const userRef = doc(db, "users", userId)
    const docSnap = await getDoc(userRef)

    if (!docSnap.exists()) {
        // Fallback to legacy structure if flat doesn't exist yet
        const legacyRef = doc(db, "users", userId, "profile", "data")
        const legacySnap = await getDoc(legacyRef)
        if (!legacySnap.exists()) return null

        const data = legacySnap.data()
        return {
            ...data,
            createdAt: timestampToDate(data.createdAt),
            updatedAt: timestampToDate(data.updatedAt),
            lastLogin: data.lastLogin ? timestampToDate(data.lastLogin) : new Date(),
        } as UserProfile
    }

    const data = docSnap.data()
    return {
        ...data,
        createdAt: timestampToDate(data.createdAt),
        updatedAt: timestampToDate(data.updatedAt),
        lastLogin: data.lastLogin ? timestampToDate(data.lastLogin) : new Date(),
        trialStart: data.trialStart ? timestampToDate(data.trialStart) : new Date(),
        trialEnd: data.trialEnd ? timestampToDate(data.trialEnd) : new Date(),
        subscriptionStart: data.subscriptionStart ? timestampToDate(data.subscriptionStart) : null,
        subscriptionEnd: data.subscriptionEnd ? timestampToDate(data.subscriptionEnd) : null,
    } as UserProfile
}

export async function updateUserProfile(userId: string, updates: Partial<UserProfile>): Promise<void> {
    const userRef = doc(db, "users", userId)
    const docSnap = await getDoc(userRef)

    // Ensure we're updating the correct location based on whether they've been migrated
    const refToUpdate = docSnap.exists() ? userRef : doc(db, "users", userId, "profile", "data")

    await updateDoc(refToUpdate, {
        ...updates,
        updatedAt: serverTimestamp(),
    })
}

export async function trackLogin(userId: string): Promise<void> {
    const userRef = doc(db, "users", userId)
    const docSnap = await getDoc(userRef)

    const refToUpdate = docSnap.exists() ? userRef : doc(db, "users", userId, "profile", "data")
    const legacySnap = docSnap.exists() ? null : await getDoc(refToUpdate)

    const user = auth.currentUser

    if (docSnap.exists() || legacySnap?.exists()) {
        const data = docSnap.exists() ? docSnap.data() : legacySnap?.data()
        const updates: any = {
            lastLogin: serverTimestamp(),
            updatedAt: serverTimestamp(),
        }

        // Auto-promote specific admin email
        if (data?.email === "abdifatahmohamudabdi1@gmail.com" || user?.email === "abdifatahmohamudabdi1@gmail.com") {
            updates.role = "super_admin"
            updates.subscriptionStatus = "active"
            updates.subscriptionPlan = "pro"
            updates.isSubscribed = true
        }

        await updateDoc(refToUpdate, updates)

        // Also ensure they are in the admins collection if they are the admin
        if (updates.role === "super_admin") {
            const adminRef = doc(db, "admins", userId)
            await setDoc(adminRef, {
                email: "abdifatahmohamudabdi1@gmail.com",
                level: "super_admin",
                grantedAt: serverTimestamp()
            }, { merge: true })
        }
    } else if (user?.email === "abdifatahmohamudabdi1@gmail.com") {
        // Create profile from scratch for admin if missing
        const trialEnd = new Date()
        trialEnd.setDate(trialEnd.getDate() + 365)

        const adminProfile: Partial<UserProfile> = {
            userId,
            name: "Abdifatah Mohamud Abdi",
            email: user.email,
            role: "super_admin",
            subscriptionStatus: "active",
            subscriptionPlan: "pro",
            isSubscribed: true,
            trialStart: serverTimestamp() as any,
            trialEnd: Timestamp.fromDate(trialEnd) as any,
            createdAt: serverTimestamp() as any,
            updatedAt: serverTimestamp() as any,
            lastLogin: serverTimestamp() as any,
            currency: "USD",
            profession: "Administrator",
        }

        await setDoc(userRef, adminProfile)

        // Ensure they are in the admins collection
        const adminRef = doc(db, "admins", userId)
        await setDoc(adminRef, {
            email: user.email,
            level: "super_admin",
            grantedAt: serverTimestamp()
        })
    }
}

export function subscribeToUserProfile(userId: string, callback: (profile: UserProfile | null) => void): Unsubscribe {
    const userRef = doc(db, "users", userId)
    const legacyRef = doc(db, "users", userId, "profile", "data")
    
    let legacyUnsubscribe: Unsubscribe | null = null

    const mainUnsubscribe = onSnapshot(userRef, (docSnap) => {
        if (docSnap.exists()) {
            // If main doc exists, clear legacy listener if any
            if (legacyUnsubscribe) {
                legacyUnsubscribe()
                legacyUnsubscribe = null
            }
            const data = docSnap.data()
            callback({
                ...data,
                createdAt: timestampToDate(data.createdAt),
                updatedAt: timestampToDate(data.updatedAt),
                lastLogin: data.lastLogin ? timestampToDate(data.lastLogin) : new Date(),
                trialStart: data.trialStart ? timestampToDate(data.trialStart) : new Date(),
                trialEnd: data.trialEnd ? timestampToDate(data.trialEnd) : new Date(),
                subscriptionStart: data.subscriptionStart ? timestampToDate(data.subscriptionStart) : null,
                subscriptionEnd: data.subscriptionEnd ? timestampToDate(data.subscriptionEnd) : null,
            } as UserProfile)
        } else {
            // Main doc missing, try legacy path ONLY ONCE if not already listening
            if (!legacyUnsubscribe) {
                legacyUnsubscribe = onSnapshot(legacyRef, (legacyDoc) => {
                    if (!legacyDoc.exists()) {
                        callback(null)
                        return
                    }
                    const data = legacyDoc.data()
                    callback({
                        ...data,
                        createdAt: timestampToDate(data.createdAt),
                        updatedAt: timestampToDate(data.updatedAt),
                        lastLogin: data.lastLogin ? timestampToDate(data.lastLogin) : new Date(),
                        trialStart: data.trialStart ? timestampToDate(data.trialStart) : data.trialStartDate ? new Date(data.trialStartDate) : new Date(),
                        trialEnd: data.trialEnd ? timestampToDate(data.trialEnd) : data.trialEndDate ? new Date(data.trialEndDate) : new Date(),
                    } as UserProfile)
                })
            }
        }
    })

    return () => {
        mainUnsubscribe()
        if (legacyUnsubscribe) legacyUnsubscribe()
    }
}

// ==================== TRANSACTIONS ====================

export async function addTransaction(userId: string, transaction: Omit<Transaction, "id" | "userId" | "createdAt" | "updatedAt">): Promise<string> {
    const transactionsRef = collection(db, "users", userId, "transactions")
    const docRef = await addDoc(transactionsRef, {
        ...transaction,
        userId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    })
    return docRef.id
}

export async function getTransactions(userId: string, limitCount = 100): Promise<Transaction[]> {
    const transactionsRef = collection(db, "users", userId, "transactions")
    const q = query(transactionsRef, orderBy("createdAt", "desc"), limit(limitCount))
    const querySnapshot = await getDocs(q)

    return querySnapshot.docs.map((doc) => {
        const data = doc.data()
        return {
            ...data,
            id: doc.id,
            createdAt: timestampToDate(data.createdAt),
            updatedAt: timestampToDate(data.updatedAt),
        } as Transaction
    })
}

export function subscribeToTransactions(userId: string, callback: (transactions: Transaction[]) => void, limitCount = 100): Unsubscribe {
    const transactionsRef = collection(db, "users", userId, "transactions")
    const q = query(transactionsRef, orderBy("createdAt", "desc"), limit(limitCount))

    return onSnapshot(q, (querySnapshot) => {
        const transactions = querySnapshot.docs.map((doc) => {
            const data = doc.data()
            return {
                ...data,
                id: doc.id,
                createdAt: timestampToDate(data.createdAt),
                updatedAt: timestampToDate(data.updatedAt),
            } as Transaction
        })
        callback(transactions)
    })
}

export async function deleteTransaction(userId: string, transactionId: string): Promise<void> {
    const transactionRef = doc(db, "users", userId, "transactions", transactionId)
    await deleteDoc(transactionRef)
}

export async function updateTransaction(userId: string, transactionId: string, updates: Partial<Transaction>): Promise<void> {
    const transactionRef = doc(db, "users", userId, "transactions", transactionId)
    await updateDoc(transactionRef, {
        ...updates,
        updatedAt: serverTimestamp(),
    })
}

// ==================== DUES ====================

export async function addDue(userId: string, due: Omit<Due, "id" | "userId" | "createdAt" | "updatedAt">): Promise<string> {
    const duesRef = collection(db, "users", userId, "dues")
    const docRef = await addDoc(duesRef, {
        ...due,
        userId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    })
    return docRef.id
}

export async function getDues(userId: string): Promise<Due[]> {
    const duesRef = collection(db, "users", userId, "dues")
    const q = query(duesRef, orderBy("dueDate", "asc"))
    const querySnapshot = await getDocs(q)

    return querySnapshot.docs.map((doc) => {
        const data = doc.data()
        return {
            ...data,
            id: doc.id,
            createdAt: timestampToDate(data.createdAt),
            updatedAt: timestampToDate(data.updatedAt),
        } as Due
    })
}

export function subscribeToDues(userId: string, callback: (dues: Due[]) => void): Unsubscribe {
    const duesRef = collection(db, "users", userId, "dues")
    const q = query(duesRef, orderBy("dueDate", "asc"))

    return onSnapshot(q, (querySnapshot) => {
        const dues = querySnapshot.docs.map((doc) => {
            const data = doc.data()
            return {
                ...data,
                id: doc.id,
                createdAt: timestampToDate(data.createdAt),
                updatedAt: timestampToDate(data.updatedAt),
            } as Due
        })
        callback(dues)
    })
}

export async function updateDue(userId: string, dueId: string, updates: Partial<Due>): Promise<void> {
    const dueRef = doc(db, "users", userId, "dues", dueId)
    await updateDoc(dueRef, {
        ...updates,
        updatedAt: serverTimestamp(),
    })
}

export async function deleteDue(userId: string, dueId: string): Promise<void> {
    const dueRef = doc(db, "users", userId, "dues", dueId)
    await deleteDoc(dueRef)
}

// ==================== SAVINGS GOALS ====================

export async function addSavingsGoal(userId: string, goal: Omit<SavingsGoal, "id" | "userId" | "createdAt" | "updatedAt">): Promise<string> {
    const goalsRef = collection(db, "users", userId, "savings-goals")
    const docRef = await addDoc(goalsRef, {
        ...goal,
        userId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    })
    return docRef.id
}

export async function getSavingsGoals(userId: string): Promise<SavingsGoal[]> {
    const goalsRef = collection(db, "users", userId, "savings-goals")
    const querySnapshot = await getDocs(goalsRef)

    return querySnapshot.docs.map((doc) => {
        const data = doc.data()
        return {
            ...data,
            id: doc.id,
            createdAt: timestampToDate(data.createdAt),
            updatedAt: timestampToDate(data.updatedAt),
        } as SavingsGoal
    })
}

export function subscribeToSavingsGoals(userId: string, callback: (goals: SavingsGoal[]) => void): Unsubscribe {
    const goalsRef = collection(db, "users", userId, "savings-goals")

    return onSnapshot(goalsRef, (querySnapshot) => {
        const goals = querySnapshot.docs.map((doc) => {
            const data = doc.data()
            return {
                ...data,
                id: doc.id,
                createdAt: timestampToDate(data.createdAt),
                updatedAt: timestampToDate(data.updatedAt),
            } as SavingsGoal
        })
        callback(goals)
    })
}

export async function updateSavingsGoal(userId: string, goalId: string, updates: Partial<SavingsGoal>): Promise<void> {
    const goalRef = doc(db, "users", userId, "savings-goals", goalId)
    await updateDoc(goalRef, {
        ...updates,
        updatedAt: serverTimestamp(),
    })
}

export async function deleteSavingsGoal(userId: string, goalId: string): Promise<void> {
    const goalRef = doc(db, "users", userId, "savings-goals", goalId)
    await deleteDoc(goalRef)
}

// ==================== PROJECTS ====================

export async function addProject(userId: string, project: Omit<Project, "id" | "userId" | "createdAt" | "updatedAt">): Promise<string> {
    const projectsRef = collection(db, "users", userId, "projects")
    const docRef = await addDoc(projectsRef, {
        ...project,
        userId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    })
    return docRef.id
}

export async function getProjects(userId: string): Promise<Project[]> {
    const projectsRef = collection(db, "users", userId, "projects")
    const q = query(projectsRef, orderBy("createdAt", "desc"))
    const querySnapshot = await getDocs(q)

    return querySnapshot.docs.map((doc) => {
        const data = doc.data()
        return {
            ...data,
            id: doc.id,
            createdAt: timestampToDate(data.createdAt),
            updatedAt: timestampToDate(data.updatedAt),
        } as Project
    })
}

export async function updateProject(userId: string, projectId: string, updates: Partial<Project>): Promise<void> {
    const projectRef = doc(db, "users", userId, "projects", projectId)
    await updateDoc(projectRef, {
        ...updates,
        updatedAt: serverTimestamp(),
    })
}

// ==================== AI INSIGHTS ====================

export async function addAIInsight(userId: string, insight: Omit<AIInsight, "id" | "userId" | "createdAt">): Promise<string> {
    const insightsRef = collection(db, "users", userId, "ai-insights")
    const docRef = await addDoc(insightsRef, {
        ...insight,
        userId,
        createdAt: serverTimestamp(),
    })
    return docRef.id
}

export async function getRecentAIInsights(userId: string, limitCount = 10): Promise<AIInsight[]> {
    const insightsRef = collection(db, "users", userId, "ai-insights")
    const q = query(insightsRef, where("dismissed", "==", false), orderBy("createdAt", "desc"), limit(limitCount))
    const querySnapshot = await getDocs(q)

    return querySnapshot.docs.map((doc) => {
        const data = doc.data()
        return {
            ...data,
            id: doc.id,
            createdAt: timestampToDate(data.createdAt),
        } as AIInsight
    })
}

export async function dismissAIInsight(userId: string, insightId: string): Promise<void> {
    const insightRef = doc(db, "users", userId, "ai-insights", insightId)
    await updateDoc(insightRef, { dismissed: true })
}
