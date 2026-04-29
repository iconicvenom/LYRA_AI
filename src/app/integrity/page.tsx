"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { ShieldCheck, ShieldAlert, Eye, Monitor, AlertTriangle, CheckCircle2, XCircle } from "lucide-react"

export default function IntegrityPage() {
    const integrityLogs = [
        { id: 1, candidate: "Bob Developer", event: "Tab Switch", count: 7, severity: "High", time: "09:15:32", action: "Under Review" },
        { id: 2, candidate: "Dave Engineer", event: "Copy/Paste", count: 3, severity: "Medium", time: "10:22:18", action: "Flagged" },
        { id: 3, candidate: "Alice Candidate", event: "Tab Switch", count: 1, severity: "Low", time: "09:12:00", action: "Verified" },
    ]

    const stats = {
        totalSessions: 45,
        verified: 38,
        flagged: 5,
        underReview: 2
    }

    const getSeverityColor = (severity: string) => {
        switch (severity) {
            case "High": return "bg-red-100 text-red-700 border-red-200"
            case "Medium": return "bg-amber-100 text-amber-700 border-amber-200"
            case "Low": return "bg-green-100 text-green-700 border-green-200"
            default: return "bg-zinc-100 text-zinc-600"
        }
    }

    const getActionIcon = (action: string) => {
        switch (action) {
            case "Verified": return <CheckCircle2 className="h-4 w-4 text-green-600" />
            case "Flagged": return <AlertTriangle className="h-4 w-4 text-amber-500" />
            case "Under Review": return <XCircle className="h-4 w-4 text-red-500" />
            default: return null
        }
    }

    return (
        <div className="flex flex-col h-full bg-zinc-50/50">
            <header className="flex h-16 items-center justify-between border-b bg-white px-8">
                <div className="flex items-center gap-3">
                    <ShieldCheck className="h-6 w-6 text-green-600" />
                    <h1 className="text-2xl font-bold text-zinc-900">Integrity Monitoring</h1>
                </div>
                <Badge variant="outline" className="text-green-600 border-green-200 bg-green-50">
                    Proctoring: Active
                </Badge>
            </header>

            <div className="flex-1 p-8 space-y-8">
                {/* Stats Overview */}
                <div className="grid grid-cols-4 gap-4">
                    <Card className="border-zinc-100">
                        <CardContent className="pt-6 flex items-center justify-between">
                            <div>
                                <p className="text-xs text-zinc-500">Total Sessions</p>
                                <p className="text-2xl font-bold">{stats.totalSessions}</p>
                            </div>
                            <Monitor className="h-8 w-8 text-zinc-300" />
                        </CardContent>
                    </Card>
                    <Card className="border-green-100 bg-green-50/50">
                        <CardContent className="pt-6 flex items-center justify-between">
                            <div>
                                <p className="text-xs text-green-600">Verified</p>
                                <p className="text-2xl font-bold text-green-700">{stats.verified}</p>
                            </div>
                            <CheckCircle2 className="h-8 w-8 text-green-400" />
                        </CardContent>
                    </Card>
                    <Card className="border-amber-100 bg-amber-50/50">
                        <CardContent className="pt-6 flex items-center justify-between">
                            <div>
                                <p className="text-xs text-amber-600">Flagged</p>
                                <p className="text-2xl font-bold text-amber-700">{stats.flagged}</p>
                            </div>
                            <AlertTriangle className="h-8 w-8 text-amber-400" />
                        </CardContent>
                    </Card>
                    <Card className="border-red-100 bg-red-50/50">
                        <CardContent className="pt-6 flex items-center justify-between">
                            <div>
                                <p className="text-xs text-red-600">Under Review</p>
                                <p className="text-2xl font-bold text-red-700">{stats.underReview}</p>
                            </div>
                            <ShieldAlert className="h-8 w-8 text-red-400" />
                        </CardContent>
                    </Card>
                </div>

                {/* Integrity Rules */}
                <Card className="border-zinc-200">
                    <CardHeader>
                        <CardTitle>Integrity Rules (Phase 5)</CardTitle>
                        <CardDescription>Automated flagging based on proctoring signals.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        <div className="p-3 rounded-lg border border-zinc-100 bg-zinc-50 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <Eye className="h-5 w-5 text-zinc-500" />
                                <span className="text-sm">Tab Switches &gt; 5</span>
                            </div>
                            <Badge variant="outline" className="text-red-600 border-red-200">Status = Under Review</Badge>
                        </div>
                        <div className="p-3 rounded-lg border border-zinc-100 bg-zinc-50 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <Monitor className="h-5 w-5 text-zinc-500" />
                                <span className="text-sm">Person Not Detected</span>
                            </div>
                            <Badge variant="outline" className="text-red-600 border-red-200">Status = Under Review</Badge>
                        </div>
                        <div className="p-3 rounded-lg border border-zinc-100 bg-zinc-50 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <ShieldAlert className="h-5 w-5 text-zinc-500" />
                                <span className="text-sm">Multiple Faces Detected</span>
                            </div>
                            <Badge variant="outline" className="text-amber-600 border-amber-200">Status = Flagged</Badge>
                        </div>
                    </CardContent>
                </Card>

                {/* Recent Alerts */}
                <Card className="border-zinc-200">
                    <CardHeader>
                        <CardTitle>Recent Integrity Alerts</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="divide-y divide-zinc-100">
                            {integrityLogs.map((log) => (
                                <div key={log.id} className="py-4 flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        {getActionIcon(log.action)}
                                        <div>
                                            <p className="font-medium text-zinc-900">{log.candidate}</p>
                                            <p className="text-xs text-zinc-500">{log.event} detected {log.count}x at {log.time}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <Badge className={getSeverityColor(log.severity)}>{log.severity}</Badge>
                                        <Button variant="outline" size="sm">Review</Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
