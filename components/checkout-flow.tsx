"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { ArrowLeft, Check, Lock, Phone, HelpCircle, Smartphone, ArrowRight, Sparkles, User } from "lucide-react"
import { useAppState } from "@/lib/store"
import { toast } from "sonner"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

interface CheckoutFlowProps {
  plan: {
    id: string
    name: string
    price: { monthly: number; yearly: number }
  }
  billingCycle: "monthly" | "yearly"
  onBack: () => void
  onSuccess: () => void
}

type Step = "checkout" | "verification" | "success"

const paymentMethods = [
  { id: "evc", name: "EVC Plus", provider: "Hormuud", color: "bg-green-500", merchant: "477859" },
  { id: "zaad", name: "Zaad Service", provider: "Telesom", color: "bg-emerald-600", merchant: "477859" },
  { id: "edahab", name: "eDahab", provider: "Somtel", color: "bg-blue-600", merchant: "754906" },
  { id: "golis", name: "Golis", provider: "Golis", color: "bg-yellow-600", merchant: "477859" },
]
const merchantName = "Horizon Tech"

export function CheckoutFlow({ plan, billingCycle, onBack, onSuccess }: CheckoutFlowProps) {
  const [step, setStep] = useState<Step>("checkout")
  const [selectedPayment, setSelectedPayment] = useState(paymentMethods[0])
  const [phoneNumber, setPhoneNumber] = useState("")
  const [timeRemaining, setTimeRemaining] = useState(120)
  const [isProcessing, setIsProcessing] = useState(false)
  const { updateProfile } = useAppState()

  const price = billingCycle === "monthly" ? plan.price.monthly : plan.price.yearly

  // Countdown timer for verification
  useEffect(() => {
    if (step === "verification" && timeRemaining > 0) {
      const timer = setInterval(() => {
        setTimeRemaining((prev) => prev - 1)
      }, 1000)
      return () => clearInterval(timer)
    }
  }, [step, timeRemaining])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const handlePay = async () => {
    if (!phoneNumber) {
      toast.error("Please enter your phone number")
      return
    }
    setIsProcessing(true)
    await new Promise((resolve) => setTimeout(resolve, 1500))
    setIsProcessing(false)
    setStep("verification")
    setTimeRemaining(120)
  }

  const handleConfirmPayment = async () => {
    setIsProcessing(true)
    try {
      // Update profile with pending payment status for admin approval
      await updateProfile({
        paymentConfirmationStatus: 'pending',
        paymentConfirmationRequestedAt: new Date().toISOString(),
        subscriptionStatus: 'trial' // Stay in trial until approved
      })
      setIsProcessing(false)
      setStep("success")
    } catch (error) {
      toast.error("Failed to submit payment for verification.")
      setIsProcessing(false)
    }
  }

  const handleRetry = () => {
    setTimeRemaining(120)
    toast.info("USSD prompt resent!")
  }

  // Success Screen
  if (step === "success") {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-lg mx-auto text-center py-12">
        {/* Animated Checkmark */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", duration: 0.6 }}
          className="relative w-32 h-32 mx-auto mb-8"
        >
          {/* Decorative elements */}
          <motion.div
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className="absolute -top-4 -left-4 text-yellow-400 text-2xl"
          >
            ⭐
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
            className="absolute -top-2 right-0 text-primary text-xl"
          >
            ✦
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
            className="absolute bottom-0 -left-2 text-primary/60 text-lg"
          >
            ✧
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.6 }}
            className="absolute bottom-4 -right-4 text-yellow-500 text-xl"
          >
            ✓
          </motion.div>

          {/* Main circle */}
          <motion.div
            initial={{ strokeDashoffset: 283 }}
            animate={{ strokeDashoffset: 0 }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="absolute inset-0"
          >
            <svg className="w-full h-full" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                className="text-primary"
                strokeDasharray="283"
              />
            </svg>
          </motion.div>

          {/* Inner dark circle */}
          <div className="absolute inset-4 bg-card rounded-full flex items-center justify-center">
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.5, type: "spring" }}
            >
              <Check className="w-12 h-12 text-primary" strokeWidth={3} />
            </motion.div>
          </div>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="text-3xl font-bold text-foreground mb-2"
        >
          Upgrade
          <br />
          Successful!
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="text-muted-foreground mb-8"
        >
          Thank you for your payment request. Our team will verify the transaction with merchant {selectedPayment.merchant} and unlock your pro features shortly.
        </motion.p>

        {/* Plan Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-card border border-border rounded-2xl p-5 mb-8"
        >
          <div className="flex items-center justify-between">
            <div className="text-left">
              <span className="text-xs font-medium text-primary px-2 py-0.5 bg-primary/20 rounded-full">ACTIVE</span>
              <h3 className="text-lg font-semibold text-foreground mt-2">{plan.name} Plan Activated</h3>
              <p className="text-sm text-muted-foreground">
                Next billing:{" "}
                {new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </p>
            </div>
            <div className="w-14 h-14 bg-muted rounded-2xl flex items-center justify-center">
              <Sparkles className="w-7 h-7 text-primary" />
            </div>
          </div>
        </motion.div>

        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onSuccess}
          className="w-full py-4 bg-primary text-primary-foreground rounded-2xl font-medium flex items-center justify-center gap-2"
        >
          Go to Dashboard
          <ArrowRight className="w-5 h-5" />
        </motion.button>

        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          onClick={() => toast.info("Receipt sent to your email!")}
          className="mt-4 text-muted-foreground hover:text-foreground flex items-center justify-center gap-2 mx-auto"
        >
          <span>📄</span>
          View Receipt
        </motion.button>
      </motion.div>
    )
  }

  // Verification Screen
  if (step === "verification") {
    const maskedPhone = phoneNumber.slice(0, 6) + "•••" + phoneNumber.slice(-3)

    return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-lg mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setStep("checkout")}
            className="p-2 rounded-full bg-muted"
          >
            <ArrowLeft className="w-5 h-5 text-foreground" />
          </motion.button>
          <span className="px-4 py-1 bg-muted rounded-full text-sm text-foreground">SECURE CHECKOUT</span>
          <button className="p-2 rounded-full border border-border">
            <HelpCircle className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        {/* Phone Animation */}
        <div className="relative w-32 h-32 mx-auto mb-8">
          <motion.div
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.3, 0.1, 0.3],
            }}
            transition={{
              duration: 2,
              repeat: Number.POSITIVE_INFINITY,
              ease: "easeInOut",
            }}
            className="absolute inset-0 rounded-full bg-primary/20"
          />
          <motion.div
            animate={{
              scale: [1, 1.1, 1],
              opacity: [0.5, 0.2, 0.5],
            }}
            transition={{
              duration: 2,
              repeat: Number.POSITIVE_INFINITY,
              ease: "easeInOut",
              delay: 0.3,
            }}
            className="absolute inset-4 rounded-full bg-primary/30"
          />
          <div className="absolute inset-8 rounded-full bg-muted flex items-center justify-center">
            <Smartphone className="w-10 h-10 text-primary" />
          </div>
          <div className="absolute bottom-2 right-2 w-8 h-8 rounded-full bg-muted flex items-center justify-center">
            <Lock className="w-4 h-4 text-muted-foreground" />
          </div>
        </div>

        <h1 className="text-2xl font-bold text-foreground text-center mb-2">Authorize Payment</h1>
        Please authorize the payment from your phone using your PIN.
        <div className="bg-muted/50 rounded-2xl p-6 border border-border mt-6 mb-8 text-center">
          <p className="text-sm text-muted-foreground uppercase font-bold tracking-widest mb-4">Payment Instructions</p>
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Account Name:</span>
              <span className="text-foreground font-bold">{merchantName}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Payment Number:</span>
              <span className="text-primary font-black text-xl tracking-wider">{selectedPayment.merchant}</span>
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-4 italic">
            After completing payment, click ‘I Have Paid’ so we can activate your subscription.
          </p>
        </div>

        {/* Timer */}
        <div className="bg-card border border-border rounded-2xl p-4 mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
                <span className="text-lg">⏱️</span>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase">Time Remaining</p>
                <p className="text-foreground font-medium">To complete payment</p>
              </div>
            </div>
            <div className="px-4 py-2 bg-primary/20 rounded-xl">
              <span className="text-xl font-mono font-bold text-primary">{formatTime(timeRemaining)}</span>
            </div>
          </div>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleConfirmPayment}
          disabled={isProcessing}
          className="w-full py-4 bg-primary text-primary-foreground rounded-2xl font-medium flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {isProcessing ? (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
              className="w-5 h-5 border-2 border-primary-foreground border-t-transparent rounded-full"
            />
          ) : (
            <>
              I have paid
              <Check className="w-5 h-5" />
            </>
          )}
        </motion.button>

        <div className="flex items-center justify-center gap-2 mt-4">
          <span className="text-muted-foreground">Didn&apos;t receive the prompt?</span>
          <button onClick={handleRetry} className="text-primary font-medium">
            Retry
          </button>
        </div>

        <button onClick={() => setStep("checkout")} className="w-full mt-4 text-muted-foreground hover:text-foreground">
          Cancel Payment
        </button>
      </motion.div>
    )
  }

  // Checkout Screen
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-lg mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={onBack}
          className="p-2 rounded-lg hover:bg-muted"
        >
          <ArrowLeft className="w-5 h-5 text-foreground" />
        </motion.button>
        <h1 className="text-xl font-semibold text-foreground">Checkout</h1>
      </div>

      {/* Plan Summary */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card border border-border rounded-2xl p-5 mb-6"
      >
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-semibold text-foreground">Dakhli {plan.name}</h3>
            <div className="h-px bg-border my-3" />
            <p className="text-sm text-muted-foreground">Total due today</p>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-3xl font-bold text-foreground">${price.toFixed(2)}</span>
              <span className="text-muted-foreground">/{billingCycle === "monthly" ? "mo" : "yr"}</span>
            </div>
          </div>
          <span className="px-3 py-1 bg-primary text-primary-foreground text-xs font-medium rounded-full">
            SELECTED
          </span>
        </div>
        <div className="flex items-center gap-2 mt-4">
          <Check className="w-4 h-4 text-primary" />
          <span className="text-sm text-muted-foreground">Monthly Plan</span>
        </div>
        <div className="flex items-center gap-2">
          <Check className="w-4 h-4 text-primary" />
          <span className="text-sm text-muted-foreground">Cancel anytime</span>
        </div>
      </motion.div>

      {/* Payment Methods */}
      <div className="mb-6">
        <h3 className="font-semibold text-foreground mb-4">Pay with Mobile Money</h3>
        <div className="space-y-3">
          {paymentMethods.map((method, index) => (
            <motion.button
              key={method.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setSelectedPayment(method)}
              className={cn(
                "w-full flex items-center justify-between p-4 rounded-xl border transition-all",
                selectedPayment.id === method.id
                  ? "border-primary bg-primary/5"
                  : "border-border bg-card hover:bg-muted/50",
              )}
            >
              <div className="flex items-center gap-3">
                <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center", method.color)}>
                  <span className="text-white text-xs font-bold">{method.name.slice(0, 2)}</span>
                </div>
                <div className="text-left">
                  <p className="font-medium text-foreground">{method.name}</p>
                  <p className="text-sm text-muted-foreground">{method.provider}</p>
                </div>
              </div>
              <div
                className={cn(
                  "w-6 h-6 rounded-full border-2 flex items-center justify-center",
                  selectedPayment.id === method.id ? "border-primary bg-primary" : "border-muted-foreground",
                )}
              >
                {selectedPayment.id === method.id && <div className="w-2 h-2 rounded-full bg-primary-foreground" />}
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Phone Number */}
      <div className="mb-8">
        <label className="text-sm font-medium text-foreground mb-2 block">Mobile Money Number</label>
        <div className="flex gap-2">
          <div className="flex items-center gap-2 px-4 py-3 bg-muted rounded-xl border border-border">
            <Phone className="w-4 h-4 text-muted-foreground" />
            <span className="text-foreground">+252</span>
          </div>
          <Input
            type="tel"
            placeholder="61 555 1234"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            className="flex-1 bg-muted border-border"
          />
        </div>
        <p className="text-xs text-muted-foreground mt-2">Enter the number associated with your mobile wallet.</p>
      </div>

      {/* Pay Button */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={handlePay}
        disabled={isProcessing}
        className="w-full py-4 bg-primary text-primary-foreground rounded-2xl font-medium flex items-center justify-center gap-2 disabled:opacity-50"
      >
        {isProcessing ? (
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
            className="w-5 h-5 border-2 border-primary-foreground border-t-transparent rounded-full"
          />
        ) : (
          <>
            Pay ${price.toFixed(2)}
            <ArrowRight className="w-5 h-5" />
          </>
        )}
      </motion.button>

      {/* Security Note */}
      <div className="flex items-center justify-center gap-2 mt-4">
        <Lock className="w-4 h-4 text-primary" />
        <span className="text-xs text-muted-foreground uppercase tracking-wide">100% Secure & Encrypted Payment</span>
      </div>
    </motion.div>
  )
}
