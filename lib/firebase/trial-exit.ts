import { db } from "./config"
import { collection, addDoc, doc, updateDoc, Timestamp } from "firebase/firestore"
import type { TrialExitData } from "@/components/trial-exit-checklist"

/**
 * Save trial exit feedback to Firestore
 */
export async function saveTrialExitFeedback(data: TrialExitData): Promise<void> {
    try {
        const feedbackRef = collection(db, "trialExitFeedback")
        await addDoc(feedbackRef, {
            ...data,
            completedAt: Timestamp.fromDate(new Date(data.completedAt)),
            convertedToPaid: data.worthSubscription === "Absolutely worth it! 💚",
            subscriptionDate: null, // Will be updated when they actually subscribe
        })
    } catch (error) {
        console.error("Error saving trial exit feedback:", error)
        throw error
    }
}

/**
 * Update trial exit feedback when user subscribes
 */
export async function updateTrialExitConversion(
    userId: string,
    subscribed: boolean
): Promise<void> {
    try {
        // Find the user's exit feedback document
        // Note: In production, you'd want to query by userId
        // For now, we'll update the user profile with conversion status
        const userRef = doc(db, "users", userId)
        await updateDoc(userRef, {
            convertedFromTrial: subscribed,
            conversionDate: subscribed ? Timestamp.now() : null,
        })
    } catch (error) {
        console.error("Error updating trial conversion:", error)
        throw error
    }
}
