"use client"

import type React from "react"

import { useState, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  ArrowLeft,
  ArrowRight,
  Car,
  Store,
  Code,
  Hammer,
  MoreHorizontal,
  Camera,
  Pencil,
  User,
  Briefcase,
  DollarSign,
  Wifi,
  MapPin,
  RefreshCw,
  Tractor,
  Check,
} from "lucide-react"
import { useAppState } from "@/lib/store"
import { toast } from "sonner"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

const hustleCategories = [
  { id: "tech", name: "Tech/Freelance", icon: Code },
  { id: "transport", name: "Transport", icon: Car },
  { id: "retail", name: "Shop/Retail", icon: Store },
  { id: "skilled", name: "Skilled Trade", icon: Hammer },
  { id: "agriculture", name: "Agriculture", icon: Tractor },
  { id: "other", name: "Other", icon: MoreHorizontal },
]

const currencies = [
  { id: "USD", name: "USD", symbol: "$" },
  { id: "KES", name: "KES", symbol: "KSh" },
  { id: "TZS", name: "TZS", symbol: "TSh" },
  { id: "UGX", name: "UGX", symbol: "USh" },
  { id: "ETB", name: "ETB", symbol: "Br" },
  { id: "SOS", name: "SOS", symbol: "Sh" },
]

const workStyles = [
  { id: "remote", name: "Remote", icon: Wifi },
  { id: "field", name: "Field", icon: MapPin },
  { id: "hybrid", name: "Hybrid", icon: RefreshCw },
]

