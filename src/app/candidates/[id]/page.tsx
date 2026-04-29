"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import {
    CheckCircle2,
    AlertTriangle,
    Download,
    Share2,
    ArrowLeft
} from "lucide-react"
import Link from "next/link"

export default function CandidateReportPage({ params }: { params: { id: string } }) {
    // Mock Data mimicking Phase 7 output
    const report = {
        id: params.id,
        name: "Alice Candidate",
        role: "Senior Full Stack Engineer",
        date: "Feb 06, 2026",
        score: 88.5,
        grade: "A",
        status: "Shortlisted",
        integrity: "Verified",
        skills: [
            { name: "Python", score: 90 },
            { name: "React", score: 95 },
            { name: "System Design", score: 85 },
            { name: "Communication", score: 80 }
        ],
        feedback: "Alice demonstrated exceptional proficiency in React implementation and strong backend fundamentals. System design approach was solid but could improve on caching strategies.",
        integrityLogs: [
            { type: "Tab Switch", count: 1, severity: "Low" }
        ]
    }

    return (
        <div className="flex flex-col h-full bg-zinc-50/50 p-8 space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link href="/dashboard">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-zinc-900">{report.name}</h1>
                        <p className="text-zinc-500">{report.role} • {report.date}</p>
                    </div>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" className="gap-2">
                        <Share2 className="h-4 w-4" />
                        Share
                    </Button>
                    <Button className="gap-2 bg-zinc-900">
                        <Download className="h-4 w-4" />
                        Download PDF
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-3 gap-8">
                {/* Main Score Card */}
                <Card className="col-span-2 border-zinc-200 shadow-sm">
                    <CardHeader>
                        <CardTitle>Assessment Performance</CardTitle>
                        <CardDescription>Comprehensive breakdown of skills and competencies.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-8">
                        <div className="flex items-center gap-8 p-6 bg-zinc-50 rounded-lg border border-zinc-100">
                            <div className="text-center">
                                <div className="text-5xl font-bold text-zinc-900">{report.score}</div>
                                <div className="text-sm font-medium text-zinc-500 uppercase tracking-wide mt-1">Overall Score</div>
                            </div>
                            <Separator orientation="vertical" className="h-16" />
                            <div className="flex-1 space-y-4">
                                {report.skills.map((skill) => (
                                    <div key={skill.name} className="space-y-1">
                                        <div className="flex justify-between text-sm font-medium">
                                            <span>{skill.name}</span>
                                            <span>{skill.score}%</span>
                                        </div>
                                        <Progress value={skill.score} className="h-2 bg-zinc-200 [&>*]:bg-zinc-900" />
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div>
                            <h3 className="text-sm font-bold text-zinc-900 mb-2">Automated Feedback</h3>
                            <p className="text-sm text-zinc-600 leading-relaxed bg-blue-50/50 p-4 rounded-md border border-blue-100">
                                {report.feedback}
                            </p>
                        </div>
                    </CardContent>
                </Card>

                {/* Status & Integrity */}
                <div className="space-y-6">
                    <Card className="border-green-200 bg-green-50/30">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium text-green-800 uppercase tracking-wider">Hiring Status</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center gap-2 mb-4">
                                <CheckCircle2 className="h-6 w-6 text-green-600" />
                                <span className="text-2xl font-bold text-green-700">{report.grade} - {report.status}</span>
                            </div>
                            <p className="text-xs text-green-600">Candidate has passed the benchmark for this role.</p>
                        </CardContent>
                    </Card>

                    <Card className="border-zinc-200">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium text-zinc-500 uppercase tracking-wider">Integrity check</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center justify-between mb-4">
                                <Badge variant="outline" className="border-green-200 bg-green-50 text-green-700 gap-1">
                                    <CheckCircle2 className="h-3 w-3" />
                                    Verified
                                </Badge>
                                <span className="text-xs text-zinc-400">Proctoring Active</span>
                            </div>

                            <div className="space-y-2">
                                {report.integrityLogs.map((log, i) => (
                                    <div key={i} className="flex items-center gap-2 text-xs text-zinc-600 bg-zinc-50 p-2 rounded border border-zinc-100">
                                        <AlertTriangle className="h-3 w-3 text-amber-500" />
                                        <span>{log.type} detected ({log.count}x)</span>
                                        <span className="ml-auto text-amber-600 font-medium">{log.severity}</span>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}
