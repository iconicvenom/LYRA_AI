// LYRA Gemini Service - AI Integration Layer
import { GoogleGenerativeAI } from "@google/generative-ai"
import { JobAnalysis, AssessmentBlueprint, Question, CandidateResponse, EvaluationResult } from "./types"

const GEMINI_API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY || ""

const genAI = new GoogleGenerativeAI(GEMINI_API_KEY)
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" })

const LYRA_SYSTEM_PROMPT = `You are LYRA - an AI Hiring Intelligence Orchestrator. Your mission is to:
1. Deeply analyze job descriptions to extract precise skill requirements
2. Design targeted assessments that reveal true candidate capabilities
3. Eliminate fake, irrelevant applications through intelligent evaluation
4. Provide actionable, unbiased hiring recommendations

Always respond with valid JSON matching the requested schema. Be precise, thorough, and fair.`

export async function analyzeJobDescription(rawJD: string): Promise<JobAnalysis> {
    const prompt = `${LYRA_SYSTEM_PROMPT}

Analyze this Job Description and extract structured data:

---
${rawJD}
---

Return ONLY valid JSON matching this schema:
{
  "roleTitle": "string - exact job title",
  "experienceLevel": "string - e.g. 'Junior', 'Mid', 'Senior', 'Lead', 'Principal'",
  "summary": "string - 2-3 sentence executive summary of the role",
  "skills": [
    {
      "name": "string - skill name",
      "category": "Technical" | "Soft" | "Tool" | "Domain",
      "importance": number (1-10, where 10 is absolutely critical),
      "rationale": "string - why this skill matters for this specific role"
    }
  ]
}

Extract 8-12 skills. Prioritize accuracy over quantity.`

    try {
        const result = await model.generateContent(prompt)
        const text = result.response.text()
        const jsonMatch = text.match(/\{[\s\S]*\}/)
        if (!jsonMatch) throw new Error("No JSON found in response")

        const parsed = JSON.parse(jsonMatch[0])
        return { ...parsed, rawJD }
    } catch (error) {
        console.error("JD Analysis failed:", error)
        // Return mock data for demo
        return getMockJobAnalysis(rawJD)
    }
}

export async function generateAssessment(jobAnalysis: JobAnalysis): Promise<AssessmentBlueprint> {
    const prompt = `${LYRA_SYSTEM_PROMPT}

Based on this job analysis, create an assessment blueprint:

Role: ${jobAnalysis.roleTitle}
Level: ${jobAnalysis.experienceLevel}
Key Skills: ${jobAnalysis.skills.map(s => `${s.name} (${s.importance}/10)`).join(", ")}

Create exactly 5 questions with this distribution:
- 2 MCQs (Multiple Choice) - test core knowledge
- 2 Subjective questions - test depth and communication
- 1 Practical question - test real-world application (include starter code if coding)

Return ONLY valid JSON:
{
  "questions": [
    {
      "id": "q1",
      "type": "MCQ" | "Subjective" | "Practical",
      "question": "string",
      "options": ["A", "B", "C", "D"] (only for MCQ),
      "starterCode": "string" (only for Practical if coding),
      "relatedSkills": ["skill1", "skill2"],
      "difficulty": "Easy" | "Medium" | "Hard",
      "estimatedMinutes": number,
      "rubric": "string - how to grade this"
    }
  ]
}`

    try {
        const result = await model.generateContent(prompt)
        const text = result.response.text()
        const jsonMatch = text.match(/\{[\s\S]*\}/)
        if (!jsonMatch) throw new Error("No JSON found")

        const parsed = JSON.parse(jsonMatch[0])
        return {
            jobAnalysisId: jobAnalysis.roleTitle,
            questions: parsed.questions,
            totalTime: parsed.questions.reduce((sum: number, q: Question) => sum + q.estimatedMinutes, 0),
            generatedAt: new Date().toISOString()
        }
    } catch (error) {
        console.error("Assessment generation failed:", error)
        return getMockBlueprint(jobAnalysis)
    }
}

export async function generateDummyResponses(
    questions: Question[],
    level: string
): Promise<CandidateResponse[]> {
    const prompt = `${LYRA_SYSTEM_PROMPT}

Act as a ${level} level candidate taking an assessment. Generate realistic, slightly imperfect responses.

Questions:
${questions.map((q, i) => `${i + 1}. [${q.type}] ${q.question}${q.options ? `\nOptions: ${q.options.join(", ")}` : ""}`).join("\n\n")}

Return ONLY valid JSON array:
[
  {
    "questionId": "q1",
    "answer": "string - the candidate's answer",
    "timeTakenSeconds": number - realistic time (not too fast, not too slow)
  }
]`

    try {
        const result = await model.generateContent(prompt)
        const text = result.response.text()
        const jsonMatch = text.match(/\[[\s\S]*\]/)
        if (!jsonMatch) throw new Error("No JSON array found")

        return JSON.parse(jsonMatch[0])
    } catch (error) {
        console.error("Response generation failed:", error)
        return getMockResponses(questions)
    }
}

