"use client"

import { motion } from "framer-motion"
import {
  LayoutDashboard,
  PlusCircle,
  MinusCircle,
  Clock,
  Target,
  Settings,
  X,
  Wallet,
  UserPlus,
  Users,
  Crown,
  Sparkles,
  FileText,
  User,
  ShieldCheck,
  PieChart,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useAppState } from "@/lib/store"

interface SidebarProps {
  activeTab: string
  setActiveTab: (tab: string) => void
  isOpen: boolean
  onClose: () => void
}

const menuItems = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "income", label: "Add Income", icon: PlusCircle },
  { id: "expenses", label: "Add Expense", icon: MinusCircle },
  { id: "dues", label: "Dues & Debts", icon: Clock },
  { id: "savings", label: "Savings Goals", icon: Target },
  { id: "insights", label: "Insights", icon: PieChart },
  { id: "export", label: "Export Report", icon: FileText },
  { id: "settings", label: "Settings", icon: Settings },
]

export function Sidebar({ activeTab, setActiveTab, isOpen, onClose }: SidebarProps) {
  const { profile, logout } = useAppState()

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 bg-card border-r border-border transform transition-transform duration-200 ease-in-out lg:translate-x-0",
        isOpen ? "translate-x-0" : "-translate-x-full",
      )}
    >
      <div className="flex flex-col h-full">
        <div className="lg:hidden flex justify-end p-4">
          <button onClick={onClose} className="p-1 rounded hover:bg-muted">
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        {/* User Profile */}
        <div className="p-3 sm:p-4 mx-3 sm:mx-4 mt-3 sm:mt-4 bg-muted/50 rounded-xl sm:rounded-2xl border border-border/50">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-primary/20 overflow-hidden flex items-center justify-center border border-primary/20 shrink-0">
              {profile.profileImage ? (
                <img src={profile.profileImage} alt={profile.name} className="w-full h-full object-cover" />
              ) : (
                <User className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs sm:text-sm font-semibold text-foreground truncate">{profile.name}</p>
              <p className="text-[10px] sm:text-xs text-muted-foreground truncate">{profile.profession}</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 sm:p-4 space-y-1 overflow-y-auto">
          {menuItems.map((item, index) => {
            const Icon = item.icon
            const isActive = activeTab === item.id
            return (
              <motion.button
                key={item.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ x: 4 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setActiveTab(item.id)}
                className={cn(
                  "w-full flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg sm:rounded-xl text-xs sm:text-sm font-medium transition-all",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                {item.label}
              </motion.button>
            )
          })}
        </nav>

        {/* Footer Actions */}
        <div className="p-3 sm:p-4 border-t border-border space-y-2 sm:space-y-3">
          {/* Pro Status / Subscribe */}
          <motion.div whileHover={{ scale: 1.02 }} className="bg-muted rounded-lg sm:rounded-xl p-3 sm:p-4">
            <div className="flex items-center justify-between mb-2 sm:mb-3">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <Crown className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary" />
                <span className="text-[10px] sm:text-xs font-bold text-foreground uppercase tracking-widest">Dakhli Pro</span>
              </div>
              {profile.subscriptionStatus === 'trial' && (
                <span className="text-[9px] sm:text-[10px] px-1.5 sm:px-2 py-0.5 bg-primary/20 text-primary rounded-full uppercase font-bold">Trial</span>
              )}
            </div>

            {(profile.subscriptionStatus === 'trial' || profile.subscriptionStatus === 'expired' || !profile.subscriptionStatus || profile.subscriptionStatus === 'cancelled') ? (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setActiveTab("pricing")}
                className="w-full py-1.5 sm:py-2 bg-primary text-primary-foreground rounded-lg text-[10px] sm:text-xs font-bold hover:bg-primary/90 transition-colors flex items-center justify-center gap-1.5 sm:gap-2"
              >
                <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                SUBSCRIBE NOW
              </motion.button>
            ) : (() => {
              const daysRemaining = profile.nextBillingDate 
                ? Math.max(0, Math.ceil((new Date(profile.nextBillingDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)))
                : 30;
              
              return (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] sm:text-xs font-bold text-primary flex items-center gap-1">
                      <ShieldCheck className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                      ACTIVE
                    </span>
                    <span className="text-[9px] sm:text-[10px] px-1.5 sm:px-2 py-0.5 bg-primary/20 text-primary rounded-full font-bold">
                      {daysRemaining} DAYS LEFT
                    </span>
                  </div>
                  <div className="w-full bg-muted-foreground/10 rounded-full h-1 overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${(daysRemaining / 30) * 100}%` }}
                      className="bg-primary h-full"
                    />
                  </div>
                  <p className="text-[9px] sm:text-[10px] text-muted-foreground uppercase tracking-wider text-center">
                    Billed {new Date(profile.nextBillingDate || "").toLocaleDateString()}
                  </p>
                </div>
              );
            })()}
          </motion.div>

          {/* Logout Button (Directly below Subscribe) */}
          <motion.button
            whileHover={{ x: 4 }}
            whileTap={{ scale: 0.98 }}
            onClick={logout}
            className="w-full flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2 sm:py-3 rounded-lg sm:rounded-xl text-xs sm:text-sm font-medium text-red-500 hover:bg-red-500/10 transition-all border border-transparent hover:border-red-500/20"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5" />
            Logout
          </motion.button>

          {/* Currency Info in Sidebar */}
          <div className="px-3 sm:px-4 py-1.5 sm:py-2 bg-muted/30 rounded-lg sm:rounded-xl border border-border/50 flex items-center justify-between">
            <span className="text-[9px] sm:text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Currency</span>
            <span className="text-[10px] sm:text-xs font-bold text-primary">{profile.currency}</span>
          </div>

          {/* Admin Panel Link */}
          {profile.role === "admin" && (
            <motion.button
              whileHover={{ x: 4 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setActiveTab("admin")}
              className={cn(
                "w-full flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2 sm:py-3 rounded-lg sm:rounded-xl text-xs sm:text-sm font-medium transition-all text-primary hover:bg-primary/10",
                activeTab === "admin" && "bg-primary/10"
              )}
            >
              <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5" />
              Admin Panel
            </motion.button>
          )}
        </div>
      </div>
    </aside>
  )
}

