"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, XCircle, Award, Clock, Home } from "lucide-react"

interface TestResult {
    id: string
    candidateId: string
    candidateName: string
    score: number
    totalPoints: number
    earnedPoints: number
    timeSpent: number
    submittedAt: string
    answers: Record<string, { correct: boolean; points: number }>
}

export default function ResultsPage() {
    const params = useParams()
    const router = useRouter()
    const resultId = params.id as string
    const [result, setResult] = useState<TestResult | null>(null)

    useEffect(() => {
        const storedResults = JSON.parse(localStorage.getItem("test_results") || "[]")
        const found = storedResults.find((r: TestResult) => r.id === resultId)
        setResult(found || null)
    }, [resultId])

    if (!result) {
        return <div className="min-h-screen p-8" style={{ background: "linear-gradient(135deg, #3F0D12 0%, #1a0508 50%, #3F0D12 100%)" }}>
            <p style={{ color: "#FBE4E3" }}>Loading results...</p>
        </div>
    }

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60)
        const secs = seconds % 60
        return `${mins}m ${secs}s`
    }

    const getGrade = (score: number) => {
        if (score >= 90) return { grade: "A+", color: "#10b981", label: "Exceptional" }
        if (score >= 80) return { grade: "A", color: "#10b981", label: "Excellent" }
        if (score >= 70) return { grade: "B", color: "#FBE4E3", label: "Good" }
        if (score >= 60) return { grade: "C", color: "#f59e0b", label: "Average" }
        return { grade: "D", color: "#D72638", label: "Needs Improvement" }
    }

    const gradeInfo = getGrade(result.score)
    const correctCount = Object.values(result.answers).filter(a => a.correct).length
    const totalCount = Object.keys(result.answers).length

    return (
        <div className="min-h-screen p-8" style={{ background: "linear-gradient(135deg, #3F0D12 0%, #1a0508 50%, #3F0D12 100%)" }}>
            <div className="max-w-4xl mx-auto space-y-8">
                <div className="text-center">
                    <Badge className="mb-4" style={{ backgroundColor: "rgba(16, 185, 129, 0.2)", color: "#10b981" }}>
                        <CheckCircle className="h-3 w-3 mr-1" /> Test Completed
                    </Badge>
                    <h1 className="text-3xl font-bold" style={{ color: "#FBE4E3" }}>Your Results</h1>
                    <p className="text-sm mt-2" style={{ color: "rgba(251, 228, 227, 0.6)" }}>
                        Submitted on {new Date(result.submittedAt).toLocaleDateString()} at {new Date(result.submittedAt).toLocaleTimeString()}
                    </p>
                </div>

                <Card className="border-0" style={{ backgroundColor: "rgba(251, 228, 227, 0.08)", backdropFilter: "blur(20px)" }}>
                    <CardContent className="p-8 text-center">
                        <div className="mb-4 mx-auto h-20 w-20 rounded-full flex items-center justify-center" style={{ backgroundColor: `${gradeInfo.color}20` }}>
                            <Award className="h-10 w-10" style={{ color: gradeInfo.color }} />
                        </div>
                        <div className="text-6xl font-bold mb-2" style={{ color: "#FBE4E3" }}>
                            {result.score}%
                        </div>
                        <Badge className="text-lg px-6 py-2" style={{ backgroundColor: `${gradeInfo.color}30`, color: gradeInfo.color }}>
                            Grade: {gradeInfo.grade} - {gradeInfo.label}
                        </Badge>
                        <div className="grid grid-cols-3 gap-4 mt-6 pt-6" style={{ borderTop: "1px solid rgba(251, 228, 227, 0.1)" }}>
                            <div>
                                <p className="text-sm" style={{ color: "rgba(251, 228, 227, 0.5)" }}>Points Earned</p>
                                <p className="text-2xl font-bold" style={{ color: "#D72638" }}>
                                    {result.earnedPoints}/{result.totalPoints}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm" style={{ color: "rgba(251, 228, 227, 0.5)" }}>Time Spent</p>
                                <p className="text-2xl font-bold" style={{ color: "#D72638" }}>
                                    {formatTime(result.timeSpent)}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm" style={{ color: "rgba(251, 228, 227, 0.5)" }}>Correct</p>
                                <p className="text-2xl font-bold" style={{ color: "#D72638" }}>
                                    {correctCount}/{totalCount}
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="border-0" style={{ backgroundColor: "rgba(251, 228, 227, 0.08)", backdropFilter: "blur(20px)" }}>
                    <CardHeader>
                        <CardTitle style={{ color: "#FBE4E3" }}>Question Breakdown</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        {Object.entries(result.answers).map(([qId, detail], index) => (
                            <div key={qId} className="flex items-center justify-between p-4 rounded-lg" style={{ backgroundColor: "rgba(251, 228, 227, 0.05)" }}>
                                <div className="flex items-center gap-3">
                                    {detail.correct ? (
                                        <CheckCircle className="h-5 w-5" style={{ color: "#10b981" }} />
                                    ) : (
                                        <XCircle className="h-5 w-5" style={{ color: "#D72638" }} />
                                    )}
                                    <div>
                                        <p className="font-medium" style={{ color: "#FBE4E3" }}>
                                            Question {index + 1}
                                        </p>
                                        <p className="text-xs" style={{ color: "rgba(251, 228, 227, 0.5)" }}>
                                            {detail.correct ? "Correct" : "Incorrect"}
                                        </p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="font-bold" style={{ color: detail.correct ? "#10b981" : "#D72638" }}>
                                        {detail.points} pts
                                    </p>
                                </div>
                            </div>
                        ))}
                    </CardContent>
                </Card>

                <Card className="border-0" style={{ background: "linear-gradient(135deg, rgba(215, 38, 56, 0.15) 0%, rgba(152, 17, 30, 0.15) 100%)", backdropFilter: "blur(20px)" }}>
                    <CardContent className="p-6 text-center">
                        <p className="text-sm" style={{ color: "rgba(251, 228, 227, 0.8)" }}>
                            Your results have been submitted to the orchestrator dashboard and will appear on the leaderboard.
                        </p>
                    </CardContent>
                </Card>

                <div className="flex justify-center gap-4">
                    <Button
                        onClick={() => router.push("/portal")}
                        className="h-12 px-6"
                        style={{ background: "linear-gradient(135deg, #D72638 0%, #98111E 100%)", color: "white" }}
                    >
                        <Home className="h-4 w-4 mr-2" />
                        Back to Portal
                    </Button>
                </div>
            </div>
        </div>
    )
}
