// LYRA Types - AI-Powered Hiring Intelligence

export interface Skill {
    name: string
    category: "Technical" | "Soft" | "Tool" | "Domain"
    importance: number // 1-10
    rationale: string
}

export interface JobAnalysis {
    roleTitle: string
    experienceLevel: string
    summary: string
    skills: Skill[]
    rawJD: string
}

export interface Question {
    id: string
    type: "MCQ" | "Subjective" | "Practical"
    question: string
    options?: string[] // For MCQ
    starterCode?: string // For Practical
    relatedSkills: string[]
    difficulty: "Easy" | "Medium" | "Hard"
    estimatedMinutes: number
    rubric: string
}

export interface AssessmentBlueprint {
    jobAnalysisId: string
    questions: Question[]
    totalTime: number
    generatedAt: string
}

export interface CandidateResponse {
    questionId: string
    answer: string
    timeTakenSeconds: number
}

export interface SkillScore {
    skill: string
    score: number // 0-100
    feedback: string
}

export interface IntegritySignal {
    type: "Time Analysis" | "Answer Consistency" | "Skill Match" | "Behavioral"
    riskLevel: "Low" | "Medium" | "High"
    description: string
}

export interface EvaluationResult {
    overallScore: number // 0-100
    integrityScore: number // 0-100
    riskLevel: "Low" | "Medium" | "High"
    recommendation: "Strong Hire" | "Hire" | "Review" | "Reject"
    skillScores: SkillScore[]
    integritySignals: IntegritySignal[]
    feedback: string
    evaluatedAt: string
}

export type Phase =
    | "jd-input"
    | "skill-map"
    | "blueprint"
    | "simulation"
    | "evaluation"
    | "results"
