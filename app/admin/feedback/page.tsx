"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { 
    MessageSquare, Users, TrendingUp, Filter, 
    Calendar, Briefcase, DollarSign, Target,
    Loader2
} from "lucide-react"
import { getTrialFeedback, type TrialExitData } from "@/lib/admin/data-service"
import { cn } from "@/lib/utils"

export default function FeedbackPage() {
    const [feedback, setFeedback] = useState<TrialExitData[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [filter, setFilter] = useState("all")

    useEffect(() => {
        getTrialFeedback().then((data) => {
            setFeedback(data)
            setIsLoading(false)
        })
    }, [])

    const industries = Array.from(new Set(feedback.map(f => f.industry))).filter(Boolean)
    const filteredFeedback = filter === "all" 
        ? feedback 
        : feedback.filter(f => f.industry === filter)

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
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-xl md:text-2xl font-bold text-foreground mb-1">User Feedback</h1>
                    <p className="text-sm text-muted-foreground">Insights from trial users and exits</p>
                </div>

                <div className="flex items-center gap-2">
                    <Filter className="w-4 h-4 text-muted-foreground" />
                    <select 
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        className="bg-card border border-border rounded-xl px-3 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary/50"
                    >
                        <option value="all">All Industries</option>
                        {industries.map(ind => (
                            <option key={ind} value={ind}>{ind}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="bg-card border border-border rounded-2xl p-4">
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold mb-1">Total Responses</p>
                    <p className="text-2xl font-black text-foreground">{feedback.length}</p>
                </div>
                <div className="bg-card border border-border rounded-2xl p-4">
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold mb-1">Sentiment</p>
                    <p className="text-2xl font-black text-green-500">
                        {feedback.length > 0 
                            ? Math.round((feedback.filter(f => f.convertedToPaid).length / feedback.length) * 100)
                            : 0}%
                        <span className="text-[10px] text-muted-foreground font-medium ml-1">Positive</span>
                    </p>
                </div>
            </div>

            {/* Feedback List */}
            <div className="space-y-3">
                {filteredFeedback.length === 0 ? (
                    <div className="bg-card border border-border rounded-2xl p-12 text-center">
                        <MessageSquare className="w-8 h-8 text-muted-foreground mx-auto mb-3 opacity-20" />
                        <p className="text-sm text-muted-foreground">No feedback entries found</p>
                    </div>
                ) : (
                    filteredFeedback.map((entry, i) => (
                        <motion.div
                            key={entry.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.05 }}
                            className="bg-card border border-border rounded-2xl p-5 hover:border-primary/20 transition-colors"
                        >
                            <div className="flex flex-col lg:flex-row gap-6">
                                {/* Left Section: User Summary */}
                                <div className="lg:w-1/3 flex flex-col gap-3">
                                    <div className="flex items-center gap-3">
                                        <div className={cn(
                                            "w-10 h-10 rounded-xl flex items-center justify-center font-bold text-lg",
                                            entry.convertedToPaid ? "bg-green-500/10 text-green-500" : "bg-muted text-muted-foreground"
                                        )}>
                                            {entry.convertedToPaid ? "💰" : "👤"}
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-foreground">
                                                {entry.industry || "Freelancer"}
                                            </p>
                                            <p className="text-[11px] text-muted-foreground">
                                                {new Date(entry.completedAt).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 gap-2">
                                        <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                                            <Briefcase className="w-3 h-3" />
                                            <span>{entry.experienceLevel || "Experience N/A"}</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                                            <DollarSign className="w-3 h-3" />
                                            <span>{entry.incomeLevel || "Income N/A"}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Right Section: Answers */}
                                <div className="lg:w-2/3 grid grid-cols-1 md:grid-cols-2 gap-4 border-t lg:border-t-0 lg:border-l border-border pt-4 lg:pt-0 lg:pl-6">
                                    <div className="space-y-1">
                                        <p className="text-[10px] uppercase font-black text-muted-foreground flex items-center gap-1">
                                            <Target className="w-3 h-3" /> Main Problem
                                        </p>
                                        <p className="text-sm text-foreground font-medium">{entry.mainProblem || "Not specified"}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-[10px] uppercase font-black text-muted-foreground flex items-center gap-1">
                                            <TrendingUp className="w-3 h-3" /> How Dakhli Helped
                                        </p>
                                        <p className="text-sm text-foreground font-medium">{entry.howDakhliHelped || "Not specified"}</p>
                                    </div>
                                    <div className="md:col-span-2 space-y-1">
                                        <p className="text-[10px] uppercase font-black text-muted-foreground flex items-center gap-1">
                                            <MessageSquare className="w-3 h-3" /> Sentiment
                                        </p>
                                        <p className={cn(
                                            "text-sm font-bold",
                                            entry.convertedToPaid ? "text-green-500" : "text-yellow-500"
                                        )}>
                                            {entry.worthSubscription}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    ))
                )}
            </div>
        </div>
    )
}
