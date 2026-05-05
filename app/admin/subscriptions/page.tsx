"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import {
    Check, X, Clock, CreditCard, DollarSign,
    Loader2, CheckCircle2, Users
} from "lucide-react"
import { cn } from "@/lib/utils"
import { toast } from "sonner"
import {
    subscribeToAllUsers, approveSubscription, rejectSubscription,
    deriveSystemStats, type AdminUser
} from "@/lib/admin/data-service"
import { useAppState } from "@/lib/store"

export default function SubscriptionsPage() {
    const { profile } = useAppState()
    const [users, setUsers] = useState<AdminUser[]>([])
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        const unsub = subscribeToAllUsers((allUsers) => {
            setUsers(allUsers.filter(u => u.role === "user"))
            setIsLoading(false)
        })
        return () => unsub()
    }, [])

    const pending = users.filter(u => u.paymentConfirmationStatus === "pending")
    const paid = users.filter(u => u.subscriptionStatus === "paid" || u.subscriptionStatus === "active")
    const stats = deriveSystemStats(users)

    const handleApprove = async (user: AdminUser) => {
        try {
            await approveSubscription(user.id, profile.name || "Admin")
            toast.success("Subscription Activated!", {
                description: `${user.name} now has Pro access.`,
            })
        } catch (error: any) {
            console.error("Approval error:", error)
            toast.error("Failed to approve subscription", {
                description: error?.message || "Please check the console for details.",
            })
        }
    }

    const handleReject = async (user: AdminUser) => {
        try {
            await rejectSubscription(user.id, profile.name || "Admin")
            toast.warning("Payment Rejected", { description: `${user.name}'s request denied.` })
        } catch {
            toast.error("Failed to reject")
        }
    }

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="w-7 h-7 text-primary animate-spin" />
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-xl md:text-2xl font-bold text-foreground mb-1">Subscriptions</h1>
                <p className="text-sm text-muted-foreground">Manage payments and subscriber access</p>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="bg-card border border-border rounded-2xl p-4">
                    <div className="flex items-center gap-2 mb-2">
                        <div className="w-8 h-8 rounded-lg bg-yellow-500/10 flex items-center justify-center">
                            <Clock className="w-4 h-4 text-yellow-500" />
                        </div>
                    </div>
                    <p className="text-xs text-muted-foreground mb-0.5">Pending</p>
                    <p className="text-xl font-bold text-foreground">{pending.length}</p>
                </div>
                <div className="bg-card border border-border rounded-2xl p-4">
                    <div className="flex items-center gap-2 mb-2">
                        <div className="w-8 h-8 rounded-lg bg-green-500/10 flex items-center justify-center">
                            <CheckCircle2 className="w-4 h-4 text-green-500" />
                        </div>
                    </div>
                    <p className="text-xs text-muted-foreground mb-0.5">Active Paid</p>
                    <p className="text-xl font-bold text-foreground">{paid.length}</p>
                </div>
                <div className="bg-card border border-border rounded-2xl p-4">
                    <div className="flex items-center gap-2 mb-2">
                        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                            <DollarSign className="w-4 h-4 text-primary" />
                        </div>
                    </div>
                    <p className="text-xs text-muted-foreground mb-0.5">Monthly Revenue</p>
                    <p className="text-xl font-bold text-foreground">${stats.monthlyRevenue.toFixed(0)}</p>
                </div>
                <div className="bg-card border border-border rounded-2xl p-4">
                    <div className="flex items-center gap-2 mb-2">
                        <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
                            <Users className="w-4 h-4 text-blue-500" />
                        </div>
                    </div>
                    <p className="text-xs text-muted-foreground mb-0.5">Conversion</p>
                    <p className="text-xl font-bold text-foreground">{stats.conversionRate.toFixed(1)}%</p>
                </div>
            </div>

            {/* Pending Approvals */}
            <div>
                <h2 className="text-base font-semibold text-foreground mb-3 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-yellow-500" />
                    Pending Approvals
                    {pending.length > 0 && (
                        <span className="px-2 py-0.5 bg-yellow-500/10 text-yellow-500 text-[10px] font-bold rounded-full">
                            {pending.length}
                        </span>
                    )}
                </h2>

                {pending.length === 0 ? (
                    <div className="bg-card border border-border rounded-2xl p-8 text-center">
                        <CheckCircle2 className="w-8 h-8 text-green-500 mx-auto mb-2" />
                        <p className="text-sm text-muted-foreground">No pending approvals</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {pending.map((user, i) => (
                            <motion.div
                                key={user.id}
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.05 }}
                                className="bg-card border border-yellow-500/20 rounded-2xl p-4"
                            >
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-yellow-500/10 flex items-center justify-center text-sm font-bold text-yellow-500">
                                            {user.name.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold text-foreground">{user.name}</p>
                                            <p className="text-[11px] text-muted-foreground">{user.email}</p>
                                        </div>
                                    </div>

                                    <div className="flex flex-col sm:items-end gap-1 text-[11px] text-muted-foreground">
                                        {user.paymentConfirmationRequestedAt && (
                                            <span>
                                                Requested: {new Date(user.paymentConfirmationRequestedAt).toLocaleDateString()}
                                            </span>
                                        )}
                                        <span className="capitalize">{user.profession} · {user.currency}</span>
                                    </div>
                                </div>

                                <div className="flex gap-2 mt-3">
                                    <button
                                        onClick={() => handleApprove(user)}
                                        className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2 bg-green-500 text-white text-xs font-semibold rounded-xl hover:bg-green-600 transition-colors"
                                    >
                                        <Check className="w-3.5 h-3.5" /> Approve
                                    </button>
                                    <button
                                        onClick={() => handleReject(user)}
                                        className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2 bg-card border border-red-500/30 text-red-400 text-xs font-semibold rounded-xl hover:bg-red-500/10 transition-colors"
                                    >
                                        <X className="w-3.5 h-3.5" /> Reject
                                    </button>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>

            {/* Active Subscribers */}
            <div>
                <h2 className="text-base font-semibold text-foreground mb-3 flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-green-500" />
                    Active Subscribers
                </h2>

                {paid.length === 0 ? (
                    <div className="bg-card border border-border rounded-2xl p-8 text-center">
                        <p className="text-sm text-muted-foreground">No active subscribers yet</p>
                    </div>
                ) : (
                    <div className="bg-card border border-border rounded-2xl overflow-hidden">
                        {/* Mobile: Cards */}
                        <div className="md:hidden divide-y divide-border">
                            {paid.map((user) => (
                                <div key={user.id} className="p-4 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-green-500/10 flex items-center justify-center text-xs font-bold text-green-500">
                                            {user.name.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-foreground">{user.name}</p>
                                            <p className="text-[11px] text-muted-foreground">
                                                {user.nextBillingDate
                                                    ? `Renews ${new Date(user.nextBillingDate).toLocaleDateString()}`
                                                    : "Active"
                                                }
                                            </p>
                                        </div>
                                    </div>
                                    <span className="px-2 py-0.5 bg-green-500/10 text-green-400 text-[10px] font-bold rounded-md uppercase">
                                        Pro
                                    </span>
                                </div>
                            ))}
                        </div>

                        {/* Desktop: Table */}
                        <table className="hidden md:table w-full text-left">
                            <thead className="bg-secondary/50 text-muted-foreground text-xs uppercase tracking-wider">
                                <tr>
                                    <th className="p-4">Subscriber</th>
                                    <th className="p-4">Paid Since</th>
                                    <th className="p-4">Next Billing</th>
                                    <th className="p-4">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {paid.map((user) => (
                                    <tr key={user.id} className="hover:bg-secondary/30 transition-colors">
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-green-500/10 flex items-center justify-center text-xs font-bold text-green-500">
                                                    {user.name.charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-medium text-foreground">{user.name}</p>
                                                    <p className="text-[11px] text-muted-foreground">{user.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4 text-sm text-muted-foreground">
                                            {user.paidAt ? new Date(user.paidAt).toLocaleDateString() : "—"}
                                        </td>
                                        <td className="p-4 text-sm text-muted-foreground">
                                            {user.nextBillingDate ? new Date(user.nextBillingDate).toLocaleDateString() : "—"}
                                        </td>
                                        <td className="p-4">
                                            <span className="px-2 py-0.5 bg-green-500/10 text-green-400 text-[10px] font-bold rounded-md uppercase">
                                                Active
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    )
}
