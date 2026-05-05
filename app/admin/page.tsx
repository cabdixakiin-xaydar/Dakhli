"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import {
    Users, DollarSign, CreditCard, TrendingUp,
    ArrowUpRight, Loader2, Clock
} from "lucide-react"
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid,
    Tooltip, ResponsiveContainer, PieChart, Pie, Cell
} from "recharts"
import {
    subscribeToAllUsers, deriveSystemStats, getFinancialStats,
    getAuditLogs, getTrialFeedback,
    type AdminUser, type SystemStats, type AdminFinanceStat, type AdminAuditLog, type TrialExitData
} from "@/lib/admin/data-service"
import { cn } from "@/lib/utils"

const COLORS = {
    primary: "oklch(0.75 0.18 145)",
    paid: "#22c55e",
    trial: "#eab308",
    expired: "#ef4444",
}

function StatCard({ title, value, subtitle, icon: Icon, color, delay }: {
    title: string; value: string; subtitle: string; icon: any; color?: string; delay: number
}) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay, duration: 0.4 }}
            className="bg-card border border-border rounded-2xl p-4 md:p-5 relative overflow-hidden group hover:border-primary/20 transition-colors"
        >
            <div className="flex justify-between items-start mb-3">
                <div className={cn(
                    "w-9 h-9 rounded-xl flex items-center justify-center transition-colors",
                    "bg-primary/10 text-primary"
                )}>
                    <Icon className="w-[18px] h-[18px]" />
                </div>
                <ArrowUpRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <p className="text-muted-foreground text-xs font-medium mb-0.5">{title}</p>
            <p className="text-xl md:text-2xl font-bold text-foreground">{value}</p>
            <p className="text-[11px] text-muted-foreground mt-1">{subtitle}</p>
        </motion.div>
    )
}

