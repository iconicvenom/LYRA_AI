"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from "react"
import { useRouter } from "next/navigation"

type UserRole = "orchestrator" | "candidate" | null

interface User {
    id: string
    name: string
    email: string
    role: UserRole
}

interface AuthContextType {
    user: User | null
    login: (usernameOrEmail: string, password: string) => Promise<boolean>
    logout: () => void
    isLoading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Username to email mapping
const USERNAME_MAP: Record<string, string> = {
    "admin": "admin@lyra.io",
    "alice": "alice@demo.com",
    "bob": "bob@demo.com",
    "carol": "carol@demo.com",
    "david": "david@demo.com"
}

// Multiple demo candidate accounts
const DEMO_CANDIDATES = [
    { id: "cand_alice", name: "Alice Chen", email: "alice@demo.com", role: "candidate" as UserRole },
    { id: "cand_bob", name: "Bob Kumar", email: "bob@demo.com", role: "candidate" as UserRole },
    { id: "cand_carol", name: "Carol Martinez", email: "carol@demo.com", role: "candidate" as UserRole },
    { id: "cand_david", name: "David Park", email: "david@demo.com", role: "candidate" as UserRole }
]

const MOCK_USERS = {
    orchestrator: { id: "orch_001", name: "Admin Recruiter", email: "admin@lyra.io", role: "orchestrator" as UserRole },
    candidates: DEMO_CANDIDATES
}

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const router = useRouter()

    useEffect(() => {
        const stored = localStorage.getItem("lyra_user")
        if (stored) {
            setUser(JSON.parse(stored))
        }
        setIsLoading(false)
    }, [])

    const login = async (usernameOrEmail: string, password: string): Promise<boolean> => {
        if (password !== "demo123") {
            return false
        }

        // Convert username to email if needed
        const email = USERNAME_MAP[usernameOrEmail.toLowerCase()] || usernameOrEmail

        // Check if admin
        if (email === MOCK_USERS.orchestrator.email) {
            setUser(MOCK_USERS.orchestrator)
            localStorage.setItem("lyra_user", JSON.stringify(MOCK_USERS.orchestrator))
            return true
        }

        // Check if candidate
        const candidate = DEMO_CANDIDATES.find(c => c.email === email)
        if (candidate) {
            setUser(candidate)
            localStorage.setItem("lyra_user", JSON.stringify(candidate))
            return true
        }

        return false
    }

    const logout = () => {
        setUser(null)
        localStorage.removeItem("lyra_user")
        router.push("/")
    }

    return (
        <AuthContext.Provider value={{ user, login, logout, isLoading }}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    const context = useContext(AuthContext)
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider")
    }
    return context
}

// Export for use in other components
export { DEMO_CANDIDATES }