export async function evaluateCandidate(
    jobAnalysis: JobAnalysis,
    questions: Question[],
    responses: CandidateResponse[]
): Promise<EvaluationResult> {
    const prompt = `${LYRA_SYSTEM_PROMPT}

Evaluate this candidate's assessment performance:

JOB: ${jobAnalysis.roleTitle} (${jobAnalysis.experienceLevel})
REQUIRED SKILLS: ${jobAnalysis.skills.map(s => s.name).join(", ")}

QUESTIONS & RESPONSES:
${questions.map((q, i) => {
        const resp = responses.find(r => r.questionId === q.id)
        return `Q${i + 1} [${q.type}]: ${q.question}
Rubric: ${q.rubric}
Answer: ${resp?.answer || "No response"}
Time: ${resp?.timeTakenSeconds || 0}s (expected: ${q.estimatedMinutes * 60}s)`
    }).join("\n\n")}

Analyze for:
1. Technical accuracy against rubrics
2. Integrity signals (time anomalies, skill mismatches)
3. Overall hire recommendation

Return ONLY valid JSON:
{
  "overallScore": number (0-100),
  "integrityScore": number (0-100),
  "riskLevel": "Low" | "Medium" | "High",
  "recommendation": "Strong Hire" | "Hire" | "Review" | "Reject",
  "skillScores": [{"skill": "string", "score": number, "feedback": "string"}],
  "integritySignals": [{"type": "Time Analysis" | "Answer Consistency" | "Skill Match", "riskLevel": "Low" | "Medium" | "High", "description": "string"}],
  "feedback": "string - detailed evaluation feedback"
}`

    try {
        const result = await model.generateContent(prompt)
        const text = result.response.text()
        const jsonMatch = text.match(/\{[\s\S]*\}/)
        if (!jsonMatch) throw new Error("No JSON found")

        const parsed = JSON.parse(jsonMatch[0])
        return { ...parsed, evaluatedAt: new Date().toISOString() }
    } catch (error) {
        console.error("Evaluation failed:", error)
        return getMockEvaluation(jobAnalysis.skills)
    }
}

// Mock data for demo/fallback
function getMockJobAnalysis(rawJD: string): JobAnalysis {
    return {
        roleTitle: "Senior Full Stack Engineer",
        experienceLevel: "Senior",
        summary: "A senior engineering role focused on building scalable web applications with modern frameworks. Requires strong backend and frontend expertise.",
        skills: [
            { name: "React", category: "Technical", importance: 9, rationale: "Primary frontend framework for all client-facing applications" },
            { name: "Node.js", category: "Technical", importance: 9, rationale: "Backend runtime for API services" },
            { name: "TypeScript", category: "Technical", importance: 8, rationale: "Type safety required for enterprise codebases" },
            { name: "PostgreSQL", category: "Technical", importance: 7, rationale: "Primary database for structured data" },
            { name: "System Design", category: "Domain", importance: 8, rationale: "Senior engineers must architect scalable solutions" },
            { name: "Communication", category: "Soft", importance: 7, rationale: "Cross-team collaboration is essential" },
            { name: "Git", category: "Tool", importance: 6, rationale: "Version control is mandatory" },
            { name: "AWS", category: "Tool", importance: 7, rationale: "Cloud infrastructure deployment" }
        ],
        rawJD
    }
}

function getMockBlueprint(jobAnalysis: JobAnalysis): AssessmentBlueprint {
    return {
        jobAnalysisId: jobAnalysis.roleTitle,
        questions: [
            { id: "q1", type: "MCQ", question: "Which React hook is used for side effects?", options: ["useState", "useEffect", "useMemo", "useCallback"], relatedSkills: ["React"], difficulty: "Easy", estimatedMinutes: 2, rubric: "Correct answer is useEffect" },
            { id: "q2", type: "MCQ", question: "What is the time complexity of a binary search?", options: ["O(n)", "O(log n)", "O(n²)", "O(1)"], relatedSkills: ["System Design"], difficulty: "Easy", estimatedMinutes: 2, rubric: "Correct answer is O(log n)" },
            { id: "q3", type: "Subjective", question: "Explain the difference between SQL and NoSQL databases. When would you choose each?", relatedSkills: ["PostgreSQL", "System Design"], difficulty: "Medium", estimatedMinutes: 8, rubric: "Should mention ACID vs eventual consistency, schema flexibility, scaling characteristics" },
            { id: "q4", type: "Subjective", question: "Describe a challenging technical problem you solved and your approach.", relatedSkills: ["Communication", "System Design"], difficulty: "Medium", estimatedMinutes: 10, rubric: "Clear problem statement, structured approach, measurable outcome" },
            { id: "q5", type: "Practical", question: "Write a function that finds the two numbers in an array that sum to a target value.", starterCode: "function twoSum(nums: number[], target: number): number[] {\n  // Your code here\n}", relatedSkills: ["TypeScript"], difficulty: "Medium", estimatedMinutes: 15, rubric: "O(n) solution using hash map, handles edge cases" }
        ],
        totalTime: 37,
        generatedAt: new Date().toISOString()
    }
}

function getMockResponses(questions: Question[]): CandidateResponse[] {
    return questions.map((q, i) => ({
        questionId: q.id,
        answer: q.type === "MCQ" ? (q.options?.[1] || "B") : "This is a detailed response demonstrating understanding of the concept...",
        timeTakenSeconds: q.estimatedMinutes * 45 // Slightly faster than expected
    }))
}

function getMockEvaluation(skills: { name: string }[]): EvaluationResult {
    return {
        overallScore: 82,
        integrityScore: 91,
        riskLevel: "Low",
        recommendation: "Hire",
        skillScores: skills.slice(0, 5).map(s => ({ skill: s.name, score: 70 + Math.floor(Math.random() * 25), feedback: "Demonstrated solid understanding" })),
        integritySignals: [
            { type: "Time Analysis", riskLevel: "Low", description: "Answer times within expected range" },
            { type: "Answer Consistency", riskLevel: "Low", description: "Responses align with claimed experience level" }
        ],
        feedback: "Candidate shows strong technical foundation with good problem-solving approach. Communication is clear and structured. Recommended for next round.",
        evaluatedAt: new Date().toISOString()
    }
}
