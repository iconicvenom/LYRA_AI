"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { AssessmentBlueprint, Question } from "@/lib/types"
import { Clock, Code, MessageSquare, CheckSquare, Play, Loader2 } from "lucide-react"

interface AssessmentViewProps {
    blueprint: AssessmentBlueprint
    onRunSimulation: () => void
    isSimulating: boolean
}

const TYPE_ICONS: Record<string, React.ReactNode> = {
    MCQ: <CheckSquare className="h-4 w-4" />,
    Subjective: <MessageSquare className="h-4 w-4" />,
    Practical: <Code className="h-4 w-4" />
}

const DIFFICULTY_STYLES: Record<string, { bg: string; color: string; border: string }> = {
    Easy: { bg: "rgba(16, 185, 129, 0.2)", color: "#10b981", border: "rgba(16, 185, 129, 0.3)" },
    Medium: { bg: "rgba(251, 228, 227, 0.2)", color: "#FBE4E3", border: "rgba(251, 228, 227, 0.3)" },
    Hard: { bg: "rgba(215, 38, 56, 0.2)", color: "#D72638", border: "rgba(215, 38, 56, 0.3)" }
}

export function AssessmentView({ blueprint, onRunSimulation, isSimulating }: AssessmentViewProps) {
    const [expandedQ, setExpandedQ] = useState<string | null>(null)

    return (
        <div className="min-h-screen p-8" style={{ background: "linear-gradient(135deg, #3F0D12 0%, #1a0508 50%, #3F0D12 100%)" }}>
            <div className="max-w-4xl mx-auto space-y-6">
                {/* Header */}
                <div className="text-center mb-8">
                    <Badge className="mb-4" style={{ backgroundColor: "rgba(152, 17, 30, 0.2)", color: "#D72638", borderColor: "rgba(152, 17, 30, 0.3)" }}>
                        Phase 3: Assessment Architecture
                    </Badge>
                    <h1 className="text-3xl font-bold mb-2" style={{ color: "#FBE4E3" }}>Assessment Blueprint</h1>
                    <p style={{ color: "rgba(251, 228, 227, 0.6)" }}>
                        {blueprint.questions.length} questions • {blueprint.totalTime} minutes total
                    </p>
                </div>

                {/* Question Cards */}
                <div className="space-y-4">
                    {blueprint.questions.map((q, index) => (
                        <QuestionCard
                            key={q.id}
                            question={q}
                            index={index}
                            isExpanded={expandedQ === q.id}
                            onToggle={() => setExpandedQ(expandedQ === q.id ? null : q.id)}
                        />
                    ))}
                </div>

                {/* Simulation Action */}
                <Card className="border-0" style={{ background: "linear-gradient(135deg, rgba(215, 38, 56, 0.15) 0%, rgba(152, 17, 30, 0.15) 100%)", backdropFilter: "blur(20px)" }}>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="text-lg font-semibold" style={{ color: "#FBE4E3" }}>Ready to Test?</h3>
                                <p className="text-sm" style={{ color: "rgba(251, 228, 227, 0.6)" }}>Run a ghost simulation to see LYRA&apos;s evaluation capabilities</p>
                            </div>
                            <Button
                                onClick={onRunSimulation}
                                disabled={isSimulating}
                                className="h-12 px-6 text-white font-semibold"
                                style={{
                                    background: "linear-gradient(135deg, #D72638 0%, #98111E 100%)",
                                    boxShadow: "0 4px 20px rgba(215, 38, 56, 0.4)"
                                }}
                            >
                                {isSimulating ? (
                                    <>
                                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                        Simulating Candidate...
                                    </>
                                ) : (
                                    <>
                                        <Play className="mr-2 h-5 w-5" />
                                        Run Simulation
                                    </>
                                )}
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}

function QuestionCard({ question, index, isExpanded, onToggle }: { question: Question; index: number; isExpanded: boolean; onToggle: () => void }) {
    const diffStyle = DIFFICULTY_STYLES[question.difficulty]

    return (
        <Card
            className="border-0 transition-all cursor-pointer"
            style={{ backgroundColor: "rgba(251, 228, 227, 0.05)", backdropFilter: "blur(20px)" }}
            onClick={onToggle}
        >
            <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: "rgba(215, 38, 56, 0.2)", color: "#D72638" }}>
                            {TYPE_ICONS[question.type]}
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <CardTitle className="text-base" style={{ color: "#FBE4E3" }}>Question {index + 1}</CardTitle>
                                <Badge variant="outline" className="text-xs" style={{ color: "#D72638", borderColor: "rgba(215, 38, 56, 0.5)" }}>
                                    {question.type}
                                </Badge>
                            </div>
                            <div className="flex items-center gap-2 mt-1">
                                {question.relatedSkills.slice(0, 2).map((skill, i) => (
                                    <Badge key={i} variant="outline" className="text-[10px]" style={{ color: "rgba(251, 228, 227, 0.6)", borderColor: "rgba(251, 228, 227, 0.2)" }}>
                                        {skill}
                                    </Badge>
                                ))}
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <Badge variant="outline" style={{ backgroundColor: diffStyle.bg, color: diffStyle.color, borderColor: diffStyle.border }}>
                            {question.difficulty}
                        </Badge>
                        <div className="flex items-center gap-1 text-xs" style={{ color: "rgba(251, 228, 227, 0.6)" }}>
                            <Clock className="h-3 w-3" />
                            {question.estimatedMinutes}m
                        </div>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="pt-0">
                <p className={`text-sm ${isExpanded ? "" : "line-clamp-2"}`} style={{ color: "rgba(251, 228, 227, 0.8)" }}>
                    {question.question}
                </p>

                {isExpanded && (
                    <div className="mt-4 space-y-4">
                        {question.options && (
                            <div className="grid grid-cols-2 gap-2">
                                {question.options.map((opt, i) => (
                                    <div key={i} className="p-3 rounded-lg text-sm" style={{ backgroundColor: "rgba(251, 228, 227, 0.05)", border: "1px solid rgba(251, 228, 227, 0.1)", color: "rgba(251, 228, 227, 0.8)" }}>
                                        <span className="font-mono mr-2" style={{ color: "#D72638" }}>{String.fromCharCode(65 + i)}.</span>
                                        {opt}
                                    </div>
                                ))}
                            </div>
                        )}

                        {question.starterCode && (
                            <div className="rounded-lg p-4 overflow-x-auto" style={{ backgroundColor: "#1a0508" }}>
                                <pre className="text-sm font-mono" style={{ color: "#D72638" }}>
                                    {question.starterCode}
                                </pre>
                            </div>
                        )}

                        <div className="p-3 rounded-lg" style={{ backgroundColor: "rgba(215, 38, 56, 0.1)", border: "1px solid rgba(215, 38, 56, 0.2)" }}>
                            <p className="text-xs" style={{ color: "rgba(251, 228, 227, 0.8)" }}>
                                <span className="font-semibold">Rubric:</span> {question.rubric}
                            </p>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    )
}
