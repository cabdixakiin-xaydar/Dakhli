"use client"

import { motion, AnimatePresence } from "framer-motion"
import { AlertCircle, X, ShieldAlert } from "lucide-react"

interface FriendlyErrorPopupProps {
    error: string | null
    onClose: () => void
}

export function FriendlyErrorPopup({ error, onClose }: FriendlyErrorPopupProps) {
    if (!error) return null

    // Map common Firebase errors to friendly messages
    const getFriendlyMessage = (err: string) => {
        if (err.includes("auth/user-not-found") || err.includes("auth/wrong-password") || err.includes("auth/invalid-credential")) {
            return (
                <span>
                    Oops! We couldn't find a match for those details. Please double-check your email and password.
                    <br /><br />
                    <strong>New to Dakhli?</strong> If you haven't created an account yet, please <a href="/auth/register" className="text-primary underline font-bold">register here</a> first.
                </span>
            )
        }
        if (err.includes("auth/email-already-in-use")) {
            return "This email is already part of the Dakhli family! Try logging in or use a different email."
        }
        if (err.includes("auth/network-request-failed")) {
            return "Connection issues. Please check your internet and try again."
        }
        if (err.includes("auth/too-many-requests")) {
            return "Too many attempts. For your security, please wait a moment before trying again."
        }
        return "Something went wrong on our end. Please try again or contact support if the problem persists."
    }

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 20 }}
                    className="bg-card border-2 border-destructive/20 rounded-3xl p-8 max-w-md w-full shadow-2xl shadow-destructive/10 relative overflow-hidden"
                >
                    {/* Decorative warning icon background */}
                    <div className="absolute -top-10 -right-10 w-32 h-32 bg-destructive/5 rounded-full blur-2xl" />

                    <div className="relative text-center">
                        <div className="w-16 h-16 bg-destructive/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
                            <ShieldAlert className="w-8 h-8 text-destructive" />
                        </div>

                        <h2 className="text-xl font-extrabold text-foreground mb-3 uppercase tracking-tight">Security Alert</h2>
                        <p className="text-muted-foreground leading-relaxed mb-8">
                            {getFriendlyMessage(error)}
                        </p>

                        <button
                            onClick={onClose}
                            className="w-full py-4 bg-muted hover:bg-muted/80 text-foreground rounded-2xl font-bold transition-all border border-border"
                        >
                            Got it, thanks
                        </button>
                    </div>

                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 p-2 text-muted-foreground hover:text-foreground transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </motion.div>
            </div>
        </AnimatePresence>
    )
}
