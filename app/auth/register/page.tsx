"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { Mail, ArrowRight, ArrowLeft, Loader2, User, Briefcase, Lock, Eye, EyeOff } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { registerWithEmail } from "@/lib/firebase/auth"
import { createUserProfile } from "@/lib/firebase/firestore"
import { toast } from "sonner"
import Link from "next/link"
import { FriendlyErrorPopup } from "@/components/friendly-error-popup"

export default function RegisterPage() {
    const [email, setEmail] = useState("")
    const [name, setName] = useState("")
    const [profession, setProfession] = useState("")
    const [password, setPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")
    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const router = useRouter()

    const getPasswordStrength = () => {
        if (password.length === 0) return { label: "", color: "" }
        if (password.length < 6) return { label: "Weak", color: "text-red-500" }
        if (password.length < 10) return { label: "Good", color: "text-yellow-500" }
        return { label: "Strong", color: "text-green-500" }
    }

    const validateForm = () => {
        if (!email || !email.includes("@")) {
            toast.error("Please enter a valid email address")
            return false
        }

        if (!name || name.trim().length < 2) {
            toast.error("Please enter your name")
            return false
        }

        if (!profession || profession.trim().length < 2) {
            toast.error("Please enter your profession")
            return false
        }

        if (password.length < 8) {
            toast.error("Password must be at least 8 characters long")
            return false
        }

        if (password !== confirmPassword) {
            toast.error("Passwords don't match")
            return false
        }

        return true
    }

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!validateForm()) return

        setIsLoading(true)
        try {
            // Create Firebase Auth user
            const user = await registerWithEmail(email, password)

            // Create user profile in Firestore
            await createUserProfile(user.uid, {
                name: name.trim(),
                hustle: profession.trim(),
                profession: profession.trim(),
                email: email.trim(),
                currency: "USD",
                subscriptionPlan: "pro",
                spendingLimit: 50000,
                role: "user",
            })

            toast.success("Account created successfully!", {
                description: "Redirecting to your dashboard...",
            })

            // Redirect to dashboard (the app will handle onboarding)
            setTimeout(() => {
                router.push("/dashboard")
            }, 1500)
        } catch (error: any) {
            console.error("Registration error:", error)
            setError(error.message || "auth/unknown")
        } finally {
            setIsLoading(false)
        }
    }

    const strength = getPasswordStrength()

    return (
        <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 md:p-6">
            <FriendlyErrorPopup error={error} onClose={() => setError(null)} />
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-md"
            >
                {/* Back to Home Button */}
                <Link
                    href="/landing"
                    className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Home
                </Link>

                {/* Logo/Brand */}
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-bold text-primary mb-2">Dakhli</h1>
                    <p className="text-muted-foreground">Track Every Shilling</p>
                </div>

                {/* Registration Form */}
                <div className="bg-card border border-border rounded-3xl p-6 md:p-8 shadow-lg">
                    <h2 className="text-2xl font-bold text-foreground mb-2">Create Account</h2>
                    <p className="text-muted-foreground mb-6">Get started with your financial journey</p>

                    <form onSubmit={handleRegister} className="space-y-4">
                        {/* Name Input */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-foreground">Full Name</label>
                            <div className="relative">
                                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                                <Input
                                    type="text"
                                    placeholder="John Doe"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="pl-12 py-6 bg-muted border-border rounded-2xl text-base"
                                    disabled={isLoading}
                                    required
                                />
                            </div>
                        </div>

                        {/* Email Input */}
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

                        {/* Profession Input */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-foreground">Profession</label>
                            <div className="relative">
                                <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                                <Input
                                    type="text"
                                    placeholder="e.g., Freelance Designer"
                                    value={profession}
                                    onChange={(e) => setProfession(e.target.value)}
                                    className="pl-12 py-6 bg-muted border-border rounded-2xl text-base"
                                    disabled={isLoading}
                                    required
                                />
                            </div>
                        </div>

                        {/* Password Input */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-foreground">Password</label>
                            <div className="relative">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                                <Input
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Create a strong password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="pl-12 pr-12 py-6 bg-muted border-border rounded-2xl text-base"
                                    disabled={isLoading}
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                >
                                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                </button>
                            </div>
                            {password && (
                                <p className={`text-xs ${strength.color} font-medium`}>
                                    {strength.label}
                                </p>
                            )}
                        </div>

                        {/* Confirm Password Input */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-foreground">Confirm Password</label>
                            <div className="relative">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                                <Input
                                    type={showConfirmPassword ? "text" : "password"}
                                    placeholder="Confirm your password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    className="pl-12 pr-12 py-6 bg-muted border-border rounded-2xl text-base"
                                    disabled={isLoading}
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                >
                                    {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                </button>
                            </div>
                        </div>

                        {/* Create Account Button */}
                        <Button
                            type="submit"
                            disabled={isLoading}
                            className="w-full py-6 rounded-2xl text-base font-semibold mt-6"
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                                    Creating account...
                                </>
                            ) : (
                                <>
                                    Create Account
                                    <ArrowRight className="w-5 h-5 ml-2" />
                                </>
                            )}
                        </Button>
                    </form>

                    {/* Login Link */}
                    <div className="mt-6 text-center">
                        <p className="text-sm text-muted-foreground">
                            Already have an account?{" "}
                            <Link href="/auth/login" className="text-primary font-medium hover:underline">
                                Sign in
                            </Link>
                        </p>
                    </div>
                </div>

                {/* Footer */}
                <p className="text-center text-xs text-muted-foreground mt-6">
                    By creating an account, you agree to our Terms of Service and Privacy Policy
                </p>
            </motion.div>
        </div>
    )
}
