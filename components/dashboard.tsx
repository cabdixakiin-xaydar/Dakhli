"use client"

import { useState, useEffect, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Sidebar } from "@/components/sidebar"
import { DashboardContent } from "@/components/dashboard-content"
import { IncomeForm } from "@/components/income-form"
import { ExpenseForm } from "@/components/expense-form"
import { DuesList } from "@/components/dues-list"
import { InsightsDashboard } from "@/components/insights-dashboard"
import { SavingsGoals } from "@/components/savings-goals"
import { SettingsPage } from "@/components/settings-page"
import { InvitePartner } from "@/components/invite-partner"
import { PricingPlans } from "@/components/pricing-plans"
import { SharedDashboard } from "@/components/shared-dashboard"
import { ProfileSetup } from "@/components/profile-setup"
import { ExportReport } from "@/components/export-report"
import { Menu, Loader2, MessageCircle } from "lucide-react"
import { useAppState } from "@/lib/store"
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import { TrialBanner } from "@/components/trial-banner"
import { LockedState } from "@/components/locked-state"
import { hasFeatureAccess } from "@/lib/trial/checker"
import { AIChatButton } from "@/components/ai-chat-button"
import { NotificationService } from "@/lib/notifications/service"
import { TrialExitChecklist } from "@/components/trial-exit-checklist"
import { TrialExitMessage } from "@/components/trial-exit-message"

const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
}

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState("dashboard")
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [showLockedState, setShowLockedState] = useState(false)
  const [showExitChecklist, setShowExitChecklist] = useState(false)
  const [showExitMessage, setShowExitMessage] = useState(false)
  const [exitData, setExitData] = useState<any>(null)

  const { isOnboarded, isLoggedIn, isLoading, profile, dues, savingsGoals, updateProfile } = useAppState()
  const router = useRouter()

  // Initialize notifications
  useEffect(() => {
    if (isLoggedIn) {
      NotificationService.requestPermission().then(granted => {
        if (granted) {
          NotificationService.scheduleFinancialReminders(dues || [], savingsGoals || [])
        }
      })
    }
  }, [isLoggedIn, dues, savingsGoals])

  useEffect(() => {
    if (!isLoading && !isLoggedIn) {
      router.push("/auth/login")
    }
  }, [isLoggedIn, isLoading, router])

  // Redirect admin users to admin dashboard
  useEffect(() => {
    if (!isLoading && isLoggedIn && (profile.role === 'admin' || profile.role === 'super_admin')) {
      router.push('/admin')
    }
  }, [isLoggedIn, isLoading, profile.role, router])

  useEffect(() => {
    if (!profile) return
    
    // Check if user has active subscription (paid or active status, or approved payment)
    const hasActiveSubscription = profile.subscriptionStatus === 'paid' || 
                                   profile.subscriptionStatus === 'active' ||
                                   profile.paymentConfirmationStatus === 'approved'
    
    // If user has active subscription, clear all locked states
    if (hasActiveSubscription) {
      setShowLockedState(false)
      setShowExitChecklist(false)
      return
    }
    
    // Otherwise, check feature access
    if (!hasFeatureAccess(profile)) {
      if (!profile.trialFeedbackCompleted) {
        setShowExitChecklist(true)
        setShowLockedState(false)
      } else {
        setShowLockedState(true)
        setShowExitChecklist(false)
      }
    } else {
      setShowLockedState(false)
      setShowExitChecklist(false)
    }
  }, [profile])

  const handleExitChecklistComplete = async (data: any) => {
    setExitData(data)
    try {
      const { saveTrialExitFeedback } = await import("@/lib/firebase/trial-exit")
      await saveTrialExitFeedback(data)
      await updateProfile({ trialFeedbackCompleted: true })
      setShowExitChecklist(false)
      setShowExitMessage(true)
    } catch (error) {
      console.error("Error saving feedback:", error)
      // Still show the message even if saving fails to not block the user
      setShowExitChecklist(false)
      setShowExitMessage(true)
    }
  }

  // Real-time Subscription Flow: Auto-refresh on approval
  useEffect(() => {
    const isActiveSubscription = profile?.subscriptionStatus === 'paid' || profile?.subscriptionStatus === 'active'
    const isApproved = profile?.paymentConfirmationStatus === 'approved'
    
    if (isActiveSubscription || isApproved) {
      // If we were on pricing or locked, move to dashboard
      if (activeTab === 'pricing' || showLockedState) {
        toast.success("Subscription Activated!", {
          description: `Your pro features are now live. Next billing: ${profile.nextBillingDate ? new Date(profile.nextBillingDate).toLocaleDateString() : 'Monthly'}`,
          duration: 6000,
        })
        setActiveTab('dashboard')
      }

      // Ensure any locked state is cleared
      setShowLockedState(false)
      setShowExitChecklist(false)
    }
  }, [profile?.subscriptionStatus, profile?.paymentConfirmationStatus, activeTab, showLockedState, profile?.nextBillingDate])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-16 h-16 text-primary animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading Dakhli...</p>
        </div>
      </div>
    )
  }

  if (!isLoggedIn) {
    return null
  }


  const renderContent = () => {
    switch (activeTab) {
      case "dashboard":
        return <DashboardContent onNavigate={setActiveTab} />
      case "insights":
        return <InsightsDashboard onNavigate={setActiveTab} />
      case "income":
        return <IncomeForm />
      case "expenses":
        return <ExpenseForm />
      case "dues":
        return <DuesList />
      case "savings":
        return <SavingsGoals />
      case "settings":
        return <SettingsPage />
      case "invite":
        return <InvitePartner />
      case "pricing":
        return <PricingPlans />
      case "shared":
        return <SharedDashboard />
      case "export":
        return <ExportReport onBack={() => setActiveTab("dashboard")} />
      default:
        return <DashboardContent onNavigate={setActiveTab} />
    }
  }

  return (
    <>
      {/* Trial Banner */}
      <TrialBanner />

      {/* Trial Exit Flow */}
      {showExitChecklist && profile && (
        <TrialExitChecklist
          userId={profile.userId}
          onComplete={handleExitChecklistComplete}
        />
      )}

      {showExitMessage && exitData && (
        <TrialExitMessage
          worthSubscription={exitData.worthSubscription}
          onClose={() => {
            setShowExitMessage(false)
            setShowLockedState(true)
          }}
        />
      )}

      {/* Locked State Overlay */}
      {showLockedState && (
        <LockedState onUpgrade={() => router.push('/upgrade')} />
      )}

      <div className="flex min-h-screen bg-background">
        <AnimatePresence>
          {sidebarOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-40 lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
          )}
        </AnimatePresence>

        <Sidebar
          activeTab={activeTab}
          setActiveTab={(tab) => {
            setActiveTab(tab)
            setSidebarOpen(false)
          }}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        <main className="flex-1 lg:ml-64">
          <header className="lg:hidden flex items-center justify-between p-3 sm:p-4 border-b border-border">
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setSidebarOpen(true)}
              className="p-2 rounded-lg hover:bg-muted"
            >
              <Menu className="w-5 h-5 sm:w-6 sm:h-6 text-foreground" />
            </motion.button>
            <h1 className="text-lg sm:text-xl font-bold text-primary">Dakhli</h1>
            <div className="w-8 sm:w-10" />
          </header>

          <div className="p-3 sm:p-4 md:p-6 lg:p-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                variants={pageVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: 0.2 }}
              >
                {renderContent()}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>
    </>
  )
}
