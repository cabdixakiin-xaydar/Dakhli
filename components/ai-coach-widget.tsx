"use client"

import { useEffect, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Sparkles, X, TrendingUp, AlertTriangle, CheckCircle } from "lucide-react"
import { useAppState } from "@/lib/store"
import { calculateFinancialHealth } from "@/lib/financial-health"
import { generateAICoachMessages, getPrimaryMessage, type AICoachMessage } from "@/lib/ai-coach"
import { cn } from "@/lib/utils"

export function AICoachWidget() {
    const { transactions, dues, savingsGoals, profile } = useAppState()
    const [currentMessage, setCurrentMessage] = useState<AICoachMessage | null>(null)
    const [allMessages, setAllMessages] = useState<AICoachMessage[]>([])
    const [isDismissed, setIsDismissed] = useState(false)
    const [messageIndex, setMessageIndex] = useState(0)

    useEffect(() => {
        // Calculate financial health
        const signals = calculateFinancialHealth(
            transactions.map((tx) => ({
                ...tx,
                userId: "",
                createdAt: new Date(),
                updatedAt: new Date(),
            })),
            dues.map((d) => ({
                ...d,
                userId: "",
                createdAt: new Date(),
                updatedAt: new Date(),
            })),
            savingsGoals.map((g) => ({
                ...g,
                userId: "",
                createdAt: new Date(),
                updatedAt: new Date(),
            })),
            profile.spendingLimit,
        )

        // Generate AI messages
        const messages = generateAICoachMessages(signals)
        setAllMessages(messages)

        // Set primary message
        const primary = getPrimaryMessage(messages)
        setCurrentMessage(primary)
    }, [transactions, dues, savingsGoals, profile.spendingLimit])

    // Rotate through messages every 10 seconds
    useEffect(() => {
        if (allMessages.length <= 1) return

        const interval = setInterval(() => {
            setMessageIndex((prev) => (prev + 1) % allMessages.length)
        }, 10000)

        return () => clearInterval(interval)
    }, [allMessages.length])

    useEffect(() => {
        if (allMessages.length > 0) {
            setCurrentMessage(allMessages[messageIndex])
        }
    }, [messageIndex, allMessages])

    if (!currentMessage || isDismissed) return null

    const getIcon = () => {
        switch (currentMessage.severity) {
            case "success":
                return <CheckCircle className="w-5 h-5" />
            case "warning":
                return <AlertTriangle className="w-5 h-5" />
            default:
                return <TrendingUp className="w-5 h-5" />
        }
    }

    const getSeverityColor = () => {
        switch (currentMessage.severity) {
            case "success":
                return "from-green-500/20 to-green-500/5 border-green-500/30"
            case "warning":
                return "from-orange-500/20 to-orange-500/5 border-orange-500/30"
            default:
                return "from-primary/20 to-primary/5 border-primary/30"
        }
    }

    const getIconColor = () => {
        switch (currentMessage.severity) {
            case "success":
                return "text-green-500"
            case "warning":
                return "text-orange-500"
            default:
                return "text-primary"
        }
    }

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.95 }}
                className={cn("relative bg-gradient-to-br rounded-xl sm:rounded-2xl border p-3 sm:p-4 overflow-hidden", getSeverityColor())}
            >
                {/* Animated background sparkle */}
                <motion.div
                    animate={{
                        rotate: [0, 360],
                        scale: [1, 1.2, 1],
                    }}
                    transition={{
                        duration: 20,
                        repeat: Number.POSITIVE_INFINITY,
                        ease: "linear",
                    }}
                    className="absolute -top-10 -right-10 w-32 h-32 opacity-10"
                >
                    <Sparkles className="w-full h-full" />
                </motion.div>

                <div className="relative flex items-start gap-2 sm:gap-3">
                    {/* Icon */}
                    <motion.div
                        animate={{
                            scale: [1, 1.1, 1],
                        }}
                        transition={{
                            duration: 2,
                            repeat: Number.POSITIVE_INFINITY,
                            ease: "easeInOut",
                        }}
                        className={cn("w-9 h-9 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-card flex items-center justify-center flex-shrink-0", getIconColor())}
                    >
                        {getIcon()}
                    </motion.div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-1">
                            <h3 className="text-xs sm:text-sm font-semibold text-foreground flex items-center gap-1.5 sm:gap-2">
                                <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary" />
                                AI Financial Coach
                            </h3>
                            <button
                                onClick={() => setIsDismissed(true)}
                                className="p-1 rounded-lg hover:bg-muted/50 transition-colors text-muted-foreground hover:text-foreground shrink-0"
                            >
                                <X className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                            </button>
                        </div>

                        <AnimatePresence mode="wait">
                            <motion.p
                                key={messageIndex}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.3 }}
                                className="text-xs sm:text-sm text-foreground/90 leading-relaxed"
                            >
                                {currentMessage.message}
                            </motion.p>
                        </AnimatePresence>

                        {/* Message indicator dots */}
                        {allMessages.length > 1 && (
                            <div className="flex items-center gap-1 sm:gap-1.5 mt-2 sm:mt-3">
                                {allMessages.map((_, index) => (
                                    <motion.button
                                        key={index}
                                        onClick={() => setMessageIndex(index)}
                                        className={cn(
                                            "h-1 sm:h-1.5 rounded-full transition-all",
                                            index === messageIndex ? "w-5 sm:w-6 bg-primary" : "w-1 sm:w-1.5 bg-muted-foreground/30",
                                        )}
                                        whileHover={{ scale: 1.2 }}
                                        whileTap={{ scale: 0.9 }}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </motion.div>
        </AnimatePresence>
    )
}
