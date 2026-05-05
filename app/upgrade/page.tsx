"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Check, Loader2, Sparkles, Copy, Phone, CreditCard, ShieldCheck, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useRouter } from "next/navigation"
import { useAppState } from "@/lib/store"
import { updateUserProfile } from "@/lib/firebase/firestore"

export default function UpgradePage() {
    const [step, setStep] = useState<'payment' | 'confirmation' | 'waiting' | 'success'>('payment')
    const [selectedMethod, setSelectedMethod] = useState<'mobile' | null>(null)
    const [countdown, setCountdown] = useState(300) // 5 minutes in seconds
    const [senderName, setSenderName] = useState("")
    const [senderPhone, setSenderPhone] = useState("")
    const { profile, userId } = useAppState()
    const router = useRouter()

    // Countdown timer
    useEffect(() => {
        if (step === 'waiting' && countdown > 0) {
            const timer = setInterval(() => {
                setCountdown((prev) => prev - 1)
            }, 1000)
            return () => clearInterval(timer)
        }
    }, [step, countdown])

    // Poll for payment approval
    useEffect(() => {
        if (step === 'waiting') {
            const pollInterval = setInterval(async () => {
                // Check if payment was approved
                if (profile.paymentConfirmationStatus === 'approved') {
                    setStep('success')
                    clearInterval(pollInterval)
                }
            }, 3000) // Check every 3 seconds

            return () => clearInterval(pollInterval)
        }
    }, [step, profile.paymentConfirmationStatus])

    const handleIHavePaid = async () => {
        if (!userId) return
        if (!senderName.trim() || !senderPhone.trim()) return
        setStep('confirmation')
    }

    const confirmPayment = async () => {
        if (!userId) return

        try {
            // Update user profile with payment confirmation request
            await updateUserProfile(userId, {
                paymentConfirmationStatus: 'pending',
                paymentConfirmationRequestedAt: new Date().toISOString(),
                paymentSenderName: senderName,
                paymentSenderPhone: senderPhone,
            } as any)

            setStep('waiting')
            setCountdown(300)
        } catch (error) {
            console.error('Error confirming payment:', error)
        }
    }

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text)
    }

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60)
        const secs = seconds % 60
        return `${mins}:${secs.toString().padStart(2, '0')}`
    }

    return (
        <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
            <div className="max-w-2xl w-full">
                <AnimatePresence mode="wait">
                    {step === 'payment' && (
                        <motion.div
                            key="payment"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="space-y-6"
                        >
                            <div className="bg-card border border-border rounded-3xl p-8 md:p-12">
                                <div className="text-center mb-10">
                                    <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <Zap className="w-8 h-8 text-primary" />
                                    </div>
                                    <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-3">
                                        Everything Unlocked
                                    </h1>
                                    <div className="flex items-center justify-center gap-2 mb-2">
                                        <span className="text-4xl font-black text-primary">$2.50</span>
                                        <span className="text-muted-foreground font-medium">/ month</span>
                                    </div>
                                    <p className="text-sm text-muted-foreground">
                                        Renews monthly • Cancel anytime • 7-day trial included
                                    </p>
                                </div>

                                {/* Only Mobile Money */}
                                <div className="max-w-md mx-auto mb-8">
                                    <button
                                        onClick={() => setSelectedMethod('mobile')}
                                        className={`w-full p-6 rounded-2xl border-2 transition-all text-left flex flex-col gap-3 ${selectedMethod === 'mobile' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50 bg-muted/30'}`}
                                    >
                                        <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
                                            <Phone className="w-5 h-5 text-primary" />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-foreground">Mobile Money</h3>
                                            <p className="text-xs text-muted-foreground">EVC Plus, Zaad, eDahab, Golis</p>
                                        </div>
                                    </button>
                                </div>

                                {selectedMethod === 'mobile' && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        className="space-y-4 mb-8"
                                    >
                                        <div className="bg-muted/50 rounded-2xl p-6 border border-border">
                                            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                                                <ShieldCheck className="w-5 h-5 text-primary" />
                                                How to Pay
                                            </h3>
                                            <div className="space-y-4 text-sm">
                                                <div className="flex justify-between items-center py-2 border-b border-border/50">
                                                    <span className="text-muted-foreground">Account Name:</span>
                                                    <span className="font-bold text-foreground">Horizon Tech</span>
                                                </div>
                                                <div className="space-y-3">
                                                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Payment Instructions:</p>
                                                    <div className="flex justify-between items-center">
                                                        <span className="text-foreground">Zaad / EVC / Golis:</span>
                                                        <div className="flex items-center gap-2">
                                                            <span className="font-mono font-bold text-primary">477859</span>
                                                            <button onClick={() => copyToClipboard("477859")} className="p-1 hover:bg-muted rounded transition-colors">
                                                                <Copy className="w-3 h-3" />
                                                            </button>
                                                        </div>
                                                    </div>
                                                    <div className="flex justify-between items-center">
                                                        <span className="text-foreground">eDahab:</span>
                                                        <div className="flex items-center gap-2">
                                                            <span className="font-mono font-bold text-primary">754906</span>
                                                            <button onClick={() => copyToClipboard("754906")} className="p-1 hover:bg-muted rounded transition-colors">
                                                                <Copy className="w-3 h-3" />
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="pt-4 space-y-3">
                                                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Your Payment Details:</p>
                                                    <Input
                                                        placeholder="Name on Mobile Money"
                                                        value={senderName}
                                                        onChange={(e) => setSenderName(e.target.value)}
                                                        className="bg-background border-border"
                                                    />
                                                    <Input
                                                        placeholder="Phone Number Used"
                                                        value={senderPhone}
                                                        onChange={(e) => setSenderPhone(e.target.value)}
                                                        className="bg-background border-border"
                                                    />
                                                </div>
                                                <div className="pt-2">
                                                    <p className="text-xs text-muted-foreground italic">
                                                        After completing payment, enter your details and click ‘Confirm Payment’ so we can activate your subscription.
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                        <Button
                                            onClick={handleIHavePaid}
                                            disabled={!senderName.trim() || !senderPhone.trim()}
                                            size="lg"
                                            className="w-full text-lg h-16 rounded-2xl shadow-lg shadow-primary/20"
                                        >
                                            Confirm Payment
                                        </Button>
                                    </motion.div>
                                )}



                                {!selectedMethod && (
                                    <div className="text-center py-4">
                                        <p className="text-sm text-muted-foreground flex items-center justify-center gap-2">
                                            <ShieldCheck className="w-4 h-4" />
                                            Secure, encrypted payments
                                        </p>
                                    </div>
                                )}
                            </div>

                            <div className="flex flex-wrap justify-center gap-8 text-muted-foreground text-xs uppercase tracking-widest font-bold opacity-50">
                                <span>EVC Plus</span>
                                <span>Zaad</span>
                                <span>eDahab</span>
                                <span>Golis</span>
                            </div>
                        </motion.div>
                    )}

                    {step === 'confirmation' && (
                        <motion.div
                            key="confirmation"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="bg-card border-2 border-primary/20 rounded-3xl p-8 md:p-12 text-center"
                        >
                            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                                <Sparkles className="w-8 h-8 text-primary" />
                            </div>
                            <h2 className="text-2xl font-bold text-foreground mb-4">
                                Almost There!
                            </h2>
                            <p className="text-muted-foreground mb-8 text-lg">
                                Once you click confirm, our system will verify your payment against your ID within 5 minutes.
                            </p>
                            <div className="flex gap-4">
                                <Button
                                    variant="outline"
                                    onClick={() => setStep('payment')}
                                    className="flex-1 h-14 rounded-2xl border-border"
                                >
                                    Go Back
                                </Button>
                                <Button
                                    onClick={confirmPayment}
                                    className="flex-1 h-14 rounded-2xl"
                                >
                                    Confirm & Activate
                                </Button>
                            </div>
                        </motion.div>
                    )}

                    {step === 'waiting' && (
                        <motion.div
                            key="waiting"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="bg-card border border-border rounded-3xl p-8 md:p-12 text-center"
                        >
                            <div className="relative w-24 h-24 mx-auto mb-8">
                                <Loader2 className="w-24 h-24 text-primary animate-spin" />
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <Zap className="w-8 h-8 text-primary" />
                                </div>
                            </div>
                            <h2 className="text-2xl font-bold text-foreground mb-4">
                                Verifying Your Payment
                            </h2>
                            <p className="text-muted-foreground mb-8">
                                High priority verification in progress...
                                Expected to finish in {formatTime(countdown)}.
                            </p>
                            <div className="bg-primary/5 rounded-2xl p-6 border border-primary/20">
                                <p className="text-sm text-primary font-bold mb-1">Stay on this page</p>
                                <p className="text-xs text-muted-foreground">Activation happens automatically</p>
                            </div>
                        </motion.div>
                    )}

                    {step === 'success' && (
                        <motion.div
                            key="success"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="bg-gradient-to-br from-primary/30 to-background border-2 border-primary rounded-3xl p-8 md:p-12 text-center shadow-2xl shadow-primary/20"
                        >
                            <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ delay: 0.2, type: "spring" }}
                                className="w-20 h-20 bg-primary rounded-full flex items-center justify-center mx-auto mb-6"
                            >
                                <Check className="w-12 h-12 text-primary-foreground" />
                            </motion.div>
                            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4 font-black">
                                YOU'RE UNLOCKED!
                            </h2>
                            <p className="text-xl text-muted-foreground mb-8">
                                Welcome to the Dakhli Pro community. Your financial future looks bright!
                            </p>
                            <Button
                                onClick={() => router.push('/')}
                                size="lg"
                                className="w-full text-lg h-16 rounded-2xl font-bold shadow-lg shadow-primary/30"
                            >
                                Enter Dashboard
                            </Button>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    )
}

