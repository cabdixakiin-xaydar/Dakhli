"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Check, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface TrialExitChecklistProps {
    onComplete: (data: TrialExitData) => void
    userId: string
}

export interface TrialExitData {
    userId: string
    industry: string
    incomeLevel: string
    experienceLevel: string
    mainProblem: string
    howDakhliHelped: string
    worthSubscription: string
    completedAt: string
}

const questions = [
    {
        id: "industry",
        question: "What's your freelancer industry?",
        options: [
            "Web Development",
            "Graphic Design",
            "Content Writing",
            "Marketing",
            "Photography/Video",
            "Consulting",
            "Other",
        ],
    },
    {
        id: "incomeLevel",
        question: "What's your income level?",
        options: [
            "$0 - $500/month",
            "$500 - $1,500/month",
            "$1,500 - $3,000/month",
            "$3,000 - $5,000/month",
            "$5,000+/month",
        ],
    },
    {
        id: "experienceLevel",
        question: "What's your experience level?",
        options: [
            "Just starting (0-1 year)",
            "Building momentum (1-3 years)",
            "Established (3-5 years)",
            "Veteran (5+ years)",
        ],
    },
    {
        id: "mainProblem",
        question: "What was your main problem?",
        options: [
            "Couldn't track income properly",
            "Overspending/no budget control",
            "Missed payments/dues",
            "No financial clarity",
            "Poor savings habits",
        ],
    },
    {
        id: "howDakhliHelped",
        question: "How did Dakhli help solve it?",
        options: [
            "Better income tracking",
            "Budget discipline (60/20/20)",
            "Never missed a due",
            "Clear financial picture",
            "Improved savings",
            "Didn't help much",
        ],
    },
    {
        id: "worthSubscription",
        question: "Is Dakhli worth $2.50/month?",
        options: [
            "Absolutely worth it! 💚",
            "Maybe, need to think",
            "Not for me right now",
        ],
    },
]

export function TrialExitChecklist({ onComplete, userId }: TrialExitChecklistProps) {
    const [currentQuestion, setCurrentQuestion] = useState(0)
    const [answers, setAnswers] = useState<Record<string, string>>({})
    const [isAnimating, setIsAnimating] = useState(false)

    const handleAnswer = (questionId: string, answer: string) => {
        if (isAnimating) return

        const newAnswers = { ...answers, [questionId]: answer }
        setAnswers(newAnswers)
        setIsAnimating(true)

        // Auto-advance to next question
        setTimeout(() => {
            if (currentQuestion < questions.length - 1) {
                setCurrentQuestion(currentQuestion + 1)
                setIsAnimating(false)
            } else {
                // All questions answered - submit
                const exitData: TrialExitData = {
                    userId,
                    industry: newAnswers.industry || "",
                    incomeLevel: newAnswers.incomeLevel || "",
                    experienceLevel: newAnswers.experienceLevel || "",
                    mainProblem: newAnswers.mainProblem || "",
                    howDakhliHelped: newAnswers.howDakhliHelped || "",
                    worthSubscription: newAnswers.worthSubscription || "",
                    completedAt: new Date().toISOString(),
                }
                onComplete(exitData)
            }
        }, 500)
    }

    const progress = ((currentQuestion + 1) / questions.length) * 100
    const question = questions[currentQuestion]

    return (
        <div className="fixed inset-0 bg-background/98 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-card border border-border rounded-3xl p-6 md:p-8 max-w-2xl w-full"
            >
                {/* Progress Bar */}
                <div className="mb-6">
                    <div className="flex items-center justify-between text-sm text-muted-foreground mb-2">
                        <span>Question {currentQuestion + 1} of {questions.length}</span>
                        <span>{Math.round(progress)}%</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${progress}%` }}
                            transition={{ duration: 0.3 }}
                            className="h-full bg-primary"
                        />
                    </div>
                </div>

                {/* Question */}
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentQuestion}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.3 }}
                    >
                        <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-6">
                            {question.question}
                        </h2>

                        {/* Options */}
                        <div className="space-y-3">
                            {question.options.map((option, index) => {
                                const isSelected = answers[question.id] === option
                                return (
                                    <motion.button
                                        key={option}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: index * 0.05 }}
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        onClick={() => handleAnswer(question.id, option)}
                                        disabled={isAnimating}
                                        className={cn(
                                            "w-full flex items-center justify-between p-4 rounded-xl border-2 transition-all text-left",
                                            isSelected
                                                ? "bg-primary/10 border-primary text-primary"
                                                : "bg-muted/50 border-transparent text-foreground hover:bg-muted hover:border-border",
                                            isAnimating && "opacity-50 cursor-not-allowed"
                                        )}
                                    >
                                        <span className="font-medium">{option}</span>
                                        {isSelected && (
                                            <motion.div
                                                initial={{ scale: 0 }}
                                                animate={{ scale: 1 }}
                                                className="w-6 h-6 bg-primary rounded-full flex items-center justify-center"
                                            >
                                                <Check className="w-4 h-4 text-primary-foreground" />
                                            </motion.div>
                                        )}
                                    </motion.button>
                                )
                            })}
                        </div>
                    </motion.div>
                </AnimatePresence>

                {/* Helper Text */}
                <p className="text-sm text-muted-foreground text-center mt-6">
                    Your feedback helps us improve Dakhli for freelancers like you
                </p>
            </motion.div>
        </div>
    )
}
