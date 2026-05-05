"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import {
    Search, MoreHorizontal, CheckCircle, Ban,
    Check, X, Eye, AlertTriangle, Loader2
} from "lucide-react"
import { cn } from "@/lib/utils"
import { toast } from "sonner"
import {
    subscribeToAllUsers, approveSubscription, rejectSubscription,
    toggleUserStatus, type AdminUser
} from "@/lib/admin/data-service"
import { useAppState } from "@/lib/store"

export default function UsersPage() {
    const { profile } = useAppState()
    const [users, setUsers] = useState<AdminUser[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [search, setSearch] = useState("")
    const [filter, setFilter] = useState<"all" | "trial" | "paid" | "pending">("all")
    const [actionMenu, setActionMenu] = useState<string | null>(null)
    const [currentPage, setCurrentPage] = useState(1)
    const ITEMS_PER_PAGE = 10

    useEffect(() => {
        const unsub = subscribeToAllUsers((allUsers) => {
            setUsers(allUsers.filter(u => u.role === "user"))
            setIsLoading(false)
        })
        return () => unsub()
    }, [])

    const filtered = users.filter((u) => {
        const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) ||
            u.email.toLowerCase().includes(search.toLowerCase())
        if (!matchSearch) return false
        if (filter === "trial") return u.subscriptionStatus === "trial"
        if (filter === "paid") return u.subscriptionStatus === "paid" || u.subscriptionStatus === "active"
        if (filter === "pending") return u.paymentConfirmationStatus === "pending"
        return true
    })

    useEffect(() => {
        setCurrentPage(1)
    }, [search, filter])

    const paginatedUsers = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE)
    const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE)

    const handleApprove = async (user: AdminUser) => {
        if (user.paymentConfirmationStatus === "pending") {
            const confirmMsg = `User: ${user.name}\nName: ${user.paymentSenderName || 'N/A'}\nPhone: ${user.paymentSenderPhone || 'N/A'}\n\nDo you want to confirm?`
            if (!window.confirm(confirmMsg)) {
                return
            }
        }

        try {
            await approveSubscription(user.id, profile.name || "Admin")
            toast.success("Subscription Activated", {
                description: `${user.name} is now Pro!`,
            })
        } catch (error: any) {
            console.error("Approval error:", error)
            toast.error("Failed to approve subscription", {
                description: error?.message || "Please check the console for details.",
            })
        }
        setActionMenu(null)
    }

    const handleReject = async (user: AdminUser) => {
        try {
            await rejectSubscription(user.id, profile.name || "Admin")
            toast.error("Payment Rejected", { description: `${user.name}'s request denied.` })
        } catch {
            toast.error("Failed to reject")
        }
        setActionMenu(null)
    }

    const handleToggleStatus = async (user: AdminUser) => {
        try {
            await toggleUserStatus(user.id, user.status, profile.name || "Admin")
            toast.success("Status Updated")
        } catch {
            toast.error("Failed to update status")
        }
        setActionMenu(null)
    }

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="w-7 h-7 text-primary animate-spin" />
            </div>
        )
    }

    return (
        <div className="space-y-5" onClick={() => setActionMenu(null)}>
            {/* Header */}
            <div>
                <h1 className="text-xl md:text-2xl font-bold text-foreground mb-1">Users</h1>
                <p className="text-sm text-muted-foreground">
                    {users.length} total users · {users.filter(u => u.subscriptionStatus === "paid" || u.subscriptionStatus === "active").length} paid
                </p>
            </div>

            {/* Controls */}
            <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                        type="text"
                        placeholder="Search by name or email..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full bg-card border border-border rounded-xl pl-10 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary/40 transition-colors"
                    />
                </div>
                <div className="flex gap-1.5 overflow-x-auto hide-scrollbar">
                    {(["all", "trial", "paid", "pending"] as const).map((f) => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={cn(
                                "px-3 py-2 rounded-lg text-xs font-medium capitalize whitespace-nowrap transition-colors",
                                filter === f
                                    ? "bg-primary text-primary-foreground"
                                    : "bg-card text-muted-foreground border border-border hover:bg-secondary"
                            )}
                        >
                            {f}
                        </button>
                    ))}
                </div>
            </div>

            {/* Mobile: Card Layout */}
            <div className="md:hidden space-y-3">
                {paginatedUsers.map((user) => (
                    <motion.div
                        key={user.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-card border border-border rounded-2xl p-4"
                    >
                        <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center text-xs font-bold text-muted-foreground">
                                    {user.name.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-foreground">{user.name}</p>
                                    <p className="text-[11px] text-muted-foreground">{user.email}</p>
                                </div>
                            </div>
                            <span className={cn(
                                "px-2 py-0.5 rounded-md text-[10px] font-bold uppercase",
                                (user.subscriptionStatus === "paid" || user.subscriptionStatus === "active") ? "bg-green-500/10 text-green-400" :
                                    user.subscriptionStatus === "trial" ? "bg-yellow-500/10 text-yellow-400" :
                                        "bg-red-500/10 text-red-400"
                            )}>
                                {user.subscriptionStatus || "trial"}
                            </span>
                        </div>

                        <div className="flex items-center justify-between text-[11px] text-muted-foreground mb-3">
                            <span>{user.profession}</span>
                            <span>Activity: {user.activityScore}%</span>
                        </div>

                        {/* Payment Details if Pending */}
                        {user.paymentConfirmationStatus === "pending" && (
                            <div className="bg-muted/50 rounded-lg p-3 mb-3 border border-border">
                                <p className="text-[10px] font-bold text-muted-foreground uppercase mb-1">Payment Details</p>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm font-medium text-foreground">{user.paymentSenderName || "No Name"}</span>
                                    <span className="text-xs text-muted-foreground font-mono">{user.paymentSenderPhone || "No Phone"}</span>
                                </div>
                            </div>
                        )}

                        {/* Quick Actions */}
                        {user.paymentConfirmationStatus === "pending" && (
                            <div className="flex gap-2">
                                <button
                                    onClick={() => handleApprove(user)}
                                    className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-green-500/10 text-green-400 text-xs font-medium rounded-lg hover:bg-green-500/20 transition-colors"
                                >
                                    <Check className="w-3.5 h-3.5" /> Approve
                                </button>
                                <button
                                    onClick={() => handleReject(user)}
                                    className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-red-500/10 text-red-400 text-xs font-medium rounded-lg hover:bg-red-500/20 transition-colors"
                                >
                                    <X className="w-3.5 h-3.5" /> Reject
                                </button>
                            </div>
                        )}
                    </motion.div>
                ))}
            </div>

            {/* Desktop: Table Layout */}
            <div className="hidden md:block bg-card border border-border rounded-2xl overflow-visible">
                <table className="w-full text-left">
                    <thead className="bg-secondary/50 text-muted-foreground text-xs uppercase tracking-wider font-medium">
                        <tr>
                            <th className="p-4 rounded-tl-2xl">User</th>
                            <th className="p-4">Status</th>
                            <th className="p-4">Plan</th>
                            <th className="p-4">Activity</th>
                            <th className="p-4 text-right rounded-tr-2xl">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                        {paginatedUsers.map((user) => (
                            <tr key={user.id} className="hover:bg-secondary/30 transition-colors group relative">
                                <td className="p-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-xs font-bold text-muted-foreground">
                                            {user.name.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-foreground">{user.name}</p>
                                            <p className="text-[11px] text-muted-foreground">{user.email}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="p-4">
                                    <div className="flex items-center gap-1.5">
                                        {user.status === "active" ? (
                                            <CheckCircle className="w-3.5 h-3.5 text-green-500" />
                                        ) : (
                                            <Ban className="w-3.5 h-3.5 text-red-500" />
                                        )}
                                        <span className="text-xs text-muted-foreground capitalize">{user.status}</span>
                                    </div>
                                </td>
                                <td className="p-4">
                                    <span className={cn(
                                        "px-2 py-0.5 rounded-md text-[10px] font-bold uppercase",
                                        (user.subscriptionStatus === "paid" || user.subscriptionStatus === "active") ? "bg-green-500/10 text-green-400" :
                                            user.subscriptionStatus === "trial" ? "bg-yellow-500/10 text-yellow-400" :
                                                "bg-red-500/10 text-red-400"
                                    )}>
                                        {user.subscriptionStatus || "trial"}
                                    </span>
                                </td>
                                <td className="p-4">
                                    <div className="flex items-center gap-2">
                                        <div className="w-16 h-1.5 bg-secondary rounded-full overflow-hidden">
                                            <div
                                                className={cn(
                                                    "h-full rounded-full",
                                                    user.activityScore > 50 ? "bg-green-500" : "bg-yellow-500"
                                                )}
                                                style={{ width: `${user.activityScore}%` }}
                                            />
                                        </div>
                                        <span className="text-[11px] text-muted-foreground">{user.activityScore}%</span>
                                    </div>
                                </td>
                                <td className="p-4 text-right relative">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation()
                                            setActionMenu(actionMenu === user.id ? null : user.id)
                                        }}
                                        className={cn(
                                            "p-2 rounded-lg transition-colors",
                                            actionMenu === user.id
                                                ? "text-foreground bg-secondary"
                                                : "text-muted-foreground hover:bg-secondary"
                                        )}
                                    >
                                        <MoreHorizontal className="w-4 h-4" />
                                    </button>

                                    {actionMenu === user.id && (
                                        <div className="absolute right-4 top-12 w-56 bg-card border border-border rounded-xl shadow-2xl z-50 p-1 animate-in fade-in zoom-in-95 duration-150">
                                            {user.paymentConfirmationStatus === "pending" && (
                                                <>
                                                    <div className="px-3 py-2 bg-muted/50 rounded-lg mb-1">
                                                        <p className="text-[10px] font-bold text-muted-foreground uppercase mb-1">Payment Details</p>
                                                        <p className="text-xs font-medium text-foreground">{user.paymentSenderName || "No Name"}</p>
                                                        <p className="text-xs text-muted-foreground font-mono">{user.paymentSenderPhone || "No Phone"}</p>
                                                    </div>
                                                    <button
                                                        onClick={() => handleApprove(user)}
                                                        className="flex items-center gap-2.5 px-3 py-2 text-xs text-green-400 hover:bg-green-500/10 rounded-lg w-full text-left transition-colors"
                                                    >
                                                        <Check className="w-3.5 h-3.5" /> Approve Payment
                                                    </button>
                                                    <button
                                                        onClick={() => handleReject(user)}
                                                        className="flex items-center gap-2.5 px-3 py-2 text-xs text-red-400 hover:bg-red-500/10 rounded-lg w-full text-left transition-colors"
                                                    >
                                                        <X className="w-3.5 h-3.5" /> Reject Payment
                                                    </button>
                                                    <div className="h-px bg-border my-1" />
                                                </>
                                            )}
                                            <button
                                                onClick={() => handleToggleStatus(user)}
                                                className="flex items-center gap-2.5 px-3 py-2 text-xs text-yellow-400 hover:bg-yellow-500/10 rounded-lg w-full text-left transition-colors"
                                            >
                                                <AlertTriangle className="w-3.5 h-3.5" />
                                                {user.status === "active" ? "Suspend" : "Activate"}
                                            </button>
                                        </div>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {filtered.length === 0 && (
                    <div className="p-8 text-center text-muted-foreground text-sm">
                        No users match your search.
                    </div>
                )}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-card border border-border rounded-2xl p-4">
                    <p className="text-sm text-muted-foreground">
                        Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} to {Math.min(currentPage * ITEMS_PER_PAGE, filtered.length)} of {filtered.length} users
                    </p>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                            disabled={currentPage === 1}
                            className="px-4 py-2 rounded-lg text-sm font-medium bg-secondary text-foreground hover:bg-secondary/80 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            Previous
                        </button>
                        <button
                            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                            disabled={currentPage === totalPages}
                            className="px-4 py-2 rounded-lg text-sm font-medium bg-secondary text-foreground hover:bg-secondary/80 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            Next
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}
