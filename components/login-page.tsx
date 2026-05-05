"use client"

import type React from "react"
import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ArrowRight, Wallet, Check, Mail, Lock, User, Briefcase } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { feedback, showError } from "@/lib/feedback"

interface LoginPageProps {
  onLogin: () => void
}

type AuthStep = "email" | "otp" | "password" | "register" | "forgot"

export function LoginPage({ onLogin }: LoginPageProps) {
  const [step, setStep] = useState<AuthStep>("email")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [name, setName] = useState("")
  const [profession, setProfession] = useState("")
  const [otp, setOtp] = useState(["", "", "", "", "", ""])
  const [isLoading, setIsLoading] = useState(false)
  const [rememberMe, setRememberMe] = useState(true)
  const [isNewUser, setIsNewUser] = useState(false)

  const handleSendOTP = async () => {
    if (!email.includes("@")) {
      showError("Please enter a valid email")
      return
    }
    setIsLoading(true)
    try {
      const { sendOTP } = await import("@/lib/firebase/auth")
      await sendOTP(email)
      setStep("otp")
      feedback.auth.otpSent()
    } catch (error: any) {
      showError(error.message)
    } finally {
      setIsLoading(false)
    }
  }

  const handleVerifyOTP = async () => {
    const otpString = otp.join("")
    if (otpString.length !== 6) return
    setIsLoading(true)
    try {
      const { verifyOTP } = await import("@/lib/firebase/auth")
      if (await verifyOTP(email, otpString)) {
        // In real app, check if user exists in Firestore
        // For now, let's assume if it's "new@test.com" it's a new user
        const isNew = email.includes("new")
        setIsNewUser(isNew)
        setStep(isNew ? "register" : "password")
      } else {
        showError("Invalid OTP")
      }
    } catch (error: any) {
      showError(error.message)
    } finally {
      setIsLoading(false)
    }
  }

  const handleLogin = async () => {
    setIsLoading(true)
    try {
      const { loginWithEmail } = await import("@/lib/firebase/auth")
      const { trackLogin } = await import("@/lib/firebase/firestore")
      const user = await loginWithEmail(email, password)
      await trackLogin(user.uid)
      feedback.auth.loginSuccessful()
      onLogin()
    } catch (error: any) {
      showError(error.message)
    } finally {
      setIsLoading(false)
    }
  }

  const handleRegister = async () => {
    if (!name || !profession || !password) {
      showError("Please fill all fields")
      return
    }
    setIsLoading(true)
    try {
      const { registerWithEmail } = await import("@/lib/firebase/auth")
      const { createUserProfile } = await import("@/lib/firebase/firestore")
      const user = await registerWithEmail(email, password)
      await createUserProfile(user.uid, {
        name,
        hustle: profession,
        profession,
        currency: "USD",
        subscriptionPlan: "pro",
        spendingLimit: 500,
      })
      feedback.auth.registerSuccessful()
      onLogin()
    } catch (error: any) {
      showError(error.message)
    } finally {
      setIsLoading(false)
    }
  }

  const handleForgotPassword = async () => {
    setIsLoading(true)
    try {
      const { resetPassword } = await import("@/lib/firebase/auth")
      await resetPassword(email)
      feedback.auth.otpSent() // Reuse otpSent or add specific reset success
      setStep("password")
    } catch (error: any) {
      showError(error.message)
    } finally {
      setIsLoading(false)
    }
  }

  const handleGoogleLogin = async () => {
    setIsLoading(true)
    try {
      const { loginWithGoogle } = await import("@/lib/firebase/auth")
      const { trackLogin, createUserProfile, getUserProfile } = await import("@/lib/firebase/firestore")

      const user = await loginWithGoogle()
      const profile = await getUserProfile(user.uid)

      if (!profile) {
        // New user from Google
        await createUserProfile(user.uid, {
          name: user.displayName || "Dakhli User",
          hustle: "Freelancer", // Default
          profession: "Freelancer",
          currency: "USD",
          subscriptionPlan: "pro",
          spendingLimit: 500,
          profileImage: user.photoURL || undefined,
          avatar: "professional-man-avatar.png", // Default fallback
          budgetConfig: { needs: 60, savings: 20, lifestyle: 20 } // Default 60/20/20
        })
        feedback.auth.registerSuccessful()
      } else {
        await trackLogin(user.uid)
        feedback.auth.loginSuccessful()
      }

      onLogin()
    } catch (error: any) {
      console.error("Google login error:", error)
      showError(error.message || "Failed to sign in with Google")
    } finally {
      setIsLoading(false)
    }
  }

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) return
    const newOtp = [...otp]
    newOtp[index] = value
    setOtp(newOtp)
    if (value && index < 5) {
      document.getElementById(`otp-${index + 1}`)?.focus()
    }
  }

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      document.getElementById(`otp-${index - 1}`)?.focus()
    }
  }

  const renderStep = () => {
    switch (step) {
      case "email":
        return (
          <>
            <div className="w-20 h-20 bg-card rounded-2xl flex items-center justify-center mb-4">
              <Wallet className="w-10 h-10 text-primary" />
            </div>
            <h1 className="text-3xl font-bold text-foreground mb-1">Dakhli</h1>
            <p className="text-primary font-black tracking-widest text-xs mb-10">TRACK EVERY DOLLAR • DAKHLI PRO</p>
            <h2 className="text-2xl font-bold text-foreground mb-2">Welcome</h2>
            <p className="text-muted-foreground text-center mb-8">Enter your email to get started.</p>
            <div className="w-full space-y-4">
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-12 py-6 bg-card border-border rounded-2xl text-lg focus:ring-primary"
                />
              </div>
              <Button onClick={handleSendOTP} disabled={isLoading} className="w-full py-6 rounded-2xl text-lg font-semibold">
                {isLoading ? <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" /> : "Continue"}
              </Button>
              <p className="text-xs text-center text-muted-foreground mt-4">
                By continuing, you agree to our <a href="/terms" className="underline hover:text-primary">Terms</a> and <a href="/privacy" className="underline hover:text-primary">Privacy Policy</a>.
              </p>

              <div className="relative flex items-center justify-center py-2">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-border" />
                </div>
                <span className="relative bg-background px-4 text-xs text-muted-foreground uppercase uppercase tracking-widest font-bold">Or continue with</span>
              </div>

              <Button
                variant="outline"
                onClick={handleGoogleLogin}
                disabled={isLoading}
                className="w-full py-6 rounded-2xl text-lg font-semibold border-border bg-card hover:bg-muted/50 gap-3"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    fill="#4285F4"
                  />
                  <path
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    fill="#34A853"
                  />
                  <path
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    fill="#FBBC05"
                  />
                  <path
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    fill="#EA4335"
                  />
                </svg>
                Google
              </Button>
            </div>
          </>
        )
      case "otp":
        return (
          <>
            <button onClick={() => setStep("email")} className="self-start text-muted-foreground hover:text-foreground mb-8">← Back</button>
            <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mb-6">
              <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center"><Check className="w-6 h-6 text-primary-foreground" /></div>
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-2">Verify email</h2>
            <p className="text-muted-foreground text-center mb-8">We&apos;ve sent a code to <span className="text-foreground font-medium">{email}</span></p>
            <div className="flex gap-3 mb-8">
              {otp.map((digit, index) => (
                <input
                  key={index}
                  id={`otp-${index}`}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleOtpChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  className="w-12 h-14 bg-card border border-border rounded-xl text-center text-xl font-bold text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                />
              ))}
            </div>
            <Button onClick={handleVerifyOTP} disabled={isLoading || otp.join("").length !== 6} className="w-full py-6 rounded-2xl text-lg font-semibold">
              {isLoading ? <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" /> : "Verify & Continue"}
            </Button>
            <p className="text-sm text-muted-foreground mt-6">Didn&apos;t receive it? <button onClick={handleSendOTP} className="text-primary hover:underline font-medium">Resend</button></p>
          </>
        )
      case "password":
        return (
          <>
            <button onClick={() => setStep("otp")} className="self-start text-muted-foreground hover:text-foreground mb-8">← Back</button>
            <h2 className="text-2xl font-bold text-foreground mb-2">Welcome Back</h2>
            <p className="text-muted-foreground text-center mb-8">Enter your password to sign in.</p>
            <div className="w-full space-y-4">
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-12 py-6 bg-card border-border rounded-2xl text-lg focus:ring-primary"
                />
              </div>
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center space-x-2">
                  <Checkbox id="remember" checked={rememberMe} onCheckedChange={(checked) => setRememberMe(!!checked)} />
                  <label htmlFor="remember" className="text-sm text-muted-foreground cursor-pointer">Remember me</label>
                </div>
                <button onClick={() => setStep("forgot")} className="text-sm text-primary hover:underline">Forgot password?</button>
              </div>
              <Button onClick={handleLogin} disabled={isLoading} className="w-full py-6 rounded-2xl text-lg font-semibold">
                {isLoading ? <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" /> : "Sign In"}
              </Button>
            </div>
          </>
        )
      case "register":
        return (
          <>
            <h2 className="text-2xl font-bold text-foreground mb-2">Create Profile</h2>
            <p className="text-muted-foreground text-center mb-8">Finish setting up your account.</p>
            <div className="w-full space-y-4">
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} className="pl-12 py-6 bg-card border-border rounded-2xl" />
              </div>
              <div className="relative">
                <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input placeholder="Profession" value={profession} onChange={(e) => setProfession(e.target.value)} className="pl-12 py-6 bg-card border-border rounded-2xl" />
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input type="password" placeholder="Create Password" value={password} onChange={(e) => setPassword(e.target.value)} className="pl-12 py-6 bg-card border-border rounded-2xl" />
              </div>
              <Button onClick={handleRegister} disabled={isLoading} className="w-full py-6 rounded-2xl text-lg font-semibold">
                {isLoading ? <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" /> : "Create Account"}
              </Button>
            </div>
          </>
        )
      case "forgot":
        return (
          <>
            <button onClick={() => setStep("password")} className="self-start text-muted-foreground hover:text-foreground mb-8">← Back</button>
            <h2 className="text-2xl font-bold text-foreground mb-2">Reset Password</h2>
            <p className="text-muted-foreground text-center mb-8">We&apos;ll send a link to <span className="text-foreground font-medium">{email}</span></p>
            <Button onClick={handleForgotPassword} disabled={isLoading} className="w-full py-6 rounded-2xl text-lg font-semibold">
              {isLoading ? <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" /> : "Send Reset Link"}
            </Button>
          </>
        )
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6">
      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="w-full max-w-md flex flex-col items-center"
        >
          {renderStep()}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
