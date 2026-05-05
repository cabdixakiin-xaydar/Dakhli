"use client"

import { useState, useEffect, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { motion } from "framer-motion"
import { Lock, ArrowRight, Loader2, Check, Eye, EyeOff } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { registerWithEmail } from "@/lib/firebase/auth"
import { toast } from "sonner"

function CreatePasswordContent() {
    const [password, setPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")
    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [email, setEmail] = useState("")
    const router = useRouter()
    const searchParams = useSearchParams()

    useEffect(() => {
        const emailParam = searchParams.get("email")
        if (!emailParam) {
            toast.error("Invalid access", {
                description: "Please start from the registration page.",
            })
            router.push("/auth/register")
            return
        }
        setEmail(emailParam)
    }, [searchParams, router])

    const validatePassword = () => {
        if (password.length < 8) {
            toast.error("Password too short", {
                description: "Password must be at least 8 characters long.",
            })
            return false
        }

        if (password !== confirmPassword) {
            toast.error("Passwords don't match", {
                description: "Please make sure both passwords are the same.",
            })
            return false
        }

        return true
    }

    const handleCreatePassword = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!validatePassword()) return

        setIsLoading(true)
        try {
            await registerWithEmail(email, password)

            toast.success("Account created successfully!", {
                description: "Redirecting to login...",
            })

            // Wait a moment then redirect to login
            setTimeout(() => {
                router.push("/auth/login")
            }, 1500)
        } catch (error: any) {
            console.error("Create password error:", error)
            toast.error("Failed to create account", {
                description: error.message || "Please try again.",
            })
        } finally {
            setIsLoading(false)
        }
    }

    const getPasswordStrength = () => {
        if (password.length === 0) return { label: "", color: "" }
        if (password.length < 6) return { label: "Weak", color: "text-red-500" }
        if (password.length < 10) return { label: "Good", color: "text-yellow-500" }
        return { label: "Strong", color: "text-green-500" }
    }

    const strength = getPasswordStrength()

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

                {/* Create Password Form */}
                <div className="bg-card border border-border rounded-3xl p-6 md:p-8 shadow-lg">
                    <div className="flex justify-center mb-6">
                        <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center">
                            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                                <Check className="w-6 h-6 text-primary-foreground" />
                            </div>
                        </div>
                    </div>

                    <h2 className="text-2xl font-bold text-foreground mb-2 text-center">Create Password</h2>
                    <p className="text-muted-foreground text-center mb-6">
                        Set a secure password for your account
                    </p>

                    <form onSubmit={handleCreatePassword} className="space-y-4">
                        {/* Password Input */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-foreground">Password</label>
                            <div className="relative">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                                <Input
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Enter password"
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
                                    placeholder="Confirm password"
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
                            {confirmPassword && password === confirmPassword && (
                                <p className="text-xs text-green-500 font-medium flex items-center gap-1">
                                    <Check className="w-3 h-3" />
                                    Passwords match
                                </p>
                            )}
                        </div>

                        {/* Password Requirements */}
                        <div className="bg-muted/50 rounded-xl p-4">
                            <p className="text-xs font-medium text-foreground mb-2">Password must:</p>
                            <ul className="text-xs text-muted-foreground space-y-1">
                                <li className="flex items-center gap-2">
                                    <div className={`w-1 h-1 rounded-full ${password.length >= 8 ? 'bg-green-500' : 'bg-muted-foreground'}`} />
                                    Be at least 8 characters long
                                </li>
                                <li className="flex items-center gap-2">
                                    <div className={`w-1 h-1 rounded-full ${password === confirmPassword && password.length > 0 ? 'bg-green-500' : 'bg-muted-foreground'}`} />
                                    Match the confirmation
                                </li>
                            </ul>
                        </div>

                        {/* Create Account Button */}
                        <Button
                            type="submit"
                            disabled={isLoading || !password || !confirmPassword}
                            className="w-full py-6 rounded-2xl text-base font-semibold"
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
                </div>
            </motion.div>
        </div>
    )
}

export default function CreatePasswordPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 md:p-6">
                <Loader2 className="w-10 h-10 text-primary animate-spin" />
            </div>
        }>
            <CreatePasswordContent />
        </Suspense>
    )
}
