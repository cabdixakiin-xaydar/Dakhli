"use client"

import { useState, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  User,
  Bell,
  Shield,
  CreditCard as BillingIcon,
  Moon,
  Globe,
  HelpCircle,
  LogOut,
  ChevronRight,
  Camera,
  Check,
  X,
  ShieldCheck,
  Building2,
  ImagePlus,
  Target,
} from "lucide-react"
import { feedback, showError, showInfo } from "@/lib/feedback"
import { Switch } from "@/components/ui/switch"
import { useAppState } from "@/lib/store"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { CurrencySwitcher } from "@/components/currency-switcher"

export function SettingsPage() {
  const { profile, updateProfile, logout } = useAppState()
  const [isEditingProfile, setIsEditingProfile] = useState(false)
  const [editName, setEditName] = useState(profile.name)
  const [editProfession, setEditProfession] = useState(profile.profession || "")
  const fileInputRef = useRef<HTMLInputElement>(null)
  const logoInputRef  = useRef<HTMLInputElement>(null)

  const handleToggle = (id: string, value: boolean) => {
    feedback.settingsUpdated()
  }

  const handleUpdateProfile = async () => {
    if (!editName.trim()) {
      showError("Name cannot be empty")
      return
    }

    try {
      await updateProfile({
        name: editName,
        profession: editProfession,
        hustle: editProfession
      })
      feedback.profileUpdated()
      setIsEditingProfile(false)
    } catch (error) {
      showError("Failed to update profile")
    }
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = async () => {
        const imageData = reader.result as string
        try {
          await updateProfile({ profileImage: imageData })
          feedback.profileUpdated()
        } catch (error) {
          showError("Failed to upload photo")
        }
      }
      reader.readAsDataURL(file)
    }
  }

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = async () => {
        const imageData = reader.result as string
        try {
          await updateProfile({ businessLogo: imageData } as any)
          feedback.profileUpdated()
        } catch (error) {
          showError("Failed to upload logo")
        }
      }
      reader.readAsDataURL(file)
    }
  }

  const handleRemoveLogo = async () => {
    try {
      await updateProfile({ businessLogo: undefined } as any)
      feedback.profileUpdated()
    } catch {
      showError("Failed to remove logo")
    }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto pb-20 px-4 md:px-0">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-foreground">Settings</h1>
        <p className="text-sm md:text-base text-muted-foreground mt-1">Manage your account and preferences</p>
      </div>

      <div className="space-y-6">
        {/* Profile Card */}
        <motion.div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="relative">
              <div className="w-24 h-24 rounded-2xl bg-primary/20 overflow-hidden flex items-center justify-center border-2 border-primary/20">
                {profile.profileImage ? (
                  <img src={profile.profileImage} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-10 h-10 text-primary" />
                )}
              </div>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="absolute -bottom-2 -right-2 w-8 h-8 bg-primary rounded-full flex items-center justify-center border-4 border-card hover:scale-110 transition-transform"
              >
                <Camera className="w-4 h-4 text-primary-foreground" />
              </button>
              <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
            </div>

            <div className="flex-1 text-center md:text-left">
              {isEditingProfile ? (
                <div className="space-y-3">
                  <Input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="bg-muted border-border"
                    placeholder="Full Name"
                  />
                  <Input
                    value={editProfession}
                    onChange={(e) => setEditProfession(e.target.value)}
                    className="bg-muted border-border"
                    placeholder="Profession (e.g. Designer)"
                  />
                  <div className="flex gap-2 justify-center md:justify-start">
                    <Button size="sm" onClick={handleUpdateProfile} className="bg-primary text-primary-foreground">Save</Button>
                    <Button size="sm" variant="ghost" onClick={() => setIsEditingProfile(false)}>Cancel</Button>
                  </div>
                </div>
              ) : (
                <>
                  <h2 className="text-xl font-bold text-foreground">{profile.name}</h2>
                  <p className="text-sm text-muted-foreground">{profile.profession}</p>
                  <button
                    onClick={() => setIsEditingProfile(true)}
                    className="mt-2 text-xs md:text-sm text-primary font-medium hover:underline"
                  >
                    Edit Profile Details
                  </button>
                </>
              )}
            </div>

            <div className="bg-muted/30 px-4 py-2 rounded-xl border border-border">
              <span className="text-[10px] text-muted-foreground block uppercase font-bold tracking-wider">Plan</span>
              <span className="text-sm md:text-base text-primary font-bold uppercase">{profile.plan}</span>
            </div>
          </div>
        </motion.div>

        {/* 1. Subscription & Billing */}
        <div className="bg-card rounded-2xl border border-border overflow-hidden">
          <div className="px-5 py-4 border-b border-border flex items-center gap-3">
            <BillingIcon className="w-5 h-5 text-primary" />
            <h2 className="text-sm md:text-base font-semibold text-foreground">Subscription & Billing</h2>
          </div>
          <div className="p-5">
            {profile.subscriptionStatus === 'active' || profile.subscriptionStatus === 'paid' ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm md:text-base font-medium text-foreground">
                      Current Plan: <span className="text-primary uppercase font-bold">Dakhli Pro</span>
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">Billing Cycle: Monthly</p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className="px-3 py-1 bg-primary/20 text-primary rounded-full text-xs font-bold uppercase tracking-wider">
                      Active
                    </span>
                    <p className="text-[10px] text-muted-foreground font-medium">
                      Next Billing: {profile.nextBillingDate ? new Date(profile.nextBillingDate).toLocaleDateString() : "Monthly"}
                    </p>
                  </div>
                </div>

                <div className="p-4 bg-muted/50 rounded-2xl border border-border">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-foreground uppercase tracking-widest">Billing Countdown</span>
                    <span className="text-xs font-bold text-primary">
                      {profile.nextBillingDate 
                        ? Math.max(0, Math.ceil((new Date(profile.nextBillingDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)))
                        : 0} days remaining
                    </span>
                  </div>
                  <div className="w-full bg-border rounded-full h-2 overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${(Math.max(0, Math.ceil((new Date(profile.nextBillingDate || "").getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))) / 30) * 100}%` }}
                      className="bg-primary h-full"
                    />
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-3 leading-relaxed">
                    Your Dakhli Pro subscription is active. You have full access to all features including PDF reports, AI Coaching, and Unlimited Transaction history.
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm md:text-base font-medium text-foreground">Current Plan: <span className="text-primary uppercase font-bold">{profile.plan}</span></p>
                  <p className="text-xs text-muted-foreground mt-1">Status: {profile.subscriptionStatus || 'Trial'}</p>
                </div>
                <Button onClick={() => window.location.href = '/upgrade'} size="sm" className="bg-primary text-primary-foreground text-xs md:text-sm">Upgrade Plan</Button>
              </div>
            )}
          </div>
        </div>

        {/* 2. Authentication & Session */}
        <div className="bg-card rounded-2xl border border-border overflow-hidden">
          <div className="px-5 py-4 border-b border-border flex items-center gap-3">
            <Shield className="w-5 h-5 text-primary" />
            <h2 className="text-sm md:text-base font-semibold text-foreground">Account Security</h2>
          </div>
          <div className="divide-y divide-border">
            <div className="px-5 py-4 flex items-center justify-between cursor-pointer hover:bg-red-500/5 group" onClick={logout}>
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center group-hover:bg-red-500/20 transition-colors">
                  <LogOut className="w-5 h-5 text-red-500" />
                </div>
                <div>
                  <p className="text-sm md:text-base font-medium text-red-500">Log Out</p>
                  <p className="text-[10px] md:text-xs text-red-500/70">Sign out of your account</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 2.5 Financial Goals */}
        <div className="bg-card rounded-2xl border border-border overflow-hidden">
          <div className="px-5 py-4 border-b border-border flex items-center gap-3">
            <Target className="w-5 h-5 text-primary" />
            <h2 className="text-sm md:text-base font-semibold text-foreground">Financial Goals</h2>
          </div>
          <div className="p-5">
            <div className="space-y-4">
              <div>
                <label className="text-xs md:text-sm font-medium text-muted-foreground mb-1.5 block">Monthly Target Income ({profile.currency})</label>
                <div className="flex gap-3">
                  <Input
                    type="number"
                    value={profile.targetIncome || 0}
                    onChange={async (e) => {
                      const val = parseFloat(e.target.value) || 0
                      await updateProfile({ targetIncome: val })
                    }}
                    className="bg-muted border-border flex-1 h-11"
                    placeholder="e.g. 5000"
                  />
                </div>
                <p className="text-[10px] text-muted-foreground mt-2">
                  Setting a target helps Dakhli track your progress and provide better financial insights.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Currency Switcher */}
        <div className="bg-card rounded-2xl border border-border overflow-hidden">
          <div className="px-5 py-4 border-b border-border flex items-center gap-3">
            <Globe className="w-5 h-5 text-primary" />
            <h2 className="text-sm md:text-base font-semibold text-foreground">Currency & Region</h2>
          </div>
          <div className="p-5">
            <p className="text-xs md:text-sm text-muted-foreground mb-4">Choose your primary currency for tracking income and expenses.</p>
            <CurrencySwitcher />
          </div>
        </div>

        {/* 4. Budgeting Rule */}
        <div className="bg-card rounded-2xl border border-border overflow-hidden">
          <div className="px-5 py-4 border-b border-border flex items-center justify-between">
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-primary" />
              <h2 className="text-sm md:text-base font-semibold text-foreground">Budgeting Rule (60/20/20)</h2>
            </div>
            <span className="text-[10px] font-bold text-primary bg-primary/10 px-2 py-1 rounded-md uppercase">Living Rule</span>
          </div>
          <div className="p-5 space-y-6">
            <p className="text-xs md:text-sm text-muted-foreground">Adjust how your income is automatically distributed. Total must be 100%.</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { label: "Needs", key: "needs", color: "text-blue-500", icon: "🏠" },
                { label: "Savings", key: "savings", color: "text-green-500", icon: "🎯" },
                { label: "Lifestyle", key: "lifestyle", color: "text-purple-500", icon: "💅" },
              ].map((item) => (
                <div key={item.key} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className={cn("text-xs md:text-sm font-semibold", item.color)}>{item.icon} {item.label}</label>
                    <span className="text-xs md:text-sm font-bold text-foreground">{(profile.budgetConfig as any)[item.key]}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    value={(profile.budgetConfig as any)[item.key]}
                    onChange={async (e) => {
                      const newVal = parseInt(e.target.value)
                      const otherKeys = ["needs", "savings", "lifestyle"].filter(k => k !== item.key)
                      const totalOther = 100 - newVal
                      const halfOther = Math.floor(totalOther / 2)
                      await updateProfile({
                        budgetConfig: {
                          ...profile.budgetConfig,
                          [item.key]: newVal,
                          [otherKeys[0]]: halfOther,
                          [otherKeys[1]]: 100 - newVal - halfOther
                        }
                      })
                    }}
                    className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer accent-primary"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Preferences */}
        <div className="bg-card rounded-2xl border border-border overflow-hidden">
          <div className="divide-y divide-border">
            <div className="flex items-center justify-between px-5 py-4">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center">
                  <Bell className="w-5 h-5 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-sm md:text-base font-medium text-foreground">Notifications</p>
                  <p className="text-[10px] md:text-xs text-muted-foreground">Alerts and reminders</p>
                </div>
              </div>
              <Switch defaultChecked onCheckedChange={(val) => handleToggle("notifications", val)} />
            </div>
            <div className="flex items-center justify-between px-5 py-4">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center">
                  <Moon className="w-5 h-5 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-sm md:text-base font-medium text-foreground">Dark Mode</p>
                  <p className="text-[10px] md:text-xs text-muted-foreground">Always on for Dakhli eye comfort</p>
                </div>
              </div>
              <Switch defaultChecked disabled />
            </div>
          </div>
        </div>
      </div>

      <p className="text-center text-[10px] md:text-xs text-muted-foreground mt-8">
        Dakhli v1.0.0 — All changes persist to your secure cloud
      </p>
    </motion.div>
  )
}
