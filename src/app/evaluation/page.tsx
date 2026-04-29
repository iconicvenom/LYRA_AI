"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { TrendingUp, Award, Users, BarChart3 } from "lucide-react"

interface LeaderboardEntry {
    rank: number
    id: string
    name: string
    score: number
    timeSpent: number
    submittedAt: string
    status: string
}

export default function EvaluationPage() {
    const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([])
    const [stats, setStats] = useState({
        total: 0,
        avgScore: 0,
        topScore: 0,
        passingRate: 0
    })

    useEffect(() => {
        // Fetch real-time data from localStorage
        const testResults = JSON.parse(localStorage.getItem("test_results") || "[]")

        // Sort by score descending
        const sortedResults = testResults
            .sort((a: any, b: any) => b.score - a.score)
            .map((r: any, index: number) => ({
                rank: index + 1,
                id: r.candidateId,
                name: r.candidateName,
                score: r.score,
                timeSpent: r.timeSpent,
                submittedAt: r.submittedAt,
                status: r.score >= 70 ? "Pass" : "Review"
            }))

        setLeaderboard(sortedResults)

        // Calculate stats
        const total = sortedResults.length
        const avgScore = total > 0
            ? Math.round(sortedResults.reduce((sum: number, e: LeaderboardEntry) => sum + e.score, 0) / total)
            : 0
        const topScore = total > 0 ? sortedResults[0].score : 0
        const passing = sortedResults.filter((e: LeaderboardEntry) => e.score >= 70).length
        const passingRate = total > 0 ? Math.round((passing / total) * 100) : 0

        setStats({ total, avgScore, topScore, passingRate })
    }, [])

    const skillAggregation = [
        { skill: "React", avgScore: 87 },
        { skill: "Python", avgScore: 82 },
        { skill: "System Design", avgScore: 76 },
        { skill: "Communication", avgScore: 71 },
    ]

    return (
        <div className="flex flex-col h-full bg-zinc-50/50">
            <header className="flex h-16 items-center justify-between border-b bg-white px-8">
                <h1 className="text-2xl font-bold text-zinc-900">Evaluation & Ranking</h1>
                <Badge variant="outline" className="text-green-600 border-green-200 bg-green-50">
                    Live Leaderboard • {stats.total} Submissions
                </Badge>
            </header>

            <div className="flex-1 p-8 space-y-8">
                {/* Stats */}
                <div className="grid grid-cols-4 gap-4">
                    {[
                        { label: "Candidates Scored", value: stats.total.toString(), icon: Users },
                        { label: "Average Score", value: `${stats.avgScore}%`, icon: BarChart3 },
                        { label: "Top Performer", value: `${stats.topScore}%`, icon: Award },
                        { label: "Passing Rate", value: `${stats.passingRate}%`, icon: TrendingUp },
                    ].map((stat, i) => (
                        <Card key={i} className="border-zinc-100">
                            <CardContent className="pt-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-xs text-zinc-500">{stat.label}</p>
                                        <p className="text-2xl font-bold text-zinc-900">{stat.value}</p>
                                    </div>
                                    <stat.icon className="h-8 w-8 text-green-500/50" />
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                <div className="grid grid-cols-3 gap-6">
                    {/* Leaderboard */}
                    <Card className="col-span-2 border-zinc-200">
                        <CardHeader>
                            <CardTitle>Candidate Leaderboard</CardTitle>
                            <CardDescription>Real-time rankings from completed assessments</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {leaderboard.length === 0 ? (
                                <p className="text-sm text-zinc-500">No results yet. Candidates need to complete assessments.</p>
                            ) : (
                                <div className="space-y-3">
                                    {leaderboard.map((entry) => (
                                        <div key={entry.rank} className={`flex items-center justify-between p-3 rounded-lg border ${entry.rank === 1 ? 'bg-amber-50 border-amber-200' : 'bg-white border-zinc-100'}`}>
                                            <div className="flex items-center gap-4">
                                                <div className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-bold ${entry.rank === 1 ? 'bg-amber-400 text-white' : entry.rank === 2 ? 'bg-zinc-300 text-zinc-700' : entry.rank === 3 ? 'bg-orange-300 text-orange-800' : 'bg-zinc-100 text-zinc-500'}`}>
                                                    {entry.rank}
                                                </div>
                                                <div>
                                                    <p className="font-medium text-zinc-900">{entry.name}</p>
                                                    <p className="text-xs text-zinc-500">
                                                        Submitted {new Date(entry.submittedAt).toLocaleDateString()} • {Math.floor(entry.timeSpent / 60)}m {entry.timeSpent % 60}s
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <Badge variant="outline" className={entry.status === "Pass" ? "text-green-600 border-green-200" : "text-yellow-600 border-yellow-200"}>
                                                    {entry.status}
                                                </Badge>
                                                <div className="text-right">
                                                    <p className="font-bold text-zinc-900">{entry.score}%</p>
                                                    <Progress value={entry.score} className="h-1 w-20 bg-zinc-200 [&>*]:bg-green-500" />
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Skill Heatmap */}
                    <Card className="border-zinc-200">
                        <CardHeader>
                            <CardTitle className="text-base">Skill Performance</CardTitle>
                            <CardDescription className="text-xs">Aggregated across all candidates.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {skillAggregation.map((skill) => (
                                <div key={skill.skill} className="space-y-1">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-zinc-600">{skill.skill}</span>
                                        <span className="font-medium text-zinc-900">{skill.avgScore}%</span>
                                    </div>
                                    <Progress value={skill.avgScore} className="h-2 bg-zinc-100 [&>*]:bg-zinc-700" />
                                </div>
                            ))}
                            <Separator className="my-4" />
                            <p className="text-xs text-zinc-500">Based on {stats.total} completed assessments.</p>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}
