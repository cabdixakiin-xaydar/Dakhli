"use client"

import { motion, AnimatePresence } from "framer-motion"
import { X, Lock, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"

interface LockedStateProps {
    onUpgrade: () => void
}

export function LockedState({ onUpgrade }: LockedStateProps) {
    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-background/95 backdrop-blur-md z-50 flex items-center justify-center p-4"
            >
                <motion.div
                    initial={{ scale: 0.9, y: 20 }}
                    animate={{ scale: 1, y: 0 }}
                    className="bg-card border-2 border-primary rounded-3xl p-8 md:p-12 max-w-2xl w-full text-center"
                >
                    {/* Icon */}
                    <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Lock className="w-10 h-10 text-primary" />
                    </div>

                    {/* Heading */}
                    <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                        Your Trial Has Ended
                    </h2>
                    <p className="text-xl text-muted-foreground mb-8">
                        Unlock full access for just $2.50/month
                    </p>

                    {/* Features Reminder */}
                    <div className="bg-muted/50 rounded-2xl p-6 mb-8 text-left">
                        <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                            <Sparkles className="w-5 h-5 text-primary" />
                            What You'll Get:
                        </h3>
                        <ul className="space-y-3 text-muted-foreground text-sm">
                            <li className="flex items-start gap-3">
                                <span className="text-primary font-bold">✓</span>
                                <span>AI personal finance coach with unlimited insights</span>
                            </li>
                            <li className="flex items-start gap-3">
                                <span className="text-primary font-bold">✓</span>
                                <span>Unlimited transactions and budget tracking</span>
                            </li>
                            <li className="flex items-start gap-3">
                                <span className="text-primary font-bold">✓</span>
                                <span>Monthly performance reports & analysis</span>
                            </li>
                            <li className="flex items-start gap-3">
                                <span className="text-primary font-bold">✓</span>
                                <span>Smart reminders and due date tracking</span>
                            </li>
                            <li className="flex items-start gap-3">
                                <span className="text-primary font-bold">✓</span>
                                <span>Cancel anytime • Support the mission</span>
                            </li>
                        </ul>
                    </div>

                    {/* CTA */}
                    <Button
                        onClick={onUpgrade}
                        size="lg"
                        className="w-full text-lg h-16 rounded-2xl mb-4 font-bold"
                    >
                        Subscribe Now for $2.50
                    </Button>

                    <p className="text-sm text-muted-foreground">
                        One-time payment • No subscriptions • Lifetime access
                    </p>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    )
}
