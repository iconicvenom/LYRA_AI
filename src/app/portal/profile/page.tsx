"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/lib/auth-context"
import { User, Mail, Shield } from "lucide-react"

export default function CandidateProfilePage() {
    const { user } = useAuth()

    return (
        <div className="flex flex-col h-full bg-zinc-50/50">
            <header className="flex h-16 items-center justify-between border-b bg-white px-8">
                <h1 className="text-2xl font-bold text-zinc-900">Profile</h1>
            </header>

            <div className="flex-1 p-8">
                <Card className="max-w-xl border-zinc-200">
                    <CardHeader>
                        <div className="flex items-center gap-4">
                            <div className="h-16 w-16 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-2xl font-bold">
                                {user?.name?.charAt(0) || "C"}
                            </div>
                            <div>
                                <CardTitle className="text-xl">{user?.name || "Candidate"}</CardTitle>
                                <Badge className="mt-1 bg-blue-100 text-blue-700">Candidate</Badge>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center gap-3 p-3 rounded-lg bg-zinc-50 border border-zinc-100">
                            <Mail className="h-5 w-5 text-zinc-400" />
                            <div>
                                <p className="text-xs text-zinc-500">Email</p>
                                <p className="text-sm font-medium">{user?.email || "N/A"}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 p-3 rounded-lg bg-zinc-50 border border-zinc-100">
                            <User className="h-5 w-5 text-zinc-400" />
                            <div>
                                <p className="text-xs text-zinc-500">User ID</p>
                                <p className="text-sm font-medium font-mono">{user?.id || "N/A"}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 p-3 rounded-lg bg-zinc-50 border border-zinc-100">
                            <Shield className="h-5 w-5 text-zinc-400" />
                            <div>
                                <p className="text-xs text-zinc-500">Account Status</p>
                                <p className="text-sm font-medium text-green-600">Verified</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
