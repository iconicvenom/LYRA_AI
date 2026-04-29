"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { JobAnalysis } from "@/lib/types"
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts"
import { CheckCircle, Play, Briefcase, Star } from "lucide-react"

interface SkillGraphProps {
    analysis: JobAnalysis
    onConfirm: () => void
}

const CATEGORY_COLOR_PALETTE = [
    "#D72638", "#FBE4E3", "#98111E", "#ff6b7a", "#ff9aa3", "#7a1018", "#b8242f", "#e8535d"
]

function getCategoryColors(skills: JobAnalysis['skills']): Record<string, string> {
    const uniqueCategories = [...new Set(skills.map(s => s.category))]
    const colorMap: Record<string, string> = {}
    uniqueCategories.forEach((category, index) => {
        colorMap[category] = CATEGORY_COLOR_PALETTE[index % CATEGORY_COLOR_PALETTE.length]
    })
    return colorMap
}

export function SkillGraph({ analysis, onConfirm }: SkillGraphProps) {
    const sortedSkills = [...analysis.skills].sort((a, b) => b.importance - a.importance)
    const displayCount = Math.min(sortedSkills.length, 8)
    const topSkills = sortedSkills.slice(0, displayCount)
    const categoryColors = getCategoryColors(analysis.skills)
    const presentCategories = [...new Set(topSkills.map(s => s.category))]

    const chartData = topSkills.map(skill => ({
        name: skill.name.length > 12 ? skill.name.slice(0, 12) + "..." : skill.name,
        fullName: skill.name,
        importance: skill.importance,
        category: skill.category,
        rationale: skill.rationale,
        color: categoryColors[skill.category]
    }))

    const categoryStats = presentCategories.map(cat => ({
        category: cat,
        count: analysis.skills.filter(s => s.category === cat).length,
        avgImportance: (analysis.skills.filter(s => s.category === cat).reduce((sum, s) => sum + s.importance, 0) / analysis.skills.filter(s => s.category === cat).length).toFixed(1)
    }))

    return (
        <div className="min-h-screen p-8" style={{ background: "linear-gradient(135deg, #3F0D12 0%, #1a0508 50%, #3F0D12 100%)" }}>
            <div className="max-w-5xl mx-auto space-y-8">
                <div className="text-center">
                    <Badge className="mb-4" style={{ backgroundColor: "rgba(215, 38, 56, 0.2)", color: "#D72638", borderColor: "rgba(215, 38, 56, 0.3)" }}>
                        <CheckCircle className="h-3 w-3 mr-1" /> Analysis Complete
                    </Badge>
                    <h1 className="text-3xl font-bold mb-2" style={{ color: "#FBE4E3" }}>Phase 2: Your Skill Profile</h1>
                    <p style={{ color: "rgba(251, 228, 227, 0.6)" }}>LYRA has analyzed your background. Review your skill distribution below.</p>
                </div>

                <Card className="border-0" style={{ backgroundColor: "rgba(251, 228, 227, 0.08)", backdropFilter: "blur(20px)" }}>
                    <CardHeader>
                        <div className="flex items-center gap-3">
                            <div className="h-12 w-12 rounded-xl flex items-center justify-center" style={{ background: "linear-gradient(135deg, #D72638 0%, #98111E 100%)" }}>
                                <Briefcase className="h-6 w-6 text-white" />
                            </div>
                            <div>
                                <CardTitle className="text-xl" style={{ color: "#FBE4E3" }}>{analysis.roleTitle}</CardTitle>
                                <div className="flex gap-2 mt-1">
                                    <Badge variant="outline" style={{ color: "#D72638", borderColor: "rgba(215, 38, 56, 0.5)" }}>{analysis.experienceLevel}</Badge>
                                    <Badge variant="outline" style={{ color: "#FBE4E3", borderColor: "rgba(251, 228, 227, 0.3)" }}>{analysis.skills.length} Skills Identified</Badge>
                                </div>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <p style={{ color: "rgba(251, 228, 227, 0.8)" }} className="leading-relaxed">{analysis.summary}</p>
                    </CardContent>
                </Card>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {categoryStats.map((stat, i) => (
                        <Card key={i} className="border-0" style={{ backgroundColor: "rgba(251, 228, 227, 0.05)" }}>
                            <CardContent className="p-4 text-center">
                                <div className="h-3 w-3 rounded-full mx-auto mb-2" style={{ backgroundColor: categoryColors[stat.category] }} />
                                <p className="text-lg font-bold" style={{ color: "#FBE4E3" }}>{stat.count}</p>
                                <p className="text-xs" style={{ color: "rgba(251, 228, 227, 0.6)" }}>{stat.category} Skills</p>
                                <p className="text-[10px] mt-1" style={{ color: categoryColors[stat.category] }}>Avg: {stat.avgImportance}/10</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                <Card className="border-0" style={{ backgroundColor: "rgba(251, 228, 227, 0.08)", backdropFilter: "blur(20px)" }}>
                    <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2" style={{ color: "#FBE4E3" }}>
                            <Star className="h-5 w-5" style={{ color: "#D72638" }} />
                            Priority Distribution
                        </CardTitle>
                        <CardDescription style={{ color: "rgba(251, 228, 227, 0.5)" }}>
                            Top {displayCount} skills ranked by importance (1-10 scale)
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="h-72">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={chartData} layout="vertical" margin={{ left: 20, right: 20 }}>
                                    <XAxis type="number" domain={[0, 10]} tick={{ fill: "rgba(251, 228, 227, 0.6)", fontSize: 12 }} axisLine={{ stroke: "rgba(251, 228, 227, 0.2)" }} />
                                    <YAxis type="category" dataKey="name" tick={{ fill: "#FBE4E3", fontSize: 12 }} axisLine={{ stroke: "rgba(251, 228, 227, 0.2)" }} width={100} />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: "#3F0D12", border: "1px solid rgba(251, 228, 227, 0.2)", borderRadius: "8px" }}
                                        labelStyle={{ color: "#FBE4E3" }}
                                        formatter={(value: any, name: any, props: any) => [
                                            <span key="value">
                                                <strong>{value}/10</strong> - {props.payload.category}
                                                <br />
                                                <span style={{ fontSize: "11px", opacity: 0.7 }}>{props.payload.rationale}</span>
                                            </span>,
                                            props.payload.fullName
                                        ]}
                                    />
                                    <Bar dataKey="importance" radius={[0, 4, 4, 0]}>
                                        {chartData.map((entry, index) => (
                                            <Cell key={index} fill={entry.color} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="flex justify-center flex-wrap gap-4 mt-4 pt-4" style={{ borderTop: "1px solid rgba(251, 228, 227, 0.1)" }}>
                            {presentCategories.map((cat) => (
                                <div key={cat} className="flex items-center gap-2">
                                    <div className="h-3 w-3 rounded-full" style={{ backgroundColor: categoryColors[cat] }} />
                                    <span className="text-xs" style={{ color: "rgba(251, 228, 227, 0.6)" }}>{cat}</span>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {sortedSkills.map((skill, i) => (
                        <Card key={i} className="border-0 transition-colors hover:opacity-90" style={{ backgroundColor: "rgba(251, 228, 227, 0.05)" }}>
                            <CardContent className="p-4">
                                <div className="flex items-center justify-between mb-2">
                                    <Badge style={{ backgroundColor: `${categoryColors[skill.category]}20`, color: categoryColors[skill.category], borderColor: `${categoryColors[skill.category]}50` }} variant="outline" className="text-[10px]">
                                        {skill.category}
                                    </Badge>
                                    <span className="text-lg font-bold" style={{ color: "#FBE4E3" }}>{skill.importance}</span>
                                </div>
                                <p className="text-sm font-medium truncate" style={{ color: "#FBE4E3" }}>{skill.name}</p>
                                <p className="text-xs mt-1 line-clamp-2" style={{ color: "rgba(251, 228, 227, 0.5)" }}>{skill.rationale}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                <div className="flex justify-center">
                    <Button
                        onClick={onConfirm}
                        className="h-14 px-12 text-lg text-white font-semibold"
                        style={{
                            background: "linear-gradient(135deg, #D72638 0%, #98111E 100%)",
                            boxShadow: "0 4px 20px rgba(215, 38, 56, 0.4)"
                        }}
                    >
                        <Play className="mr-3 h-6 w-6" />
                        Start Assessment Test
                    </Button>
                </div>
            </div>
        </div>
    )
}
