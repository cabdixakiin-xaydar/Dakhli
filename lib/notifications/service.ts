/**
 * Simple Push Notification Service for Dakhli
 */
export class NotificationService {
    static async requestPermission() {
        if (!("Notification" in window)) {
            console.warn("This browser does not support desktop notifications")
            return false
        }

        if (Notification.permission === "granted") return true

        const permission = await Notification.requestPermission()
        return permission === "granted"
    }

    static async send(title: string, options?: NotificationOptions) {
        if (Notification.permission === "granted") {
            return new Notification(title, {
                icon: "/icons/icon-192x192.png", // Fallback icon path
                badge: "/icons/icon-192x192.png",
                ...options,
            })
        }
        return null
    }

    static scheduleFinancialReminders(dues: any[], goals: any[]) {
        // In a real PWA, this would use a Service Worker and Sync API
        // For this implementation, we'll check for upcoming items
        const now = new Date()

        // Subscription Renewal Check
        const user = (window as any).__DAKHLI_PROFILE__ // Temporary access or pass as arg
        if (user?.nextBillingDate) {
            const nextBilling = new Date(user.nextBillingDate)
            const diffDays = Math.ceil((nextBilling.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))

            if (diffDays === 5) {
                this.send("Subscription Renewal", {
                    body: "Your Dakhli Pro subscription renews in 5 days. Keep your financial coach active!",
                    tag: "subscription-renewal"
                })
            }
        }

        dues.forEach(due => {
            const dueDate = new Date(due.dueDate)
            const diffDays = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))

            if (diffDays === 2) {
                this.send("Dakhli Reminder", {
                    body: `Your payment to ${due.client} is due in 2 days. Stay ahead!`,
                    tag: `due-${due.id}`
                })
            } else if (diffDays < 0 && due.status !== "paid") {
                this.send("Action Required", {
                    body: `Payment for ${due.client} is OVERDUE. Take action now.`,
                    tag: `overdue-${due.id}`
                })
            }
        })
    }
}
