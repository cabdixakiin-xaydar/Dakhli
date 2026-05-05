"use client"

import { motion, AnimatePresence } from "framer-motion"
import { CheckCircle2, X } from "lucide-react"
import { useEffect } from "react"

interface SuccessModalProps {
    isOpen: boolean
    onClose: () => void
    title: string
    description?: string
    autoDismiss?: boolean
    autoDismissDelay?: number
}

export function SuccessModal({
    isOpen,
    onClose,
    title,
    description,
    autoDismiss = true,
    autoDismissDelay = 2000,
}: SuccessModalProps) {
    useEffect(() => {
        if (isOpen && autoDismiss) {
            const timer = setTimeout(() => {
                onClose()
            }, autoDismissDelay)
            return () => clearTimeout(timer)
        }
    }, [isOpen, autoDismiss, autoDismissDelay, onClose])

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
                    />

                    {/* Modal */}
                    <div className="fixed inset-0 flex items-center justify-center z-50 p-4 pointer-events-none">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            transition={{ type: "spring", duration: 0.5 }}
                            className="bg-card border border-border rounded-3xl p-6 md:p-8 shadow-2xl max-w-md w-full pointer-events-auto relative"
                        >
                            {/* Close Button */}
                            <button
                                onClick={onClose}
                                className="absolute top-4 right-4 p-2 rounded-full hover:bg-muted transition-colors"
                            >
                                <X className="w-5 h-5 text-muted-foreground" />
                            </button>

                            {/* Success Icon */}
                            <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                                className="flex justify-center mb-6"
                            >
                                <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center">
                                    <CheckCircle2 className="w-12 h-12 text-primary" />
                                </div>
                            </motion.div>

                            {/* Content */}
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 }}
                                className="text-center"
                            >
                                <h3 className="text-2xl font-bold text-foreground mb-2">{title}</h3>
                                {description && (
                                    <p className="text-muted-foreground">{description}</p>
                                )}
                            </motion.div>

                            {/* Progress Bar (if auto-dismiss) */}
                            {autoDismiss && (
                                <motion.div
                                    initial={{ scaleX: 1 }}
                                    animate={{ scaleX: 0 }}
                                    transition={{ duration: autoDismissDelay / 1000, ease: "linear" }}
                                    className="absolute bottom-0 left-0 right-0 h-1 bg-primary rounded-b-3xl origin-left"
                                />
                            )}
                        </motion.div>
                    </div>
                </>
            )}
        </AnimatePresence>
    )
}
