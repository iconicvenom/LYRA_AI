"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Search, Filter, ChevronRight, CheckCircle2, Clock, AlertTriangle } from "lucide-react"
import Link from "next/link"

export default function CandidatesPage() {
    const candidates = [
        { id: "cand_01", name: "Alice Candidate", role: "Senior Full Stack Engineer", score: 88.5, status: "Shortlisted", integrity: "Verified", avatar: "AC" },
        { id: "cand_02", name: "Bob Developer", role: "Senior Full Stack Engineer", score: 72.0, status: "Under Review", integrity: "Flagged", avatar: "BD" },
        { id: "cand_03", name: "Carol Designer", role: "Product Designer (UX/UI)", score: 91.2, status: "Shortlisted", integrity: "Verified", avatar: "CD" },
        { id: "cand_04", name: "Dave Engineer", role: "DevOps Engineer Lead", score: null, status: "In Progress", integrity: "Pending", avatar: "DE" },
    ]

    const getStatusColor = (status: string) => {
        switch (status) {
            case "Shortlisted": return "bg-green-100 text-green-700"
            case "Under Review": return "bg-amber-100 text-amber-700"
            case "In Progress": return "bg-blue-100 text-blue-700"
            default: return "bg-zinc-100 text-zinc-600"
        }
    }

    const getIntegrityIcon = (integrity: string) => {
        switch (integrity) {
            case "Verified": return <CheckCircle2 className="h-4 w-4 text-green-600" />
            case "Flagged": return <AlertTriangle className="h-4 w-4 text-amber-500" />
            default: return <Clock className="h-4 w-4 text-zinc-400" />
        }
    }

    return (
        <div className="flex flex-col h-full bg-zinc-50/50">
            <header className="flex h-16 items-center justify-between border-b bg-white px-8">
                <h1 className="text-2xl font-bold text-zinc-900">Candidates</h1>
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-zinc-400" />
                        <input className="h-9 w-64 rounded-md border border-zinc-200 bg-zinc-50 pl-9 text-sm outline-none focus:border-green-500" placeholder="Search candidates..." />
                    </div>
                    <Button variant="outline" className="gap-2">
                        <Filter className="h-4 w-4" />
                        Filter
                    </Button>
                </div>
            </header>

            <div className="flex-1 p-8 space-y-6">
                <Tabs defaultValue="all" className="w-full">
                    <TabsList className="bg-zinc-100">
                        <TabsTrigger value="all">All Candidates</TabsTrigger>
                        <TabsTrigger value="shortlisted">Shortlisted</TabsTrigger>
                        <TabsTrigger value="review">Under Review</TabsTrigger>
                        <TabsTrigger value="rejected">Rejected</TabsTrigger>
                    </TabsList>

                    <TabsContent value="all" className="mt-6">
                        <Card className="border-zinc-200">
                            <CardHeader className="pb-0">
                                <CardTitle className="text-sm font-medium text-zinc-500">All Candidates ({candidates.length})</CardTitle>
                            </CardHeader>
                            <CardContent className="p-0">
                                <div className="divide-y divide-zinc-100">
                                    {candidates.map((cand) => (
                                        <div key={cand.id} className="flex items-center justify-between p-4 hover:bg-zinc-50 transition-colors">
                                            <div className="flex items-center gap-4">
                                                <Avatar className="h-10 w-10">
                                                    <AvatarFallback className="bg-zinc-200 text-zinc-600 text-sm">{cand.avatar}</AvatarFallback>
                                                </Avatar>
                                                <div>
                                                    <p className="font-medium text-zinc-900">{cand.name}</p>
                                                    <p className="text-xs text-zinc-500">{cand.role}</p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-6">
                                                <div className="w-32">
                                                    {cand.score !== null ? (
                                                        <div className="space-y-1">
                                                            <div className="flex justify-between text-xs">
                                                                <span className="text-zinc-500">Score</span>
                                                                <span className="font-medium">{cand.score}%</span>
                                                            </div>
                                                            <Progress value={cand.score} className="h-1.5 bg-zinc-200 [&>*]:bg-green-500" />
                                                        </div>
                                                    ) : (
                                                        <span className="text-xs text-zinc-400">Pending...</span>
                                                    )}
                                                </div>

                                                <div className="flex items-center gap-2 w-24">
                                                    {getIntegrityIcon(cand.integrity)}
                                                    <span className="text-xs text-zinc-600">{cand.integrity}</span>
                                                </div>

                                                <Badge className={getStatusColor(cand.status)}>{cand.status}</Badge>

                                                <Link href={`/candidates/${cand.id}`}>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8">
                                                        <ChevronRight className="h-4 w-4 text-zinc-400" />
                                                    </Button>
                                                </Link>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    )
}
