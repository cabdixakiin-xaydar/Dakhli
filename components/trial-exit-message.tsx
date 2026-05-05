"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"

interface TrialExitMessageProps {
    worthSubscription: string
    onClose?: () => void
}

export function TrialExitMessage({ worthSubscription, onClose }: TrialExitMessageProps) {
    const router = useRouter()
    const isSubscribing = worthSubscription === "Absolutely worth it! 💚"
    const [redirectTimer, setRedirectTimer] = useState(5)

    useEffect(() => {
        if (isSubscribing) {
            const interval = setInterval(() => {
                setRedirectTimer((prev) => {
                    if (prev <= 1) {
                        clearInterval(interval)
                        router.push("/upgrade")
                        return 0
                    }
                    return prev - 1
                })
            }, 1000)
            return () => clearInterval(interval)
        }
    }, [isSubscribing, router])

    const handleContinue = () => {
        if (isSubscribing) {
            router.push("/upgrade")
        } else {
            onClose?.()
        }
    }

    return (
        <div className="fixed inset-0 bg-background/98 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-card border border-border rounded-3xl p-8 md:p-12 max-w-lg w-full text-center"
            >
                {isSubscribing ? (
                    <>
                        <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 0.2, type: "spring" }}
                            className="text-7xl mb-6"
                        >
                            😊
                        </motion.div>
                        <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                            Let's keep growing together!
                        </h2>
                        <p className="text-lg text-muted-foreground mb-8">
                            Join thousands of freelancers building better financial habits with Dakhli.
                        </p>
                        <Button
                            size="lg"
                            onClick={handleContinue}
                            className="w-full h-16 text-lg font-bold rounded-2xl relative overflow-hidden"
                        >
                            <span className="relative z-10">Subscribe for $2.50/month →</span>
                            <motion.div
                                className="absolute left-0 top-0 h-full bg-primary-foreground/10"
                                initial={{ width: "0%" }}
                                animate={{ width: `${(5 - redirectTimer) * 20}%` }}
                            />
                        </Button>
                        <p className="text-sm text-muted-foreground mt-4">
                            Redirecting to checkout in <span className="font-bold text-primary">{redirectTimer}s</span>...
                        </p>
                        <p className="text-xs text-muted-foreground mt-2 italic">
                            Cancel anytime • Support the mission
                        </p>
                    </>
                ) : (
                    <>
                        <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 0.2, type: "spring" }}
                            className="text-7xl mb-6"
                        >
                            😢
                        </motion.div>
                        <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                            We're sad to see you go...
                        </h2>
                        <p className="text-lg text-muted-foreground mb-6">
                            But we understand. Your feedback helps us improve for freelancers like you.
                        </p>
                        <p className="text-sm text-muted-foreground mb-8">
                            You can always come back when you're ready. Your data will be here waiting.
                        </p>
                        <Button
                            size="lg"
                            variant="outline"
                            onClick={handleContinue}
                            className="w-full h-14 text-base font-semibold rounded-2xl"
                        >
                            Close
                        </Button>
                    </>
                )}
            </motion.div>
        </div>
    )
}