export function ProfileSetup() {
  const { updateProfile, setOnboarded } = useAppState()
  const [step, setStep] = useState(1)
  const [name, setName] = useState("")
  const [selectedHustle, setSelectedHustle] = useState("")
  const [displayName, setDisplayName] = useState("")
  const [primaryHustle, setPrimaryHustle] = useState("")
  const [currency, setCurrency] = useState<"USD">("USD")
  const [workStyle, setWorkStyle] = useState("field")
  const [incomeGoal, setIncomeGoal] = useState("")
  const [profileImage, setProfileImage] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const totalSteps = 3

  const handleNext = () => {
    if (step < totalSteps) {
      setStep(step + 1)
    } else {
      const targetIncome = incomeGoal ? Number.parseFloat(incomeGoal) : undefined
      updateProfile({
        name: displayName || name,
        hustle: primaryHustle || selectedHustle,
        currency,
        profileImage: profileImage || undefined,
        targetIncome: !isNaN(targetIncome as number) ? targetIncome : undefined,
      })
      toast.success("Profile setup complete! Welcome to Dakhli.")
      setOnboarded(true)
    }
  }

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1)
    }
  }

  const handleSkip = () => {
    if (step < totalSteps) {
      setStep(step + 1)
    }
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setProfileImage(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const progress = (step / totalSteps) * 100

  const canProceed = () => {
    if (step === 1) return name.trim() && selectedHustle
    if (step === 2) return true // Optional step
    if (step === 3) return true // Optional step
    return true
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={handleBack}
          className={cn("p-2 rounded-lg hover:bg-muted", step === 1 && "invisible")}
        >
          <ArrowLeft className="w-5 h-5 text-muted-foreground" />
        </motion.button>
        <div className="flex items-center gap-2">
          <span className="text-sm text-primary font-medium">
            STEP {step} OF {totalSteps}
          </span>
        </div>
        {step > 1 && step < totalSteps ? (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleSkip}
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            Skip
          </motion.button>
        ) : (
          <div className="w-9" />
        )}
      </div>

      {/* Progress Bar */}
      <div className="px-4 mb-6">
        <div className="flex gap-2">
          {[1, 2, 3].map((s) => (
            <motion.div
              key={s}
              className={cn("h-1 flex-1 rounded-full", s <= step ? "bg-primary" : "bg-muted")}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: s * 0.1 }}
            />
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 px-4 pb-4 overflow-y-auto">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-lg mx-auto"
            >
              <h1 className="text-3xl font-bold text-foreground mb-2">{"Let's set up your profile"}</h1>
              <p className="text-muted-foreground mb-8">
                This helps Dakhli categorize your income and tailor your experience.
              </p>

              {/* Name input with validation */}
              <div className="bg-card border border-border rounded-2xl p-4 mb-6">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-foreground font-medium">What should we call you?</label>
                  {name.trim() && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="w-6 h-6 bg-primary rounded-full flex items-center justify-center"
                    >
                      <Check className="w-4 h-4 text-primary-foreground" />
                    </motion.div>
                  )}
                </div>
                <Input
                  placeholder="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="bg-muted border-0 text-lg py-6"
                />
              </div>

              {/* Hustle selection */}
              <div className="bg-card border border-border rounded-2xl p-4">
                <label className="text-foreground font-medium mb-2 block">{"What's your hustle?"}</label>
                <p className="text-sm text-muted-foreground mb-4">Select the category that best fits your work.</p>
                <div className="grid grid-cols-2 gap-3">
                  {hustleCategories.map((category, index) => {
                    const Icon = category.icon
                    return (
                      <motion.button
                        key={category.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setSelectedHustle(category.id)}
                        className={cn(
                          "flex flex-col items-center justify-center gap-2 p-4 rounded-xl border transition-all",
                          selectedHustle === category.id
                            ? "border-primary bg-primary/10"
                            : "border-border bg-muted/50 hover:bg-muted",
                        )}
                      >
                        <div
                          className={cn(
                            "w-10 h-10 rounded-lg flex items-center justify-center",
                            selectedHustle === category.id ? "bg-primary/20" : "bg-background",
                          )}
                        >
                          <Icon
                            className={cn(
                              "w-5 h-5",
                              selectedHustle === category.id ? "text-primary" : "text-muted-foreground",
                            )}
                          />
                        </div>
                        <span
                          className={cn(
                            "text-sm font-medium",
                            selectedHustle === category.id ? "text-foreground" : "text-muted-foreground",
                          )}
                        >
                          {category.name}
                        </span>
                      </motion.button>
                    )
                  })}
                </div>
              </div>

              {/* Monthly income goal */}
              <div className="bg-card border border-border rounded-2xl p-4 mt-6">
                <label className="text-foreground font-medium mb-1 block">Monthly income goal?</label>
                <p className="text-sm text-muted-foreground mb-3">This helps us track your progress.</p>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-bold">USD</span>
                  <Input
                    placeholder="0.00"
                    value={incomeGoal}
                    onChange={(e) => setIncomeGoal(e.target.value)}
                    className="bg-muted border-0 text-lg py-6 pl-14"
                    type="number"
                  />
                </div>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-lg mx-auto"
            >
              <h1 className="text-3xl font-bold text-foreground mb-1">Build Your</h1>
              <h1 className="text-3xl font-bold text-primary mb-2">Hustler Profile</h1>
              <p className="text-muted-foreground mb-8">Details helps us track your cash flow better.</p>

              {/* Photo Upload */}
              <div className="flex justify-center mb-8">
                <div className="relative">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => fileInputRef.current?.click()}
                    className="w-32 h-32 border-2 border-dashed border-muted-foreground/30 rounded-2xl flex flex-col items-center justify-center gap-2 bg-muted/20 hover:bg-muted/40 transition-colors overflow-hidden"
                  >
                    {profileImage ? (
                      <img
                        src={profileImage || "/placeholder.svg"}
                        alt="Profile"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <>
                        <Camera className="w-8 h-8 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground text-center">
                          Upload
                          <br />
                          Photo
                        </span>
                      </>
                    )}
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute -bottom-2 -right-2 w-8 h-8 bg-primary rounded-full flex items-center justify-center shadow-lg"
                  >
                    <Pencil className="w-4 h-4 text-primary-foreground" />
                  </motion.button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </div>
              </div>

              {/* Display Name */}
              <div className="mb-4">
                <label className="text-foreground font-medium mb-2 block">Display Name</label>
                <div className="relative">
                  <Input
                    placeholder="e.g. Juma K."
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="bg-muted border-border text-lg py-6 pr-12"
                  />
                  <User className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                </div>
              </div>

              {/* Primary Hustle */}
              <div className="mb-6">
                <label className="text-foreground font-medium mb-2 block">Primary Hustle</label>
                <div className="relative">
                  <Input
                    placeholder="e.g. Graphic Designer"
                    value={primaryHustle}
                    onChange={(e) => setPrimaryHustle(e.target.value)}
                    className="bg-muted border-border text-lg py-6 pr-12"
                  />
                  <Briefcase className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                </div>
              </div>

              <div className="mb-6">
                <label className="text-foreground font-medium mb-3 block">Account Currency</label>
                <div className="bg-primary/10 border-2 border-primary rounded-xl p-6 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center">
                      <DollarSign className="w-6 h-6 text-primary-foreground" />
                    </div>
                    <div>
                      <p className="font-bold text-foreground">USD Locked</p>
                      <p className="text-xs text-muted-foreground">Standardized for Dakhli Pro</p>
                    </div>
                  </div>
                  <Check className="w-6 h-6 text-primary" />
                </div>
              </div>

              {/* Work Style */}
              <div>
                <label className="text-foreground font-medium mb-3 block">Work Style</label>
                <div className="grid grid-cols-3 gap-3">
                  {workStyles.map((style) => {
                    const Icon = style.icon
                    return (
                      <motion.button
                        key={style.id}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setWorkStyle(style.id)}
                        className={cn(
                          "flex flex-col items-center justify-center gap-2 p-4 rounded-xl border transition-all",
                          workStyle === style.id
                            ? "border-primary bg-primary/10"
                            : "border-border bg-muted/50 hover:bg-muted",
                        )}
                      >
                        <Icon
                          className={cn("w-5 h-5", workStyle === style.id ? "text-primary" : "text-muted-foreground")}
                        />
                        <span
                          className={cn(
                            "text-sm font-medium",
                            workStyle === style.id ? "text-foreground" : "text-muted-foreground",
                          )}
                        >
                          {style.name}
                        </span>
                      </motion.button>
                    )
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-lg mx-auto text-center"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", duration: 0.6 }}
                className="w-24 h-24 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-6"
              >
                <span className="text-4xl">🎉</span>
              </motion.div>

              <h1 className="text-3xl font-bold text-foreground mb-2">
                {"You're all set, "}
                {displayName || name || "Hustler"}!
              </h1>
              <p className="text-muted-foreground mb-8">
                Start tracking your{" "}
                {primaryHustle ||
                  hustleCategories.find((h) => h.id === selectedHustle)?.name.toLowerCase() ||
                  "freelance"}{" "}
                income like a pro.
              </p>

              <div className="bg-card border border-border rounded-2xl p-6 text-left">
                <h3 className="font-semibold text-foreground mb-4">Quick tips to get started:</h3>
                <ul className="space-y-3">
                  {["Add your first income entry", "Set up a savings goal", "Invite a partner to track together"].map(
                    (tip, i) => (
                      <motion.li
                        key={i}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 + i * 0.1 }}
                        className="flex items-center gap-3 text-muted-foreground"
                      >
                        <span className="w-6 h-6 bg-primary/20 rounded-full flex items-center justify-center text-xs text-primary font-medium">
                          {i + 1}
                        </span>
                        {tip}
                      </motion.li>
                    ),
                  )}
                </ul>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer */}
      <div className="p-4">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleNext}
          disabled={!canProceed()}
          className="w-full py-4 bg-primary text-primary-foreground rounded-2xl font-medium flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {step === 3 ? "Get Started" : step === 2 ? "Next: Set Goals" : "Next Step"}
          <ArrowRight className="w-5 h-5" />
        </motion.button>
      </div>
    </div>
  )
}
