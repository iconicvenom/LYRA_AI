"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import { Plus, Search, Clock, TrendingUp, Users, FileText } from "lucide-react"
import Link from "next/link"

interface DashboardStats {
    activeAssessments: number
    totalCandidates: number
    completionRate: number
    pendingReviews: number
    recentSubmissions: Array<{
        candidateName: string
        score: number
        submittedAt: string
    }>
}

export default function DashboardPage() {
    const [stats, setStats] = useState<DashboardStats>({
        activeAssessments: 0,
        totalCandidates: 0,
        completionRate: 0,
        pendingReviews: 0,
        recentSubmissions: []
    })

    useEffect(() => {
        // Fetch real-time data from localStorage
        const testResults = JSON.parse(localStorage.getItem("test_results") || "[]")

        // Calculate stats
        const totalCandidates = new Set(testResults.map((r: any) => r.candidateId)).size
        const completedTests = testResults.length
        const avgScore = completedTests > 0
            ? testResults.reduce((sum: number, r: any) => sum + r.score, 0) / completedTests
            : 0

        // Get recent submissions (last 5)
        const recentSubmissions = testResults
            .sort((a: any, b: any) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())
            .slice(0, 5)
            .map((r: any) => ({
                candidateName: r.candidateName,
                score: r.score,
                submittedAt: r.submittedAt
            }))

        setStats({
            activeAssessments: 3, // Static for now (pre-assigned assessments)
            totalCandidates,
            completionRate: Math.round(avgScore),
            pendingReviews: Math.max(0, completedTests - 2), // Mock: tests needing review
            recentSubmissions
        })
    }, [])

    return (
        <div className="flex flex-col h-full bg-zinc-50/50">
            <header className="flex h-16 items-center justify-between border-b bg-white px-8">
                <h1 className="text-2xl font-bold text-zinc-900">Dashboard</h1>
                <div className="flex items-center gap-4">
                    <div className="relative">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-zinc-400" />
                        <input
                            className="h-9 w-64 rounded-md border border-zinc-200 bg-zinc-50 pl-9 text-sm outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500"
                            placeholder="Search assessments..."
                        />
                    </div>
                    <Link href="/create-assessment">
                        <Button className="bg-zinc-900 text-white hover:bg-zinc-800">
                            <Plus className="mr-2 h-4 w-4" />
                            New Assessment
                        </Button>
                    </Link>
                    <Avatar className="h-8 w-8">
                        <AvatarFallback>AD</AvatarFallback>
                    </Avatar>
                </div>
            </header>

            <div className="flex-1 space-y-8 p-8 max-w-7xl mx-auto w-full">
                {/* Statistics Grid */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    {[
                        { label: "Active Assessments", value: stats.activeAssessments.toString(), trend: "Pre-assigned", icon: Clock },
                        { label: "Total Candidates", value: stats.totalCandidates.toString(), trend: `${stats.totalCandidates} unique test-takers`, icon: Users },
                        { label: "Avg. Score", value: `${stats.completionRate}%`, trend: "Across all tests", icon: TrendingUp },
                        { label: "Pending Reviews", value: stats.pendingReviews.toString(), trend: "Recent submissions", icon: FileText }
                    ].map((stat, i) => (
                        <Card key={i} className="shadow-sm border-zinc-100 hover:shadow-md transition-shadow">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium text-zinc-500">{stat.label}</CardTitle>
                                <stat.icon className="h-4 w-4 text-zinc-400" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-zinc-900">{stat.value}</div>
                                <p className="text-xs text-zinc-400 mt-1">{stat.trend}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {/* Recent Submissions */}
                <Card className="border-zinc-200">
                    <CardHeader>
                        <CardTitle>Recent Submissions</CardTitle>
                        <p className="text-sm text-zinc-500">Latest test results from candidates</p>
                    </CardHeader>
                    <CardContent>
                        {stats.recentSubmissions.length === 0 ? (
                            <p className="text-sm text-zinc-500">No submissions yet. Candidates need to complete tests.</p>
                        ) : (
                            <div className="space-y-3">
                                {stats.recentSubmissions.map((submission, i) => (
                                    <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-zinc-50 border border-zinc-100">
                                        <div className="flex items-center gap-3">
                                            <Avatar className="h-8 w-8">
                                                <AvatarFallback className="text-xs bg-green-100 text-green-700">
                                                    {submission.candidateName.split(' ').map(n => n[0]).join('')}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <p className="font-medium text-zinc-900">{submission.candidateName}</p>
                                                <p className="text-xs text-zinc-500">
                                                    {new Date(submission.submittedAt).toLocaleString()}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <Badge variant={submission.score >= 70 ? "default" : "secondary"} className={submission.score >= 70 ? "bg-green-100 text-green-700" : "bg-zinc-100 text-zinc-600"}>
                                                {submission.score}%
                                            </Badge>
                                            <Progress value={submission.score} className="h-2 w-20 bg-zinc-200 [&>*]:bg-green-500" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Quick Actions */}
                <div className="grid gap-6 md:grid-cols-3">
                    <Link href="/evaluation">
                        <Card className="cursor-pointer border-zinc-200 transition-all hover:border-green-400 hover:shadow-md">
                            <CardContent className="pt-6">
                                <TrendingUp className="h-8 w-8 text-green-500 mb-3" />
                                <h3 className="font-semibold text-zinc-900 mb-1">View Leaderboard</h3>
                                <p className="text-sm text-zinc-500">See candidate rankings and scores</p>
                            </CardContent>
                        </Card>
                    </Link>
                    <Link href="/candidates">
                        <Card className="cursor-pointer border-zinc-200 transition-all hover:border-green-400 hover:shadow-md">
                            <CardContent className="pt-6">
                                <Users className="h-8 w-8 text-green-500 mb-3" />
                                <h3 className="font-semibold text-zinc-900 mb-1">Manage Candidates</h3>
                                <p className="text-sm text-zinc-500">View all candidate profiles</p>
                            </CardContent>
                        </Card>
                    </Link>
                    <Link href="/create-assessment">
                        <Card className="cursor-pointer border-zinc-200 transition-all hover:border-green-400 hover:shadow-md">
                            <CardContent className="pt-6">
                                <Plus className="h-8 w-8 text-green-500 mb-3" />
                                <h3 className="font-semibold text-zinc-900 mb-1">Create Assessment</h3>
                                <p className="text-sm text-zinc-500">Use JD analysis to build tests</p>
                            </CardContent>
                        </Card>
                    </Link>
                </div>
            </div>
        </div>
    )
}
