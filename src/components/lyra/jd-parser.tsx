"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Brain, Sparkles, Loader2 } from "lucide-react"
import { JobAnalysis } from "@/lib/types"
import { analyzeJobDescription } from "@/lib/gemini-service"

interface JDParserProps {
    onComplete: (analysis: JobAnalysis) => void
}

export function JDParser({ onComplete }: JDParserProps) {
    const [rawJD, setRawJD] = useState("")
    const [isAnalyzing, setIsAnalyzing] = useState(false)

    const handleAnalyze = async () => {
        if (!rawJD.trim()) return

        setIsAnalyzing(true)
        try {
            const analysis = await analyzeJobDescription(rawJD)
            onComplete(analysis)
        } catch (error) {
            console.error("Analysis failed:", error)
        } finally {
            setIsAnalyzing(false)
        }
    }

    return (
        <div className="min-h-screen p-8 flex items-center justify-center" style={{ background: "linear-gradient(135deg, #3F0D12 0%, #1a0508 50%, #3F0D12 100%)" }}>
            <Card className="w-full max-w-3xl border-0 shadow-2xl" style={{ backgroundColor: "rgba(251, 228, 227, 0.08)", backdropFilter: "blur(20px)" }}>
                <CardHeader className="text-center pb-2">
                    <div className="mx-auto mb-4 h-16 w-16 rounded-2xl flex items-center justify-center shadow-lg" style={{ background: "linear-gradient(135deg, #D72638 0%, #98111E 100%)", boxShadow: "0 10px 40px rgba(215, 38, 56, 0.4)" }}>
                        <Brain className="h-8 w-8 text-white" />
                    </div>
                    <CardTitle className="text-2xl font-bold" style={{ color: "#FBE4E3" }}>
                        Phase 1: Job Description Intelligence
                    </CardTitle>
                    <CardDescription style={{ color: "rgba(251, 228, 227, 0.6)" }}>
                        Paste a raw job description. LYRA will extract skills, requirements, and build a targeted assessment.
                    </CardDescription>
                </CardHeader>

                <CardContent className="space-y-6">
                    <div className="relative">
                        <textarea
                            value={rawJD}
                            onChange={(e) => setRawJD(e.target.value)}
                            placeholder="Paste the job description here...

Example:
We're looking for a Senior Full Stack Engineer with 5+ years of experience in React, Node.js, and PostgreSQL. You'll be responsible for building scalable web applications..."
                            className="w-full h-64 p-4 rounded-xl border outline-none resize-none font-mono text-sm"
                            style={{
                                backgroundColor: "rgba(251, 228, 227, 0.05)",
                                borderColor: "rgba(251, 228, 227, 0.15)",
                                color: "#FBE4E3"
                            }}
                        />
                        <div className="absolute bottom-3 right-3 flex gap-2">
                            <Badge variant="outline" className="text-xs" style={{ borderColor: "rgba(251, 228, 227, 0.3)", color: "rgba(251, 228, 227, 0.6)" }}>
                                {rawJD.length} chars
                            </Badge>
                        </div>
                    </div>

                    <Button
                        onClick={handleAnalyze}
                        disabled={!rawJD.trim() || isAnalyzing}
                        className="w-full h-12 text-white font-semibold"
                        style={{
                            background: "linear-gradient(135deg, #D72638 0%, #98111E 100%)",
                            boxShadow: "0 4px 20px rgba(215, 38, 56, 0.4)"
                        }}
                    >
                        {isAnalyzing ? (
                            <>
                                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                Analyzing with LYRA...
                            </>
                        ) : (
                            <>
                                <Sparkles className="mr-2 h-5 w-5" />
                                Initiate Analysis
                            </>
                        )}
                    </Button>

                    <div className="grid grid-cols-3 gap-4 pt-4" style={{ borderTop: "1px solid rgba(251, 228, 227, 0.1)" }}>
                        {[
                            { label: "Skills Extraction", desc: "Core, Soft, Tools" },
                            { label: "Priority Mapping", desc: "1-10 Importance" },
                            { label: "Assessment Design", desc: "Targeted Questions" }
                        ].map((feature, i) => (
                            <div key={i} className="text-center p-3 rounded-lg" style={{ backgroundColor: "rgba(251, 228, 227, 0.05)" }}>
                                <p className="text-sm font-medium" style={{ color: "#FBE4E3" }}>{feature.label}</p>
                                <p className="text-xs" style={{ color: "rgba(251, 228, 227, 0.5)" }}>{feature.desc}</p>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
