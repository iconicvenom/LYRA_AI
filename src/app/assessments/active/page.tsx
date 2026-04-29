"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Clock, CheckCircle2, Circle, Save, Wifi } from "lucide-react"

export default function AssessmentPage() {
    const [timeLeft, setTimeLeft] = useState(900) // 15 minutes
    // const [activeSection, setActiveSection] = useState(0)
    const activeSection = 0 // Fixed to 0 for mock

    // Fake Timer
    useEffect(() => {
        const timer = setInterval(() => {
            setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0))
        }, 1000)
        return () => clearInterval(timer)
    }, [])

    const fmtTime = (s: number) => {
        const m = Math.floor(s / 60)
        const sec = s % 60
        return `${m}:${sec.toString().padStart(2, '0')}`
    }

    const sections = [
        { id: 1, title: "Objective API Knowledge", status: "active", qCount: 10 },
        { id: 2, title: "System Design Thoughts", status: "locked", qCount: 2 },
        { id: 3, title: "Practical Implementation", status: "locked", qCount: 1 },
        { id: 4, title: "Scenario Judgment", status: "locked", qCount: 3 },
    ]

    return (
        <div className="flex h-screen bg-white">
            {/* Assessment Sidebar */}
            <div className="w-80 border-r bg-zinc-50 flex flex-col">
                <div className="p-6 border-b bg-white">
                    <h2 className="text-lg font-bold text-zinc-900">Senior Backend</h2>
                    <p className="text-sm text-zinc-500">Candidate: Alice Candidate</p>
                </div>

                <div className="flex-1 p-6 space-y-6 overflow-y-auto">
                    <div className="flex items-center justify-between text-sm font-medium text-zinc-900">
                        <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-green-600" />
                            <span>Time Remaining</span>
                        </div>
                        <span className="font-mono text-lg">{fmtTime(timeLeft)}</span>
                    </div>

                    <Separator />

                    <div className="space-y-4">
                        <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Sections</h3>
                        <div className="space-y-3">
                            {sections.map((sec, idx) => (
                                <div
                                    key={sec.id}
                                    className={`p-3 rounded-lg border text-sm transition-all ${idx === activeSection
                                        ? "bg-white border-green-500 shadow-sm"
                                        : "bg-zinc-100 border-transparent opacity-60"
                                        }`}
                                >
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="font-medium text-zinc-900 truncate pr-2">{sec.title}</span>
                                        {idx < activeSection ? (
                                            <CheckCircle2 className="w-4 h-4 text-green-500" />
                                        ) : (
                                            <Circle className="w-4 h-4 text-zinc-300" />
                                        )}
                                    </div>
                                    <div className="flex items-center justify-between text-xs text-zinc-500">
                                        <span>{sec.qCount} Questions</span>
                                        <Badge variant="secondary" className="text-[10px] h-5">
                                            {sec.status}
                                        </Badge>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="p-4 border-t bg-zinc-50 text-xs text-zinc-400 flex justify-between items-center">
                    <span className="flex items-center gap-1.5">
                        <Wifi className="w-3 h-3 text-green-500" />
                        Connected
                    </span>
                    <span>ID: 99as-22db</span>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col h-full overflow-hidden">
                <header className="h-16 border-b flex items-center justify-between px-8 bg-white z-10">
                    <h1 className="text-xl font-semibold">Section 1: Objective API Knowledge</h1>
                    <div className="flex gap-3">
                        <Button variant="outline" className="text-zinc-500 gap-2">
                            <Save className="w-4 h-4" />
                            Autosaved
                        </Button>
                        <Button className="bg-zinc-900">Next Section</Button>
                    </div>
                </header>

                <main className="flex-1 overflow-y-auto p-10 bg-zinc-50/30">
                    <div className="max-w-3xl mx-auto space-y-8">
                        {/* Question 1 */}
                        <Card className="border-0 shadow-sm ring-1 ring-zinc-200">
                            <CardContent className="p-6">
                                <div className="mb-4 flex items-center gap-3">
                                    <Badge className="bg-zinc-100 text-zinc-600 hover:bg-zinc-200">Question 1</Badge>
                                    <span className="text-xs font-semibold text-zinc-400 uppercase">Multiple Choice</span>
                                </div>
                                <p className="text-lg font-medium text-zinc-800 mb-6 leading-relaxed">
                                    When designing a RESTful API for a high-traffic e-commerce platform, which strategy best mitigates the &quot;N+1 query problem&quot; when fetching a list of Orders and their associated OrderItems?
                                </p>
                                <div className="space-y-3">
                                    {[
                                        "Implement server-side pagination only.",
                                        "Use 'select_related' or 'prefetch_related' (eager loading) in the ORM.",
                                        "Cache the response using Redis for 60 seconds.",
                                        "Normalize the database schema to remove foreign keys."
                                    ].map((opt, i) => (
                                        <div key={i} className="flex items-center gap-3 p-4 rounded-md border border-zinc-200 hover:border-green-400 hover:bg-green-50/50 cursor-pointer transition-all">
                                            <div className="h-4 w-4 rounded-full border border-zinc-300" />
                                            <span className="text-zinc-700">{opt}</span>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Question 2 */}
                        <Card className="border-0 shadow-sm ring-1 ring-zinc-200 opacity-60">
                            <CardContent className="p-6">
                                <div className="mb-4 flex items-center gap-3">
                                    <Badge variant="outline">Question 2</Badge>
                                    <span className="text-xs font-semibold text-zinc-400 uppercase">Code Snippet</span>
                                </div>
                                <div className="h-24 bg-zinc-100 rounded-md flex items-center justify-center text-zinc-400 text-sm">
                                    [Unlock previous question to view]
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </main>
            </div>
        </div>
    )
}
