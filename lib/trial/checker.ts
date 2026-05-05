// Trial and payment utility functions

export function isTrialActive(user: { subscriptionStatus?: string; trialEndDate?: string }): boolean {
    // Active subscription (paid or approved) always has access
    if (user.subscriptionStatus === 'paid' || user.subscriptionStatus === 'active') return true
    
    // If not trial, no access
    if (user.subscriptionStatus !== 'trial') return false

    // Check if trial is still valid
    if (!user.trialEndDate) return false

    const trialEnd = new Date(user.trialEndDate)
    const now = new Date()

    return now < trialEnd
}

export function getTrialDaysRemaining(user: { trialEndDate?: string }): number {
    if (!user.trialEndDate) return 0

    const trialEnd = new Date(user.trialEndDate)
    const now = new Date()

    const diffTime = trialEnd.getTime() - now.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

    return Math.max(0, diffDays)
}

export function getTrialTimeRemaining(user: { trialEndDate?: string }): {
    days: number
    hours: number
    minutes: number
    isExpired: boolean
} {
    if (!user.trialEndDate) return { days: 0, hours: 0, minutes: 0, isExpired: true }

    const trialEnd = new Date(user.trialEndDate)
    const now = new Date()
    const diffMs = trialEnd.getTime() - now.getTime()

    if (diffMs <= 0) return { days: 0, hours: 0, minutes: 0, isExpired: true }

    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24))
    const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60))

    return { days, hours, minutes, isExpired: false }
}

export function hasFeatureAccess(user: { subscriptionStatus?: string; trialEndDate?: string; role?: string; paymentConfirmationStatus?: string }): boolean {
    // Admins always have access
    if (user.role === 'admin' || user.role === 'super_admin') return true
    
    // Active subscription (paid or approved) always has access
    if (user.subscriptionStatus === 'paid' || user.subscriptionStatus === 'active') return true
    
    // If payment is approved, grant access even if status hasn't updated yet
    if (user.paymentConfirmationStatus === 'approved') return true
    
    // Check trial status
    return isTrialActive(user)
}

export function initializeTrial(userId: string): {
    subscriptionStatus: 'trial'
    trialStartDate: string
    trialEndDate: string
} {
    const now = new Date()
    const trialEnd = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000) // 7 days from now

    return {
        subscriptionStatus: 'trial',
        trialStartDate: now.toISOString(),
        trialEndDate: trialEnd.toISOString(),
    }
}
