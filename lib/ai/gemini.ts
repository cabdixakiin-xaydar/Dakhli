import { getFunctions, httpsCallable } from "firebase/functions"
import { app } from "../firebase/config"

export async function getFinancialAdvice(userData: any, userPrompt: string) {
    try {
        const functions = getFunctions(app)
        const chatFn = httpsCallable(functions, 'chat')

        const result = await chatFn({ userData, userPrompt }) as any
        return result.data.response
    } catch (error) {
        console.error("Gemini Client Error:", error)
        return "I'm having trouble connecting to the server. Please check your internet connection or try again later."
    }
}
