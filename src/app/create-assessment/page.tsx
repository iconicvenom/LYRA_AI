"use client"

import { useState } from "react"
import { JobAnalysis, AssessmentBlueprint, EvaluationResult } from "@/lib/types"
import { generateAssessment, generateDummyResponses, evaluateCandidate } from "@/lib/gemini-service"
import { JDParser } from "@/components/lyra/jd-parser"
import { SkillGraph } from "@/components/lyra/skill-graph"
import { AssessmentView } from "@/components/lyra/assessment-view"
import { ResultsDashboard } from "@/components/lyra/results-dashboard"

type Phase = "jd-input" | "skill-map" | "blueprint" | "results"

export default function CreateAssessmentPage() {
    const [phase, setPhase] = useState<Phase>("jd-input")
    const [jobAnalysis, setJobAnalysis] = useState<JobAnalysis | null>(null)
    const [blueprint, setBlueprint] = useState<AssessmentBlueprint | null>(null)
    const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null)
    const [isLoading, setIsLoading] = useState(false)

    const handleJDAnalyzed = (analysis: JobAnalysis) => {
        setJobAnalysis(analysis)
        setPhase("skill-map")
    }

    const handleSkillMapConfirmed = async () => {
        if (!jobAnalysis) return
        setIsLoading(true)

        try {
            const assessmentBlueprint = await generateAssessment(jobAnalysis)
            setBlueprint(assessmentBlueprint)
            setPhase("blueprint")
        } catch (error) {
            console.error("Blueprint generation failed:", error)
        } finally {
            setIsLoading(false)
        }
    }

    const handleRunSimulation = async () => {
        if (!jobAnalysis || !blueprint) return
        setIsLoading(true)

        try {
            const candidateResponses = await generateDummyResponses(
                blueprint.questions,
                jobAnalysis.experienceLevel
            )

            const evalResult = await evaluateCandidate(
                jobAnalysis,
                blueprint.questions,
                candidateResponses
            )
            setEvaluation(evalResult)
            setPhase("results")
        } catch (error) {
            console.error("Simulation failed:", error)
        } finally {
            setIsLoading(false)
        }
    }

    switch (phase) {
        case "jd-input":
            return <JDParser onComplete={handleJDAnalyzed} />

        case "skill-map":
            return jobAnalysis ? (
                <SkillGraph analysis={jobAnalysis} onConfirm={handleSkillMapConfirmed} />
            ) : null

        case "blueprint":
            return blueprint ? (
                <AssessmentView
                    blueprint={blueprint}
                    onRunSimulation={handleRunSimulation}
                    isSimulating={isLoading}
                />
            ) : null

        case "results":
            return evaluation && jobAnalysis ? (
                <ResultsDashboard evaluation={evaluation} analysis={jobAnalysis} />
            ) : null

        default:
            return <JDParser onComplete={handleJDAnalyzed} />
    }
}
