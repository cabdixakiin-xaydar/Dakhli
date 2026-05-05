"use client"

import { Menu, Bell } from "lucide-react"
import { cn } from "@/lib/utils"

interface StatusStripProps {
    onMenuClick?: () => void
    pendingApprovals?: number
}

export function StatusStrip({ onMenuClick, pendingApprovals = 0 }: StatusStripProps) {
    return (
        <div className="sticky top-0 z-40 w-full bg-[#060D08]/80 backdrop-blur-md border-b border-border px-4 md:px-6 py-2.5 flex items-center justify-between">
            {/* Left — Menu + Status */}
            <div className="flex items-center gap-3">
                <button
                    onClick={onMenuClick}
                    className="lg:hidden p-2 -ml-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                    aria-label="Open menu"
                >
                    <Menu className="w-5 h-5" />
                </button>

                <div className="flex items-center gap-2">
                    <div className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
                    </div>
                    <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                        Live
                    </span>
                </div>
            </div>

            {/* Right — Alerts */}
            <div className="flex items-center gap-3">
                {pendingApprovals > 0 && (
                    <div className="flex items-center gap-1.5 px-2.5 py-1 bg-yellow-500/10 border border-yellow-500/20 rounded-full">
                        <div className="w-1.5 h-1.5 rounded-full bg-yellow-500 animate-pulse" />
                        <span className="text-[11px] font-semibold text-yellow-500">
                            {pendingApprovals} pending
                        </span>
                    </div>
                )}

                <button className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors relative">
                    <Bell className="w-4 h-4" />
                    {pendingApprovals > 0 && (
                        <div className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-primary rounded-full" />
                    )}
                </button>
            </div>
        </div>
    )
}
