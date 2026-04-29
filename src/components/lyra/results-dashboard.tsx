"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { EvaluationResult, JobAnalysis } from "@/lib/types"
import {
    RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
    PieChart, Pie, Cell,
    ResponsiveContainer
} from "recharts"
import { Shield, TrendingUp, AlertTriangle, CheckCircle, Award, Clock } from "lucide-react"

interface ResultsDashboardProps {
    evaluation: EvaluationResult
    analysis: JobAnalysis
}

const RECOMMENDATION_STYLES: Record<string, { bg: string; text: string; icon: React.ReactNode }> = {
    "Strong Hire": { bg: "#10b981", text: "#10b981", icon: <Award className="h-6 w-6" /> },
    "Hire": { bg: "#D72638", text: "#D72638", icon: <CheckCircle className="h-6 w-6" /> },
    "Review": { bg: "#FBE4E3", text: "#FBE4E3", icon: <Clock className="h-6 w-6" /> },
    "Reject": { bg: "#98111E", text: "#98111E", icon: <AlertTriangle className="h-6 w-6" /> }
}

const RISK_COLORS = {
    Low: "#10b981",
    Medium: "#FBE4E3",
    High: "#D72638"
}

export function ResultsDashboard({ evaluation, analysis }: ResultsDashboardProps) {
    const recStyle = RECOMMENDATION_STYLES[evaluation.recommendation] || RECOMMENDATION_STYLES["Review"]

    const radarData = evaluation.skillScores.map(s => ({
        skill: s.skill.length > 10 ? s.skill.slice(0, 10) + "..." : s.skill,
        fullName: s.skill,
        score: s.score,
        fullMark: 100
    }))

    const integrityData = [
        { name: "Trust", value: evaluation.integrityScore },
        { name: "Risk", value: 100 - evaluation.integrityScore }
    ]

    return (
        <div className="min-h-screen p-8" style={{ background: "linear-gradient(135deg, #3F0D12 0%, #1a0508 50%, #3F0D12 100%)" }}>
            <div className="max-w-6xl mx-auto space-y-8">
                {/* Header */}
                <div className="text-center">
                    <Badge className="mb-4" style={{ backgroundColor: "rgba(215, 38, 56, 0.2)", color: "#D72638", borderColor: "rgba(215, 38, 56, 0.3)" }}>
                        Phase 5-6: Evaluation Complete
                    </Badge>
                    <h1 className="text-3xl font-bold mb-2" style={{ color: "#FBE4E3" }}>LYRA Evaluation Report</h1>
                    <p style={{ color: "rgba(251, 228, 227, 0.6)" }}>{analysis.roleTitle} Assessment Results</p>
                </div>

                {/* Main Score Cards */}
                <div className="grid grid-cols-3 gap-6">
                    {/* Verdict */}
                    <Card className="border-0 col-span-1" style={{ backgroundColor: "rgba(251, 228, 227, 0.08)", backdropFilter: "blur(20px)" }}>
                        <CardContent className="p-6 text-center">
                            <div className="mx-auto mb-4 h-16 w-16 rounded-2xl flex items-center justify-center" style={{ backgroundColor: `${recStyle.bg}20`, color: recStyle.text }}>
                                {recStyle.icon}
                            </div>
                            <div className="text-5xl font-bold mb-2" style={{ color: "#FBE4E3" }}>
                                {evaluation.overallScore}
                            </div>
                            <p className="text-sm mb-3" style={{ color: "rgba(251, 228, 227, 0.6)" }}>Overall Score</p>
                            <Badge className="text-sm px-4 py-1" style={{ backgroundColor: `${recStyle.bg}30`, color: recStyle.text }}>
                                {evaluation.recommendation.toUpperCase()}
                            </Badge>
                        </CardContent>
                    </Card>

                    {/* Integrity Shield */}
                    <Card className="border-0 col-span-1" style={{ backgroundColor: "rgba(251, 228, 227, 0.08)", backdropFilter: "blur(20px)" }}>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm flex items-center gap-2" style={{ color: "rgba(251, 228, 227, 0.6)" }}>
                                <Shield className="h-4 w-4" /> Integrity Shield
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="h-40">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={integrityData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={40}
                                            outerRadius={60}
                                            dataKey="value"
                                            startAngle={90}
                                            endAngle={-270}
                                        >
                                            <Cell fill={RISK_COLORS[evaluation.riskLevel]} />
                                            <Cell fill="#3F0D12" />
                                        </Pie>
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                            <div className="text-center -mt-4">
                                <div className="text-2xl font-bold" style={{ color: "#FBE4E3" }}>{evaluation.integrityScore}%</div>
                                <Badge variant="outline" style={{ color: RISK_COLORS[evaluation.riskLevel], borderColor: RISK_COLORS[evaluation.riskLevel] }}>
                                    {evaluation.riskLevel} Risk
                                </Badge>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Skill Radar */}
                    <Card className="border-0 col-span-1" style={{ backgroundColor: "rgba(251, 228, 227, 0.08)", backdropFilter: "blur(20px)" }}>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm flex items-center gap-2" style={{ color: "rgba(251, 228, 227, 0.6)" }}>
                                <TrendingUp className="h-4 w-4" /> Skill Radar
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="h-48">
                                <ResponsiveContainer width="100%" height="100%">
                                    <RadarChart data={radarData}>
                                        <PolarGrid stroke="rgba(251, 228, 227, 0.2)" />
                                        <PolarAngleAxis dataKey="skill" tick={{ fill: "rgba(251, 228, 227, 0.6)", fontSize: 10 }} />
                                        <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: "rgba(251, 228, 227, 0.4)", fontSize: 10 }} />
                                        <Radar
                                            name="Score"
                                            dataKey="score"
                                            stroke="#D72638"
                                            fill="#D72638"
                                            fillOpacity={0.3}
                                        />
                                    </RadarChart>
                                </ResponsiveContainer>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Skill Breakdown */}
                <Card className="border-0" style={{ backgroundColor: "rgba(251, 228, 227, 0.08)", backdropFilter: "blur(20px)" }}>
                    <CardHeader>
                        <CardTitle className="text-lg" style={{ color: "#FBE4E3" }}>Skill Breakdown</CardTitle>
                        <CardDescription style={{ color: "rgba(251, 228, 227, 0.5)" }}>Individual skill performance with AI feedback</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-2 gap-4">
                            {evaluation.skillScores.map((skill, i) => (
                                <div key={i} className="p-4 rounded-lg" style={{ backgroundColor: "rgba(251, 228, 227, 0.05)", border: "1px solid rgba(251, 228, 227, 0.1)" }}>
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="font-medium" style={{ color: "#FBE4E3" }}>{skill.skill}</span>
                                        <span className="text-lg font-bold" style={{ color: skill.score >= 70 ? "#10b981" : skill.score >= 50 ? "#FBE4E3" : "#D72638" }}>
                                            {skill.score}%
                                        </span>
                                    </div>
                                    <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: "rgba(251, 228, 227, 0.1)" }}>
                                        <div
                                            className="h-full rounded-full transition-all"
                                            style={{
                                                width: `${skill.score}%`,
                                                backgroundColor: skill.score >= 70 ? "#10b981" : skill.score >= 50 ? "#FBE4E3" : "#D72638"
                                            }}
                                        />
                                    </div>
                                    <p className="text-xs mt-2" style={{ color: "rgba(251, 228, 227, 0.5)" }}>{skill.feedback}</p>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Integrity Signals */}
                <Card className="border-0" style={{ backgroundColor: "rgba(251, 228, 227, 0.08)", backdropFilter: "blur(20px)" }}>
                    <CardHeader>
                        <CardTitle className="text-lg" style={{ color: "#FBE4E3" }}>Integrity Signals</CardTitle>
                        <CardDescription style={{ color: "rgba(251, 228, 227, 0.5)" }}>Automated fraud detection analysis</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-3">
                            {evaluation.integritySignals.map((signal, i) => (
                                <div key={i} className="flex items-center justify-between p-3 rounded-lg" style={{ backgroundColor: "rgba(251, 228, 227, 0.05)", border: "1px solid rgba(251, 228, 227, 0.1)" }}>
                                    <div className="flex items-center gap-3">
                                        {signal.riskLevel === "Low" ? (
                                            <CheckCircle className="h-5 w-5" style={{ color: "#10b981" }} />
                                        ) : signal.riskLevel === "Medium" ? (
                                            <AlertTriangle className="h-5 w-5" style={{ color: "#FBE4E3" }} />
                                        ) : (
                                            <AlertTriangle className="h-5 w-5" style={{ color: "#D72638" }} />
                                        )}
                                        <div>
                                            <p className="text-sm font-medium" style={{ color: "#FBE4E3" }}>{signal.type}</p>
                                            <p className="text-xs" style={{ color: "rgba(251, 228, 227, 0.5)" }}>{signal.description}</p>
                                        </div>
                                    </div>
                                    <Badge style={{ color: RISK_COLORS[signal.riskLevel], backgroundColor: `${RISK_COLORS[signal.riskLevel]}20`, borderColor: RISK_COLORS[signal.riskLevel] }}>
                                        {signal.riskLevel}
                                    </Badge>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* AI Feedback */}
                <Card className="border-0" style={{ background: "linear-gradient(135deg, rgba(215, 38, 56, 0.15) 0%, rgba(152, 17, 30, 0.15) 100%)", backdropFilter: "blur(20px)" }}>
                    <CardHeader>
                        <CardTitle className="text-lg" style={{ color: "#FBE4E3" }}>LYRA Evaluation</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="leading-relaxed" style={{ color: "rgba(251, 228, 227, 0.8)" }}>{evaluation.feedback}</p>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
