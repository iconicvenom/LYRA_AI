"use client"

import { useState } from "react"
import { JobAnalysis, AssessmentBlueprint } from "@/lib/types"
import { JDParser } from "@/components/lyra/jd-parser"
import { SkillGraph } from "@/components/lyra/skill-graph"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { generateQuestionsFromJD } from "@/lib/question-generator"

type Phase = "jd-input" | "skill-map"

export default function CandidatePortalPage() {
    const router = useRouter()
    const { user } = useAuth()
    const [phase, setPhase] = useState<Phase>("jd-input")
    const [jobAnalysis, setJobAnalysis] = useState<JobAnalysis | null>(null)

    const handleJDAnalyzed = (analysis: JobAnalysis) => {
        setJobAnalysis(analysis)
        setPhase("skill-map")
    }

    const handleStartTest = () => {
        if (!jobAnalysis) return

        // Generate questions based on JD
        const questions = generateQuestionsFromJD(jobAnalysis)

        // Store in localStorage for test page
        localStorage.setItem("candidate_jd_analysis", JSON.stringify(jobAnalysis))
        localStorage.setItem("generated_questions", JSON.stringify(questions))

        // Navigate to test
        router.push("/portal/test")
    }

    switch (phase) {
        case "jd-input":
            return <JDParser onComplete={handleJDAnalyzed} />

        case "skill-map":
            return jobAnalysis ? (
                <SkillGraph analysis={jobAnalysis} onConfirm={handleStartTest} />
            ) : null

        default:
            return <JDParser onComplete={handleJDAnalyzed} />
    }
}
