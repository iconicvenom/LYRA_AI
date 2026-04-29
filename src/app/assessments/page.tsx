"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plus, FileText, Clock, Users, ChevronRight } from "lucide-react"
import Link from "next/link"

export default function AssessmentsPage() {
    const assessments = [
        { id: "assess_01", title: "Senior Full Stack Engineer", status: "Active", sections: 4, candidates: 45, created: "Feb 01, 2026" },
        { id: "assess_02", title: "Product Designer (UX/UI)", status: "Active", sections: 3, candidates: 28, created: "Jan 28, 2026" },
        { id: "assess_03", title: "DevOps Engineer Lead", status: "Draft", sections: 4, candidates: 0, created: "Feb 05, 2026" },
    ]

    return (
        <div className="flex flex-col h-full bg-zinc-50/50">
            <header className="flex h-16 items-center justify-between border-b bg-white px-8">
                <h1 className="text-2xl font-bold text-zinc-900">Assessments</h1>
                <Button className="bg-zinc-900 text-white hover:bg-zinc-800">
                    <Plus className="mr-2 h-4 w-4" />
                    Create Assessment
                </Button>
            </header>

            <div className="flex-1 p-8 space-y-6">
                <Tabs defaultValue="all" className="w-full">
                    <TabsList className="bg-zinc-100">
                        <TabsTrigger value="all">All Assessments</TabsTrigger>
                        <TabsTrigger value="active">Active</TabsTrigger>
                        <TabsTrigger value="draft">Drafts</TabsTrigger>
                        <TabsTrigger value="archived">Archived</TabsTrigger>
                    </TabsList>

                    <TabsContent value="all" className="mt-6 space-y-4">
                        {assessments.map((assess) => (
                            <Card key={assess.id} className="hover:shadow-md transition-shadow cursor-pointer">
                                <CardHeader className="pb-3">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center">
                                                <FileText className="h-5 w-5 text-white" />
                                            </div>
                                            <div>
                                                <CardTitle className="text-lg">{assess.title}</CardTitle>
                                                <CardDescription className="text-xs">Created {assess.created}</CardDescription>
                                            </div>
                                        </div>
                                        <Badge variant={assess.status === "Active" ? "default" : "secondary"} className={assess.status === "Active" ? "bg-green-100 text-green-700" : ""}>
                                            {assess.status}
                                        </Badge>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex items-center justify-between">
                                        <div className="flex gap-6 text-sm text-zinc-500">
                                            <span className="flex items-center gap-1.5">
                                                <Clock className="h-4 w-4" />
                                                {assess.sections} Sections
                                            </span>
                                            <span className="flex items-center gap-1.5">
                                                <Users className="h-4 w-4" />
                                                {assess.candidates} Candidates
                                            </span>
                                        </div>
                                        <Link href={`/assessments/active`}>
                                            <Button variant="ghost" size="sm" className="text-zinc-500 hover:text-zinc-900">
                                                View <ChevronRight className="h-4 w-4 ml-1" />
                                            </Button>
                                        </Link>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    )
}
