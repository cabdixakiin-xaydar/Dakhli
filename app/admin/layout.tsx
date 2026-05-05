"use client"

import { useEffect, useState } from "react"
import { useRouter, usePathname } from "next/navigation"
import { useAppState } from "@/lib/store"
import { AdminSidebar } from "@/components/admin/admin-sidebar"
import { StatusStrip } from "@/components/admin/status-strip"
import { subscribeToAllUsers, deriveSystemStats } from "@/lib/admin/data-service"
import { Loader2 } from "lucide-react"

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const { profile, isLoggedIn, isLoading } = useAppState()
    const router = useRouter()
    const pathname = usePathname()
    const [isAuthorized, setIsAuthorized] = useState(false)
    const [sidebarOpen, setSidebarOpen] = useState(false)
    const [pendingApprovals, setPendingApprovals] = useState(0)

    const isLoginPage = pathname === "/admin/login"

    // Security guard
    useEffect(() => {
        if (isLoginPage) {
            setIsAuthorized(true)
            return
        }
        if (isLoading) return

        const hasAccess = profile.role === "admin" || profile.role === "super_admin"
        if (!isLoggedIn || !hasAccess) {
            router.replace("/admin/login")
        } else {
            setIsAuthorized(true)
        }
    }, [isLoggedIn, profile, isLoading, router, pathname, isLoginPage])

    // Real-time pending approvals count for status strip
    useEffect(() => {
        if (!isAuthorized || isLoginPage) return
        const unsub = subscribeToAllUsers((users) => {
            const stats = deriveSystemStats(users)
            setPendingApprovals(stats.pendingApprovals)
        })
        return () => unsub()
    }, [isAuthorized, isLoginPage])

    // Close sidebar on route change
    useEffect(() => {
        setSidebarOpen(false)
    }, [pathname])

    // Loading state
    if (isLoading || (!isAuthorized && !isLoginPage)) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="flex flex-col items-center gap-3">
                    <Loader2 className="w-7 h-7 text-primary animate-spin" />
                    <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
                        Verifying access...
                    </p>
                </div>
            </div>
        )
    }

    // Login page — no shell
    if (isLoginPage) {
        return <main className="min-h-screen bg-background text-foreground">{children}</main>
    }

    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col lg:flex-row font-sans">
            <AdminSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
            <main className="flex-1 w-full lg:ml-[260px] flex flex-col min-h-screen">
                <StatusStrip
                    onMenuClick={() => setSidebarOpen(true)}
                    pendingApprovals={pendingApprovals}
                />
                <div className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
                    <div className="max-w-7xl mx-auto w-full">
                        {children}
                    </div>
                </div>
            </main>
        </div>
    )
}
