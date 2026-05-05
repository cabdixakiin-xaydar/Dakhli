"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { Loader2, TrendingUp, BarChart3, Users } from "lucide-react"
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid,
    Tooltip, ResponsiveContainer, BarChart, Bar, Cell
} from "recharts"
import {
    subscribeToAllUsers, getFinancialStats, deriveSystemStats,
    type AdminUser, type AdminFinanceStat
} from "@/lib/admin/data-service"
import { cn } from "@/lib/utils"

const CHART_COLORS = [
    "oklch(0.75 0.18 145)", // primary green
    "#22c55e",
    "#3b82f6",
    "#a855f7",
    "#f59e0b",
    "#ec4899",
    "#14b8a6",
]

export default function AnalyticsPage() {
    const [users, setUsers] = useState<AdminUser[]>([])
    const [finance, setFinance] = useState<AdminFinanceStat[]>([])
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        const unsub = subscribeToAllUsers((allUsers) => {
            setUsers(allUsers.filter(u => u.role === "user"))
            setIsLoading(false)
        })
        getFinancialStats().then(setFinance)
        return () => unsub()
    }, [])

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="w-7 h-7 text-primary animate-spin" />
            </div>
        )
    }

    const stats = deriveSystemStats(users)

    // Profession distribution
    const professionMap = new Map<string, number>()
    users.forEach(u => {
        const prof = u.profession || "Unspecified"
        professionMap.set(prof, (professionMap.get(prof) || 0) + 1)
    })
    const professionData = Array.from(professionMap.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 7)
        .map(([name, count]) => ({ name, count }))

    // Monthly signups
    const signupsByMonth = (() => {
        const map = new Map<string, number>()
        const months = Array.from({ length: 6 }).map((_, i) => {
            const d = new Date()
            d.setMonth(d.getMonth() - i)
            return d.toLocaleDateString("en-US", { month: "short" })
        }).reverse()
        months.forEach(m => map.set(m, 0))
        users.forEach(u => {
            const d = new Date(u.joinedAt)
            const key = d.toLocaleDateString("en-US", { month: "short" })
            if (map.has(key)) map.set(key, (map.get(key) || 0) + 1)
        })
        return Array.from(map.entries()).map(([month, count]) => ({ month, users: count }))
    })()

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-xl md:text-2xl font-bold text-foreground mb-1">Analytics</h1>
                <p className="text-sm text-muted-foreground">Platform performance and user insights</p>
            </div>

            {/* Quick Stats Row */}
            <div className="grid grid-cols-3 gap-3">
                <div className="bg-card border border-border rounded-2xl p-4 text-center">
                    <TrendingUp className="w-5 h-5 text-primary mx-auto mb-2" />
                    <p className="text-lg font-bold text-foreground">{stats.conversionRate.toFixed(1)}%</p>
                    <p className="text-[11px] text-muted-foreground">Conversion Rate</p>
                </div>
                <div className="bg-card border border-border rounded-2xl p-4 text-center">
                    <BarChart3 className="w-5 h-5 text-blue-400 mx-auto mb-2" />
                    <p className="text-lg font-bold text-foreground">{stats.totalUsers}</p>
                    <p className="text-[11px] text-muted-foreground">Total Users</p>
                </div>
                <div className="bg-card border border-border rounded-2xl p-4 text-center">
                    <Users className="w-5 h-5 text-green-400 mx-auto mb-2" />
                    <p className="text-lg font-bold text-foreground">{stats.activeSubscriptions}</p>
                    <p className="text-[11px] text-muted-foreground">Paid Users</p>
                </div>
            </div>

            {/* Platform Volume Chart */}
            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-card border border-border rounded-2xl p-4 md:p-5"
            >
                <h3 className="text-sm font-semibold text-foreground mb-4">Platform Volume (6 months)</h3>
                <div className="h-[220px] md:h-[280px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={finance}>
                            <defs>
                                <linearGradient id="gradIncome" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.2} />
                                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="gradExpense" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.15} />
                                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                            <XAxis dataKey="date" stroke="var(--muted-foreground)" axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
                            <YAxis stroke="var(--muted-foreground)" axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: "var(--card)",
                                    border: "1px solid var(--border)",
                                    borderRadius: "12px",
                                    fontSize: "12px",
                                }}
                                labelStyle={{ color: "var(--foreground)" }}
                            />
                            <Area type="monotone" dataKey="income" name="Income" stroke="#22c55e" strokeWidth={2} fillOpacity={1} fill="url(#gradIncome)" />
                            <Area type="monotone" dataKey="expense" name="Expenses" stroke="#ef4444" strokeWidth={2} fillOpacity={1} fill="url(#gradExpense)" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </motion.div>

            {/* Two Column: Signups + Professions */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* User Acquisition */}
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-card border border-border rounded-2xl p-4 md:p-5"
                >
                    <h3 className="text-sm font-semibold text-foreground mb-4">User Acquisition</h3>
                    <div className="h-[200px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={signupsByMonth}>
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                                <XAxis dataKey="month" stroke="var(--muted-foreground)" axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
                                <YAxis stroke="var(--muted-foreground)" axisLine={false} tickLine={false} tick={{ fontSize: 11 }} allowDecimals={false} />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: "var(--card)",
                                        border: "1px solid var(--border)",
                                        borderRadius: "12px",
                                        fontSize: "12px",
                                    }}
                                />
                                <Bar dataKey="users" name="Signups" fill="oklch(0.75 0.18 145)" radius={[6, 6, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>

                {/* Profession Breakdown */}
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25 }}
                    className="bg-card border border-border rounded-2xl p-4 md:p-5"
                >
                    <h3 className="text-sm font-semibold text-foreground mb-4">Profession Breakdown</h3>
                    <div className="space-y-3">
                        {professionData.length > 0 ? professionData.map((item, i) => {
                            const pct = users.length > 0 ? (item.count / users.length) * 100 : 0
                            return (
                                <div key={item.name} className="space-y-1">
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs text-foreground font-medium truncate max-w-[200px]">{item.name}</span>
                                        <span className="text-[11px] text-muted-foreground">{item.count} ({pct.toFixed(0)}%)</span>
                                    </div>
                                    <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                                        <div
                                            className="h-full rounded-full transition-all duration-500"
                                            style={{
                                                width: `${pct}%`,
                                                backgroundColor: CHART_COLORS[i % CHART_COLORS.length],
                                            }}
                                        />
                                    </div>
                                </div>
                            )
                        }) : (
                            <p className="text-xs text-muted-foreground text-center py-4">No profession data</p>
                        )}
                    </div>
                </motion.div>
            </div>
        </div>
    )
}
