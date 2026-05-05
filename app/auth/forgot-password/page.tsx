"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { Mail, ArrowRight, Loader2, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { resetPassword } from "@/lib/firebase/auth"
import { toast } from "sonner"
import Link from "next/link"

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState("")
    const [isLoading, setIsLoading] = useState(false)
    const [emailSent, setEmailSent] = useState(false)
    const router = useRouter()

    const handleResetPassword = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!email || !email.includes("@")) {
            toast.error("Please enter a valid email address")
            return
        }

        setIsLoading(true)
        try {
            await resetPassword(email)
            setEmailSent(true)
            toast.success("Reset link sent!", {
                description: `Check your email at ${email}`,
            })
        } catch (error: any) {
            console.error("Reset password error:", error)
            toast.error("Failed to send reset link", {
                description: error.message || "Please try again.",
            })
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 md:p-6">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-md"
            >
                {/* Logo/Brand */}
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-bold text-primary mb-2">Dakhli</h1>
                    <p className="text-muted-foreground">Track Every Shilling</p>
                </div>

                {/* Forgot Password Form */}
                <div className="bg-card border border-border rounded-3xl p-6 md:p-8 shadow-lg">
                    <Link
                        href="/auth/login"
                        className="flex items-center text-muted-foreground hover:text-foreground mb-6 transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back to login
                    </Link>

                    {!emailSent ? (
                        <>
                            <h2 className="text-2xl font-bold text-foreground mb-2">Forgot Password?</h2>
                            <p className="text-muted-foreground mb-6">
                                No worries! Enter your email and we'll send you a reset link.
                            </p>

                            <form onSubmit={handleResetPassword} className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-foreground">Email Address</label>
                                    <div className="relative">
                                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                                        <Input
                                            type="email"
                                            placeholder="name@example.com"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            className="pl-12 py-6 bg-muted border-border rounded-2xl text-base"
                                            disabled={isLoading}
                                            required
                                        />
                                    </div>
                                </div>

                                <Button
                                    type="submit"
                                    disabled={isLoading}
                                    className="w-full py-6 rounded-2xl text-base font-semibold"
                                >
                                    {isLoading ? (
                                        <>
                                            <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                                            Sending...
                                        </>
                                    ) : (
                                        <>
                                            Send Reset Link
                                            <ArrowRight className="w-5 h-5 ml-2" />
                                        </>
                                    )}
                                </Button>
                            </form>
                        </>
                    ) : (
                        <div className="text-center">
                            <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-6">
                                <Mail className="w-8 h-8 text-primary" />
                            </div>
                            <h2 className="text-2xl font-bold text-foreground mb-2">Check Your Email</h2>
                            <p className="text-muted-foreground mb-6">
                                We've sent a password reset link to <span className="text-foreground font-medium">{email}</span>
                            </p>
                            <p className="text-sm text-muted-foreground mb-6">
                                Didn't receive it? Check your spam folder or{" "}
                                <button
                                    onClick={() => setEmailSent(false)}
                                    className="text-primary font-medium hover:underline"
                                >
                                    try again
                                </button>
                            </p>
                            <Button
                                onClick={() => router.push("/auth/login")}
                                variant="outline"
                                className="w-full py-6 rounded-2xl text-base font-semibold"
                            >
                                Back to Login
                            </Button>
                        </div>
                    )}
                </div>
            </motion.div>
        </div>
    )
}
