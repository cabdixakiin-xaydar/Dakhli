"use client"

import { useEffect, useState } from "react"
import { useAppState } from "@/lib/store"
import { motion, AnimatePresence } from "framer-motion"
import { Clock, Lock, Sparkles } from "lucide-react"
import Link from "next/link"

export function TrialCountdown() {
    const { profile, isLoggedIn, isLoading } = useAppState()
    const [timeLeft, setTimeLeft] = useState<{ days: number; hours: number; minutes: number } | null>(null)
    const [isExpired, setIsExpired] = useState(false)

    useEffect(() => {
        if (!profile.trialEndDate || profile.subscriptionStatus !== 'trial') return

        const calculateTimeLeft = () => {
            const end = new Date(profile.trialEndDate!).getTime()
            const now = new Date().getTime()
            const diff = end - now

            if (diff <= 0) {
                setIsExpired(true)
                setTimeLeft(null)
                return
            }

            setIsExpired(false)
            setTimeLeft({
                days: Math.floor(diff / (1000 * 60 * 60 * 24)),
                hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
                minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
            })
        }

        calculateTimeLeft()
        const timer = setInterval(calculateTimeLeft, 60000) // Update every minute

        return () => clearInterval(timer)
    }, [profile.trialEndDate, profile.subscriptionStatus])

    if (isLoading || !isLoggedIn || profile.subscriptionStatus === 'paid' || profile.subscriptionStatus === 'active') return null

    // If expired, the LockedState component will likely take over, 
    // but we can show a small "Expired" indicator if needed.
    if (isExpired) {
        return (
            <div className="fixed bottom-0 left-0 right-0 bg-red-500 text-white z-50 py-2 px-4 text-center text-sm font-medium flex items-center justify-center gap-2">
                <Lock className="w-4 h-4" />
                Trial Expired. <Link href="/upgrade" className="underline hover:text-white/80">Upgrade to restore access</Link>
            </div>
        )
    }

    if (!timeLeft) return null

    return (
        <AnimatePresence>
            <motion.div
                initial={{ y: -50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="w-full bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 text-white py-2.5 px-4 shadow-lg lg:ml-64 lg:w-[calc(100%-16rem)] relative z-50 overflow-hidden"
            >
                <div className="max-w-7xl mx-auto flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                        <div className="p-1 bg-white/20 rounded-full">
                            <Clock className="w-3 h-3 text-white" />
                        </div>
                        <span className="font-medium hidden sm:inline">Trial Active:</span>
                        <div className="flex items-baseline gap-1 font-bold font-mono">
                            <span>{timeLeft.days}d</span>
                            <span>:</span>
                            <span>{timeLeft.hours}h</span>
                            <span>:</span>
                            <span>{timeLeft.minutes}m</span>
                        </div>
                        <span className="text-white/80 ml-1">remaining</span>
                    </div>

                    <Link
                        href="/upgrade"
                        className="flex items-center gap-1.5 px-3 py-1 bg-white text-indigo-600 rounded-full text-xs font-bold hover:bg-indigo-50 transition-colors shadow-sm"
                    >
                        <Sparkles className="w-3 h-3" />
                        Upgrade Now
                    </Link>
                </div>
            </motion.div>
        </AnimatePresence>
    )
}
