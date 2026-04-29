"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { CheckCircle2, TrendingUp } from "lucide-react"

export default function CandidateResultsPage() {
    const results = [
        {
            id: "result_01",
            title: "Backend Assessment",
            company: "FinTech Ltd.",
            score: 88,
            grade: "A",
            date: "Feb 01, 2026",
            skills: [
                { name: "Python", score: 92 },
                { name: "Django", score: 85 },
                { name: "API Design", score: 88 },
                { name: "Database", score: 87 },
            ],
            feedback: "Strong performance in core backend technologies. Consider exploring more advanced caching patterns."
        }
    ]

    return (
        <div className="flex flex-col h-full bg-zinc-50/50">
            <header className="flex h-16 items-center justify-between border-b bg-white px-8">
                <div>
                    <h1 className="text-2xl font-bold text-zinc-900">My Results</h1>
                    <p className="text-sm text-zinc-500">View your assessment outcomes</p>
                </div>
            </header>

            <div className="flex-1 p-8 space-y-6">
                {results.map((result) => (
                    <Card key={result.id} className="border-zinc-200">
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <div>
                                    <CardTitle className="text-xl">{result.title}</CardTitle>
                                    <CardDescription>{result.company} • {result.date}</CardDescription>
                                </div>
                                <div className="text-right">
                                    <div className="flex items-center gap-2">
                                        <CheckCircle2 className="h-5 w-5 text-green-500" />
                                        <span className="text-3xl font-bold text-green-600">{result.score}%</span>
                                    </div>
                                    <Badge className="bg-green-100 text-green-700 mt-1">Grade: {result.grade}</Badge>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid grid-cols-2 gap-8">
                                <div>
                                    <h3 className="text-sm font-medium text-zinc-900 mb-4 flex items-center gap-2">
                                        <TrendingUp className="h-4 w-4 text-blue-500" />
                                        Skill Breakdown
                                    </h3>
                                    <div className="space-y-3">
                                        {result.skills.map((skill) => (
                                            <div key={skill.name} className="space-y-1">
                                                <div className="flex justify-between text-sm">
                                                    <span className="text-zinc-600">{skill.name}</span>
                                                    <span className="font-medium">{skill.score}%</span>
                                                </div>
                                                <Progress value={skill.score} className="h-2 bg-zinc-200 [&>*]:bg-blue-500" />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div>
                                    <h3 className="text-sm font-medium text-zinc-900 mb-4">Feedback</h3>
                                    <div className="p-4 rounded-lg bg-blue-50 border border-blue-100">
                                        <p className="text-sm text-blue-800">{result.feedback}</p>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    )
}