export default function AdminOverview() {
    const [users, setUsers] = useState<AdminUser[]>([])
    const [stats, setStats] = useState<SystemStats | null>(null)
    const [finance, setFinance] = useState<AdminFinanceStat[]>([])
    const [logs, setLogs] = useState<AdminAuditLog[]>([])
    const [feedback, setFeedback] = useState<TrialExitData[]>([])
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        // Real-time user data
        const unsub = subscribeToAllUsers((allUsers) => {
            setUsers(allUsers)
            setStats(deriveSystemStats(allUsers))
            setIsLoading(false)
        })

        // One-shot data
        getFinancialStats().then(setFinance)
        getAuditLogs(10).then(setLogs)
        getTrialFeedback().then(setFeedback)

        return () => unsub()
    }, [])

    if (isLoading || !stats) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="w-7 h-7 text-primary animate-spin" />
            </div>
        )
    }

    const pieData = [
        { name: "Paid", value: stats.activeSubscriptions, fill: COLORS.paid },
        { name: "Trial", value: stats.activeTrials, fill: COLORS.trial },
        { name: "Expired", value: stats.expiredUsers, fill: COLORS.expired },
    ].filter(d => d.value > 0)

    // Monthly user signups for chart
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
                <h1 className="text-xl md:text-2xl font-bold text-foreground mb-1">Overview</h1>
                <p className="text-sm text-muted-foreground">Real-time platform metrics</p>
            </div>

            {/* Stat Cards — 1 column on tiny mobile, 2 on mobile, 4 on desktop */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
                <StatCard
                    title="Total Users"
                    value={stats.totalUsers.toLocaleString()}
                    subtitle={`${stats.activeTrials} trial · ${stats.activeSubscriptions} paid`}
                    icon={Users}
                    delay={0.05}
                />
                <StatCard
                    title="Revenue"
                    value={`$${stats.monthlyRevenue.toFixed(0)}`}
                    subtitle={`${stats.activeSubscriptions} active subscribers`}
                    icon={DollarSign}
                    delay={0.1}
                />
                <StatCard
                    title="Pending"
                    value={stats.pendingApprovals.toString()}
                    subtitle="Awaiting approval"
                    icon={CreditCard}
                    delay={0.15}
                />
                <StatCard
                    title="Conversion"
                    value={`${stats.conversionRate.toFixed(1)}%`}
                    subtitle="Trial → Paid"
                    icon={TrendingUp}
                    delay={0.2}
                />
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* User Growth Chart */}
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25 }}
                    className="lg:col-span-2 bg-card border border-border rounded-2xl p-4 md:p-5"
                >
                    <h3 className="text-sm font-semibold text-foreground mb-4">User Signups</h3>
                    <div className="h-[220px] md:h-[260px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={signupsByMonth}>
                                <defs>
                                    <linearGradient id="gradUsers" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor={COLORS.primary} stopOpacity={0.2} />
                                        <stop offset="95%" stopColor={COLORS.primary} stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                                <XAxis
                                    dataKey="month"
                                    stroke="var(--muted-foreground)"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 11 }}
                                />
                                <YAxis
                                    stroke="var(--muted-foreground)"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 11 }}
                                    allowDecimals={false}
                                />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: "var(--card)",
                                        border: "1px solid var(--border)",
                                        borderRadius: "12px",
                                        fontSize: "12px",
                                    }}
                                    labelStyle={{ color: "var(--foreground)" }}
                                    itemStyle={{ color: "var(--foreground)" }}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="users"
                                    stroke={COLORS.primary}
                                    strokeWidth={2}
                                    fillOpacity={1}
                                    fill="url(#gradUsers)"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>

                {/* Plan Distribution Pie */}
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="bg-card border border-border rounded-2xl p-4 md:p-5"
                >
                    <h3 className="text-sm font-semibold text-foreground mb-4">Plan Distribution</h3>
                    <div className="h-[180px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={pieData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={45}
                                    outerRadius={70}
                                    paddingAngle={3}
                                    dataKey="value"
                                >
                                    {pieData.map((entry, index) => (
                                        <Cell key={index} fill={entry.fill} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: "var(--card)",
                                        border: "1px solid var(--border)",
                                        borderRadius: "12px",
                                        fontSize: "12px",
                                    }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                    {/* Legend */}
                    <div className="flex flex-wrap gap-3 mt-2 justify-center">
                        {pieData.map((d) => (
                            <div key={d.name} className="flex items-center gap-1.5">
                                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: d.fill }} />
                                <span className="text-[11px] text-muted-foreground">
                                    {d.name} ({d.value})
                                </span>
                            </div>
                        ))}
                    </div>
                </motion.div>
            </div>

            {/* Feedback Insights Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Problems Solved */}
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.35 }}
                    className="bg-card border border-border rounded-2xl p-4 md:p-5"
                >
                    <h3 className="text-sm font-semibold text-foreground mb-4 font-bold flex items-center gap-2">
                        💡 Problems Solved
                    </h3>
                    <div className="space-y-3">
                        {(() => {
                            const counts = feedback.reduce((acc, f) => {
                                acc[f.mainProblem] = (acc[f.mainProblem] || 0) + 1
                                return acc
                            }, {} as Record<string, number>)
                            
                            return Object.entries(counts)
                                .sort((a, b) => b[1] - a[1])
                                .slice(0, 4)
                                .map(([problem, count]) => {
                                    const percent = Math.round((count / feedback.length) * 100)
                                    return (
                                        <div key={problem} className="space-y-1">
                                            <div className="flex justify-between text-[11px] mb-1">
                                                <span className="text-foreground font-medium truncate pr-4">{problem}</span>
                                                <span className="text-muted-foreground">{count} users</span>
                                            </div>
                                            <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                                                <div 
                                                    className="h-full bg-primary" 
                                                    style={{ width: `${percent}%` }}
                                                />
                                            </div>
                                        </div>
                                    )
                                })
                        })()}
                        {feedback.length === 0 && (
                            <p className="text-xs text-muted-foreground text-center py-6">No feedback data yet</p>
                        )}
                    </div>
                </motion.div>

                {/* Conversion Sentiment */}
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="bg-card border border-border rounded-2xl p-4 md:p-5"
                >
                    <h3 className="text-sm font-semibold text-foreground mb-4 font-bold flex items-center gap-2">
                        📈 Conversion Sentiment
                    </h3>
                    <div className="flex flex-col items-center justify-center h-[180px]">
                        {feedback.length > 0 ? (
                            <>
                                <div className="text-5xl font-black text-primary mb-2">
                                    {Math.round((feedback.filter(f => f.convertedToPaid).length / feedback.length) * 100)}%
                                </div>
                                <p className="text-sm font-medium text-foreground">Willing to Pay</p>
                                <p className="text-[11px] text-muted-foreground mt-1">Based on {feedback.length} exit surveys</p>
                            </>
                        ) : (
                            <p className="text-xs text-muted-foreground">Waiting for more feedback...</p>
                        )}
                    </div>
                </motion.div>
            </div>

            {/* Recent Activity */}
            <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.45 }}
                className="bg-card border border-border rounded-2xl p-4 md:p-5"
            >
                <h3 className="text-sm font-semibold text-foreground mb-3">Recent Activity</h3>
                <div className="space-y-1">
                    {logs.length > 0 ? logs.map((log) => (
                        <div
                            key={log.id}
                            className="flex items-center justify-between py-2.5 px-2 rounded-lg hover:bg-secondary/50 transition-colors"
                        >
                            <div className="flex items-center gap-2.5 min-w-0">
                                <div className={cn(
                                    "w-1.5 h-1.5 rounded-full flex-shrink-0",
                                    log.status === "success" ? "bg-green-500" :
                                        log.status === "warning" ? "bg-yellow-500" : "bg-red-500"
                                )} />
                                <span className="text-xs text-muted-foreground truncate">
                                    <span className="font-medium text-foreground">{log.admin}</span> {log.action}
                                </span>
                            </div>
                            <div className="flex items-center gap-1 text-[11px] text-muted-foreground flex-shrink-0 ml-2">
                                <Clock className="w-3 h-3" />
                                <span>{log.timestamp}</span>
                            </div>
                        </div>
                    )) : (
                        <p className="text-xs text-muted-foreground text-center py-6">No recent activity</p>
                    )}
                </div>
            </motion.div>
        </div>
    )
}
