"use client"

import { useRef, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Download, Share2, X, Sparkles, TrendingUp, Target } from "lucide-react"
import html2canvas from "html2canvas"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"

interface PerformanceCardShareProps {
    score: number
    income: number
    expenses: number
    savingsRate: number
    currency: string
    isOpen: boolean
    onClose: () => void
}

export function PerformanceCardShare({
    score,
    income,
    expenses,
    savingsRate,
    currency,
    isOpen,
    onClose
}: PerformanceCardShareProps) {
    const cardRef = useRef<HTMLDivElement>(null)
    const [isGenerating, setIsGenerating] = useState(false)

    const handleDownload = async (isShare = false) => {
        if (!cardRef.current) return

        setIsGenerating(true)
        try {
            const canvas = await html2canvas(cardRef.current, {
                backgroundColor: "#0d0d0d",
                scale: 2,
                logging: false,
                useCORS: true
            })

            const image = canvas.toDataURL("image/png")

            if (isShare && navigator.share) {
                const blob = await (await fetch(image)).blob()
                const file = new File([blob], `Dakhli_Score_${score}.png`, { type: blob.type })

                try {
                    await navigator.share({
                        files: [file],
                        title: 'Dakhli Performance Card',
                        text: `I just scored ${score} on my Dakhli Financial Performance Card! 🚀 Tracking my way to financial freedom with @DakhliCloud`,
                    })
                    toast.success("Shared successfully!")
                } catch (err) {
                    if ((err as Error).name !== 'AbortError') {
                        toast.error("Sharing failed. Try downloading instead.")
                    }
                }
            } else {
                const link = document.createElement("a")
                link.href = image
                link.download = `Dakhli_Performance_${new Date().getMonth() + 1}.png`
                link.click()
                toast.success("Performance card saved to gallery!")
            }
        } catch (error) {
            console.error("Share error:", error)
            toast.error("Failed to generate image. Try screenshotting instead!")
        } finally {
            setIsGenerating(false)
        }
    }

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className="bg-card border border-border rounded-3xl p-6 max-w-lg w-full relative"
                    >
                        <button
                            onClick={onClose}
                            className="absolute top-4 right-4 p-2 text-muted-foreground hover:text-foreground z-10"
                        >
                            <X className="w-6 h-6" />
                        </button>

                        <div className="text-center mb-6">
                            <h2 className="text-xl font-bold text-foreground">Share Your Success</h2>
                            <p className="text-sm text-muted-foreground">Export a professional card for social media</p>
                        </div>

                        {/* Exportable Card Container */}
                        <div className="overflow-hidden rounded-2xl border border-primary/30 mb-8">
                            <div
                                ref={cardRef}
                                className="bg-[#0d1410] p-8 aspect-square flex flex-col justify-between relative"
                                style={{ width: "400px", height: "400px" }}
                            >
                                <div className="absolute top-0 right-0 w-40 h-40 bg-primary/10 rounded-full blur-[80px]" />
                                <div className="absolute bottom-0 left-0 w-32 h-32 bg-primary/5 rounded-full blur-[60px]" />

                                <div className="flex items-center justify-between relative z-10">
                                    <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                                            <Sparkles className="w-4 h-4 text-primary-foreground" />
                                        </div>
                                        <span className="font-black text-xl text-white tracking-tighter">DAKHLI</span>
                                    </div>
                                    <span className="text-[10px] font-bold text-primary active:opacity-100 uppercase tracking-widest px-2 py-1 bg-primary/10 rounded-full border border-primary/20">
                                        Performance Report
                                    </span>
                                </div>

                                <div className="text-center relative z-10">
                                    <p className="text-neutral-400 text-xs uppercase font-bold tracking-widest mb-1">Financial Fitness Score</p>
                                    <h1 className="text-8xl font-black text-white mb-2">{score}</h1>
                                    <div className="h-2 w-32 bg-neutral-800 rounded-full mx-auto overflow-hidden">
                                        <div className="h-full bg-primary" style={{ width: `${score}%` }} />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4 relative z-10">
                                    <div className="bg-white/5 backdrop-blur-md rounded-2xl p-4 border border-white/10">
                                        <div className="flex items-center gap-2 mb-1">
                                            <TrendingUp className="w-3 h-3 text-green-400" />
                                            <span className="text-[10px] font-bold text-neutral-400 uppercase">Savings Rate</span>
                                        </div>
                                        <p className="text-xl font-bold text-white">{savingsRate.toFixed(1)}%</p>
                                    </div>
                                    <div className="bg-white/5 backdrop-blur-md rounded-2xl p-4 border border-white/10">
                                        <div className="flex items-center gap-2 mb-1">
                                            <Target className="w-3 h-3 text-primary" />
                                            <span className="text-[10px] font-bold text-neutral-400 uppercase">Status</span>
                                        </div>
                                        <p className="text-xl font-bold text-white">{score > 80 ? "Elite" : "Growing"}</p>
                                    </div>
                                </div>

                                <div className="text-center relative z-10">
                                    <p className="text-[10px] text-neutral-500 font-medium">dakhli.cloud • Track Every Shilling</p>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <Button
                                variant="outline"
                                className="rounded-2xl h-14 font-bold border-2"
                                onClick={() => handleDownload(true)}
                                disabled={isGenerating}
                            >
                                <Share2 className="w-4 h-4 mr-2" />
                                {isGenerating ? "Processing..." : "Share to Apps"}
                            </Button>
                            <Button
                                className="rounded-2xl h-14 font-bold text-lg"
                                onClick={() => handleDownload(false)}
                                disabled={isGenerating}
                            >
                                {isGenerating ? "Exporting..." : "Download Card"}
                                <Download className="w-5 h-5 ml-2" />
                            </Button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    )
}
