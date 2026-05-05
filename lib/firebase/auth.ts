import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    sendPasswordResetEmail,
    signInWithPopup,
    GoogleAuthProvider,
    type User,
} from "firebase/auth"
import { auth } from "./config"

import { getFunctions, httpsCallable } from "firebase/functions"
import { signInWithCustomToken } from "firebase/auth"

/**
 * Send OTP via Cloud Function
 */
export async function sendOTP(email: string): Promise<void> {
    const functions = getFunctions(auth.app)
    const sendOtpFn = httpsCallable(functions, 'sendOtp')
    await sendOtpFn({ email })
}

/**
 * Verify OTP via Cloud Function
 */
export async function verifyOTP(email: string, otp: string): Promise<boolean> {
    const functions = getFunctions(auth.app)
    const verifyOtpFn = httpsCallable(functions, 'verifyOtp')

    try {
        const result = await verifyOtpFn({ email, code: otp }) as any
        const token = result.data.token

        if (token) {
            await signInWithCustomToken(auth, token)
            return true
        }
        return false
    } catch (error) {
        console.error("OTP Verification failed", error)
        throw error
    }
}

/**
 * Register a new user with email and password
 */
export async function registerWithEmail(email: string, password: string): Promise<User> {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password)
    return userCredential.user
}

/**
 * Sign in existing user with email and password
 */
export async function loginWithEmail(email: string, password: string): Promise<User> {
    const userCredential = await signInWithEmailAndPassword(auth, email, password)
    return userCredential.user
}

/**
 * Sign in with Google
 */
export async function loginWithGoogle(): Promise<User> {
    const provider = new GoogleAuthProvider()
    const userCredential = await signInWithPopup(auth, provider)
    return userCredential.user
}

/**
 * Send password reset email
 */
export async function resetPassword(email: string): Promise<void> {
    await sendPasswordResetEmail(auth, email)
}

/**
 * Sign out current user
 */
export async function logoutUser(): Promise<void> {
    await signOut(auth)
}

/**
 * Get current authenticated user
 */
export function getCurrentUser(): User | null {
    return auth.currentUser
}

/**
 * Listen to authentication state changes
 */
export function onAuthChange(callback: (user: User | null) => void): () => void {
    // Demo Mode Bypass Removed for Production
    if (auth.app.options.apiKey?.includes("REPLACE_ME")) {
        console.error("Dakhli: Firebase keys are missing or placeholders. Auth will not work.")
    }

    return onAuthStateChanged(auth, callback)
}

/**
 * Get user ID token for API calls
 */
export async function getUserToken(): Promise<string | null> {
    const user = getCurrentUser()
    if (!user) return null
    return user.getIdToken()
}
