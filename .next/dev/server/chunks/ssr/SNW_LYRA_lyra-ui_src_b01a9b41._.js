module.exports = [
"[project]/SNW/LYRA/lyra-ui/src/lib/gemini-service.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "analyzeJobDescription",
    ()=>analyzeJobDescription,
    "evaluateCandidate",
    ()=>evaluateCandidate,
    "generateAssessment",
    ()=>generateAssessment,
    "generateDummyResponses",
    ()=>generateDummyResponses
]);
// LYRA Gemini Service - AI Integration Layer
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f40$google$2f$generative$2d$ai$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/node_modules/@google/generative-ai/dist/index.mjs [app-ssr] (ecmascript)");
;
const GEMINI_API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY || "";
const genAI = new __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f40$google$2f$generative$2d$ai$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["GoogleGenerativeAI"](GEMINI_API_KEY);
const model = genAI.getGenerativeModel({
    model: "gemini-2.0-flash"
});
const LYRA_SYSTEM_PROMPT = `You are LYRA - an AI Hiring Intelligence Orchestrator. Your mission is to:
1. Deeply analyze job descriptions to extract precise skill requirements
2. Design targeted assessments that reveal true candidate capabilities
3. Eliminate fake, irrelevant applications through intelligent evaluation
4. Provide actionable, unbiased hiring recommendations

Always respond with valid JSON matching the requested schema. Be precise, thorough, and fair.`;
async function analyzeJobDescription(rawJD) {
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

Extract 8-12 skills. Prioritize accuracy over quantity.`;
    try {
        const result = await model.generateContent(prompt);
        const text = result.response.text();
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (!jsonMatch) throw new Error("No JSON found in response");
        const parsed = JSON.parse(jsonMatch[0]);
        return {
            ...parsed,
            rawJD
        };
    } catch (error) {
        console.error("JD Analysis failed:", error);
        // Return mock data for demo
        return getMockJobAnalysis(rawJD);
    }
}
async function generateAssessment(jobAnalysis) {
    const prompt = `${LYRA_SYSTEM_PROMPT}

Based on this job analysis, create an assessment blueprint:

Role: ${jobAnalysis.roleTitle}
Level: ${jobAnalysis.experienceLevel}
Key Skills: ${jobAnalysis.skills.map((s)=>`${s.name} (${s.importance}/10)`).join(", ")}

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
}`;
    try {
        const result = await model.generateContent(prompt);
        const text = result.response.text();
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (!jsonMatch) throw new Error("No JSON found");
        const parsed = JSON.parse(jsonMatch[0]);
        return {
            jobAnalysisId: jobAnalysis.roleTitle,
            questions: parsed.questions,
            totalTime: parsed.questions.reduce((sum, q)=>sum + q.estimatedMinutes, 0),
            generatedAt: new Date().toISOString()
        };
    } catch (error) {
        console.error("Assessment generation failed:", error);
        return getMockBlueprint(jobAnalysis);
    }
}
async function generateDummyResponses(questions, level) {
    const prompt = `${LYRA_SYSTEM_PROMPT}

Act as a ${level} level candidate taking an assessment. Generate realistic, slightly imperfect responses.

Questions:
${questions.map((q, i)=>`${i + 1}. [${q.type}] ${q.question}${q.options ? `\nOptions: ${q.options.join(", ")}` : ""}`).join("\n\n")}

Return ONLY valid JSON array:
[
  {
    "questionId": "q1",
    "answer": "string - the candidate's answer",
    "timeTakenSeconds": number - realistic time (not too fast, not too slow)
  }
]`;
    try {
        const result = await model.generateContent(prompt);
        const text = result.response.text();
        const jsonMatch = text.match(/\[[\s\S]*\]/);
        if (!jsonMatch) throw new Error("No JSON array found");
        return JSON.parse(jsonMatch[0]);
    } catch (error) {
        console.error("Response generation failed:", error);
        return getMockResponses(questions);
    }
}
async function evaluateCandidate(jobAnalysis, questions, responses) {
    const prompt = `${LYRA_SYSTEM_PROMPT}

Evaluate this candidate's assessment performance:

JOB: ${jobAnalysis.roleTitle} (${jobAnalysis.experienceLevel})
REQUIRED SKILLS: ${jobAnalysis.skills.map((s)=>s.name).join(", ")}

QUESTIONS & RESPONSES:
${questions.map((q, i)=>{
        const resp = responses.find((r)=>r.questionId === q.id);
        return `Q${i + 1} [${q.type}]: ${q.question}
Rubric: ${q.rubric}
Answer: ${resp?.answer || "No response"}
Time: ${resp?.timeTakenSeconds || 0}s (expected: ${q.estimatedMinutes * 60}s)`;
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
}`;
    try {
        const result = await model.generateContent(prompt);
        const text = result.response.text();
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (!jsonMatch) throw new Error("No JSON found");
        const parsed = JSON.parse(jsonMatch[0]);
        return {
            ...parsed,
            evaluatedAt: new Date().toISOString()
        };
    } catch (error) {
        console.error("Evaluation failed:", error);
        return getMockEvaluation(jobAnalysis.skills);
    }
}
// Mock data for demo/fallback
function getMockJobAnalysis(rawJD) {
    return {
        roleTitle: "Senior Full Stack Engineer",
        experienceLevel: "Senior",
        summary: "A senior engineering role focused on building scalable web applications with modern frameworks. Requires strong backend and frontend expertise.",
        skills: [
            {
                name: "React",
                category: "Technical",
                importance: 9,
                rationale: "Primary frontend framework for all client-facing applications"
            },
            {
                name: "Node.js",
                category: "Technical",
                importance: 9,
                rationale: "Backend runtime for API services"
            },
            {
                name: "TypeScript",
                category: "Technical",
                importance: 8,
                rationale: "Type safety required for enterprise codebases"
            },
            {
                name: "PostgreSQL",
                category: "Technical",
                importance: 7,
                rationale: "Primary database for structured data"
            },
            {
                name: "System Design",
                category: "Domain",
                importance: 8,
                rationale: "Senior engineers must architect scalable solutions"
            },
            {
                name: "Communication",
                category: "Soft",
                importance: 7,
                rationale: "Cross-team collaboration is essential"
            },
            {
                name: "Git",
                category: "Tool",
                importance: 6,
                rationale: "Version control is mandatory"
            },
            {
                name: "AWS",
                category: "Tool",
                importance: 7,
                rationale: "Cloud infrastructure deployment"
            }
        ],
        rawJD
    };
}
function getMockBlueprint(jobAnalysis) {
    return {
        jobAnalysisId: jobAnalysis.roleTitle,
        questions: [
            {
                id: "q1",
                type: "MCQ",
                question: "Which React hook is used for side effects?",
                options: [
                    "useState",
                    "useEffect",
                    "useMemo",
                    "useCallback"
                ],
                relatedSkills: [
                    "React"
                ],
                difficulty: "Easy",
                estimatedMinutes: 2,
                rubric: "Correct answer is useEffect"
            },
            {
                id: "q2",
                type: "MCQ",
                question: "What is the time complexity of a binary search?",
                options: [
                    "O(n)",
                    "O(log n)",
                    "O(n²)",
                    "O(1)"
                ],
                relatedSkills: [
                    "System Design"
                ],
                difficulty: "Easy",
                estimatedMinutes: 2,
                rubric: "Correct answer is O(log n)"
            },
            {
                id: "q3",
                type: "Subjective",
                question: "Explain the difference between SQL and NoSQL databases. When would you choose each?",
                relatedSkills: [
                    "PostgreSQL",
                    "System Design"
                ],
                difficulty: "Medium",
                estimatedMinutes: 8,
                rubric: "Should mention ACID vs eventual consistency, schema flexibility, scaling characteristics"
            },
            {
                id: "q4",
                type: "Subjective",
                question: "Describe a challenging technical problem you solved and your approach.",
                relatedSkills: [
                    "Communication",
                    "System Design"
                ],
                difficulty: "Medium",
                estimatedMinutes: 10,
                rubric: "Clear problem statement, structured approach, measurable outcome"
            },
            {
                id: "q5",
                type: "Practical",
                question: "Write a function that finds the two numbers in an array that sum to a target value.",
                starterCode: "function twoSum(nums: number[], target: number): number[] {\n  // Your code here\n}",
                relatedSkills: [
                    "TypeScript"
                ],
                difficulty: "Medium",
                estimatedMinutes: 15,
                rubric: "O(n) solution using hash map, handles edge cases"
            }
        ],
        totalTime: 37,
        generatedAt: new Date().toISOString()
    };
}
function getMockResponses(questions) {
    return questions.map((q, i)=>({
            questionId: q.id,
            answer: q.type === "MCQ" ? q.options?.[1] || "B" : "This is a detailed response demonstrating understanding of the concept...",
            timeTakenSeconds: q.estimatedMinutes * 45 // Slightly faster than expected
        }));
}
function getMockEvaluation(skills) {
    return {
        overallScore: 82,
        integrityScore: 91,
        riskLevel: "Low",
        recommendation: "Hire",
        skillScores: skills.slice(0, 5).map((s)=>({
                skill: s.name,
                score: 70 + Math.floor(Math.random() * 25),
                feedback: "Demonstrated solid understanding"
            })),
        integritySignals: [
            {
                type: "Time Analysis",
                riskLevel: "Low",
                description: "Answer times within expected range"
            },
            {
                type: "Answer Consistency",
                riskLevel: "Low",
                description: "Responses align with claimed experience level"
            }
        ],
        feedback: "Candidate shows strong technical foundation with good problem-solving approach. Communication is clear and structured. Recommended for next round.",
        evaluatedAt: new Date().toISOString()
    };
}
}),
"[project]/SNW/LYRA/lyra-ui/src/components/ui/card.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "Card",
    ()=>Card,
    "CardAction",
    ()=>CardAction,
    "CardContent",
    ()=>CardContent,
    "CardDescription",
    ()=>CardDescription,
    "CardFooter",
    ()=>CardFooter,
    "CardHeader",
    ()=>CardHeader,
    "CardTitle",
    ()=>CardTitle
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$lib$2f$utils$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/src/lib/utils.ts [app-ssr] (ecmascript)");
;
;
function Card({ className, ...props }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        "data-slot": "card",
        className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$lib$2f$utils$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["cn"])("bg-card text-card-foreground flex flex-col gap-6 rounded-xl border py-6 shadow-sm", className),
        ...props
    }, void 0, false, {
        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/ui/card.tsx",
        lineNumber: 7,
        columnNumber: 5
    }, this);
}
function CardHeader({ className, ...props }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        "data-slot": "card-header",
        className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$lib$2f$utils$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["cn"])("@container/card-header grid auto-rows-min grid-rows-[auto_auto] items-start gap-2 px-6 has-data-[slot=card-action]:grid-cols-[1fr_auto] [.border-b]:pb-6", className),
        ...props
    }, void 0, false, {
        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/ui/card.tsx",
        lineNumber: 20,
        columnNumber: 5
    }, this);
}
function CardTitle({ className, ...props }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        "data-slot": "card-title",
        className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$lib$2f$utils$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["cn"])("leading-none font-semibold", className),
        ...props
    }, void 0, false, {
        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/ui/card.tsx",
        lineNumber: 33,
        columnNumber: 5
    }, this);
}
function CardDescription({ className, ...props }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        "data-slot": "card-description",
        className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$lib$2f$utils$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["cn"])("text-muted-foreground text-sm", className),
        ...props
    }, void 0, false, {
        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/ui/card.tsx",
        lineNumber: 43,
        columnNumber: 5
    }, this);
}
function CardAction({ className, ...props }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        "data-slot": "card-action",
        className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$lib$2f$utils$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["cn"])("col-start-2 row-span-2 row-start-1 self-start justify-self-end", className),
        ...props
    }, void 0, false, {
        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/ui/card.tsx",
        lineNumber: 53,
        columnNumber: 5
    }, this);
}
function CardContent({ className, ...props }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        "data-slot": "card-content",
        className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$lib$2f$utils$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["cn"])("px-6", className),
        ...props
    }, void 0, false, {
        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/ui/card.tsx",
        lineNumber: 66,
        columnNumber: 5
    }, this);
}
function CardFooter({ className, ...props }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        "data-slot": "card-footer",
        className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$lib$2f$utils$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["cn"])("flex items-center px-6 [.border-t]:pt-6", className),
        ...props
    }, void 0, false, {
        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/ui/card.tsx",
        lineNumber: 76,
        columnNumber: 5
    }, this);
}
;
}),
"[project]/SNW/LYRA/lyra-ui/src/components/lyra/jd-parser.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "JDParser",
    ()=>JDParser
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$card$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/src/components/ui/card.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/src/components/ui/button.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$badge$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/src/components/ui/badge.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$brain$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Brain$3e$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/node_modules/lucide-react/dist/esm/icons/brain.js [app-ssr] (ecmascript) <export default as Brain>");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sparkles$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Sparkles$3e$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/node_modules/lucide-react/dist/esm/icons/sparkles.js [app-ssr] (ecmascript) <export default as Sparkles>");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$loader$2d$circle$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Loader2$3e$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/node_modules/lucide-react/dist/esm/icons/loader-circle.js [app-ssr] (ecmascript) <export default as Loader2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$lib$2f$gemini$2d$service$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/src/lib/gemini-service.ts [app-ssr] (ecmascript)");
"use client";
;
;
;
;
;
;
;
function JDParser({ onComplete }) {
    const [rawJD, setRawJD] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [isAnalyzing, setIsAnalyzing] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const handleAnalyze = async ()=>{
        if (!rawJD.trim()) return;
        setIsAnalyzing(true);
        try {
            const analysis = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$lib$2f$gemini$2d$service$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["analyzeJobDescription"])(rawJD);
            onComplete(analysis);
        } catch (error) {
            console.error("Analysis failed:", error);
        } finally{
            setIsAnalyzing(false);
        }
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "min-h-screen p-8 flex items-center justify-center",
        style: {
            background: "linear-gradient(135deg, #3F0D12 0%, #1a0508 50%, #3F0D12 100%)"
        },
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$card$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Card"], {
            className: "w-full max-w-3xl border-0 shadow-2xl",
            style: {
                backgroundColor: "rgba(251, 228, 227, 0.08)",
                backdropFilter: "blur(20px)"
            },
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$card$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["CardHeader"], {
                    className: "text-center pb-2",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "mx-auto mb-4 h-16 w-16 rounded-2xl flex items-center justify-center shadow-lg",
                            style: {
                                background: "linear-gradient(135deg, #D72638 0%, #98111E 100%)",
                                boxShadow: "0 10px 40px rgba(215, 38, 56, 0.4)"
                            },
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$brain$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Brain$3e$__["Brain"], {
                                className: "h-8 w-8 text-white"
                            }, void 0, false, {
                                fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/jd-parser.tsx",
                                lineNumber: 38,
                                columnNumber: 25
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/jd-parser.tsx",
                            lineNumber: 37,
                            columnNumber: 21
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$card$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["CardTitle"], {
                            className: "text-2xl font-bold",
                            style: {
                                color: "#FBE4E3"
                            },
                            children: "Phase 1: Job Description Intelligence"
                        }, void 0, false, {
                            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/jd-parser.tsx",
                            lineNumber: 40,
                            columnNumber: 21
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$card$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["CardDescription"], {
                            style: {
                                color: "rgba(251, 228, 227, 0.6)"
                            },
                            children: "Paste a raw job description. LYRA will extract skills, requirements, and build a targeted assessment."
                        }, void 0, false, {
                            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/jd-parser.tsx",
                            lineNumber: 43,
                            columnNumber: 21
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/jd-parser.tsx",
                    lineNumber: 36,
                    columnNumber: 17
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$card$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["CardContent"], {
                    className: "space-y-6",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "relative",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("textarea", {
                                    value: rawJD,
                                    onChange: (e)=>setRawJD(e.target.value),
                                    placeholder: "Paste the job description here...  Example: We're looking for a Senior Full Stack Engineer with 5+ years of experience in React, Node.js, and PostgreSQL. You'll be responsible for building scalable web applications...",
                                    className: "w-full h-64 p-4 rounded-xl border outline-none resize-none font-mono text-sm",
                                    style: {
                                        backgroundColor: "rgba(251, 228, 227, 0.05)",
                                        borderColor: "rgba(251, 228, 227, 0.15)",
                                        color: "#FBE4E3"
                                    }
                                }, void 0, false, {
                                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/jd-parser.tsx",
                                    lineNumber: 50,
                                    columnNumber: 25
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "absolute bottom-3 right-3 flex gap-2",
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$badge$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Badge"], {
                                        variant: "outline",
                                        className: "text-xs",
                                        style: {
                                            borderColor: "rgba(251, 228, 227, 0.3)",
                                            color: "rgba(251, 228, 227, 0.6)"
                                        },
                                        children: [
                                            rawJD.length,
                                            " chars"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/jd-parser.tsx",
                                        lineNumber: 65,
                                        columnNumber: 29
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/jd-parser.tsx",
                                    lineNumber: 64,
                                    columnNumber: 25
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/jd-parser.tsx",
                            lineNumber: 49,
                            columnNumber: 21
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Button"], {
                            onClick: handleAnalyze,
                            disabled: !rawJD.trim() || isAnalyzing,
                            className: "w-full h-12 text-white font-semibold",
                            style: {
                                background: "linear-gradient(135deg, #D72638 0%, #98111E 100%)",
                                boxShadow: "0 4px 20px rgba(215, 38, 56, 0.4)"
                            },
                            children: isAnalyzing ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$loader$2d$circle$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Loader2$3e$__["Loader2"], {
                                        className: "mr-2 h-5 w-5 animate-spin"
                                    }, void 0, false, {
                                        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/jd-parser.tsx",
                                        lineNumber: 82,
                                        columnNumber: 33
                                    }, this),
                                    "Analyzing with LYRA..."
                                ]
                            }, void 0, true) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sparkles$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Sparkles$3e$__["Sparkles"], {
                                        className: "mr-2 h-5 w-5"
                                    }, void 0, false, {
                                        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/jd-parser.tsx",
                                        lineNumber: 87,
                                        columnNumber: 33
                                    }, this),
                                    "Initiate Analysis"
                                ]
                            }, void 0, true)
                        }, void 0, false, {
                            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/jd-parser.tsx",
                            lineNumber: 71,
                            columnNumber: 21
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "grid grid-cols-3 gap-4 pt-4",
                            style: {
                                borderTop: "1px solid rgba(251, 228, 227, 0.1)"
                            },
                            children: [
                                {
                                    label: "Skills Extraction",
                                    desc: "Core, Soft, Tools"
                                },
                                {
                                    label: "Priority Mapping",
                                    desc: "1-10 Importance"
                                },
                                {
                                    label: "Assessment Design",
                                    desc: "Targeted Questions"
                                }
                            ].map((feature, i)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "text-center p-3 rounded-lg",
                                    style: {
                                        backgroundColor: "rgba(251, 228, 227, 0.05)"
                                    },
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "text-sm font-medium",
                                            style: {
                                                color: "#FBE4E3"
                                            },
                                            children: feature.label
                                        }, void 0, false, {
                                            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/jd-parser.tsx",
                                            lineNumber: 100,
                                            columnNumber: 33
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "text-xs",
                                            style: {
                                                color: "rgba(251, 228, 227, 0.5)"
                                            },
                                            children: feature.desc
                                        }, void 0, false, {
                                            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/jd-parser.tsx",
                                            lineNumber: 101,
                                            columnNumber: 33
                                        }, this)
                                    ]
                                }, i, true, {
                                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/jd-parser.tsx",
                                    lineNumber: 99,
                                    columnNumber: 29
                                }, this))
                        }, void 0, false, {
                            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/jd-parser.tsx",
                            lineNumber: 93,
                            columnNumber: 21
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/jd-parser.tsx",
                    lineNumber: 48,
                    columnNumber: 17
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/jd-parser.tsx",
            lineNumber: 35,
            columnNumber: 13
        }, this)
    }, void 0, false, {
        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/jd-parser.tsx",
        lineNumber: 34,
        columnNumber: 9
    }, this);
}
}),
"[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "SkillGraph",
    ()=>SkillGraph
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$card$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/src/components/ui/card.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/src/components/ui/button.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$badge$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/src/components/ui/badge.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$recharts$2f$es6$2f$chart$2f$BarChart$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/node_modules/recharts/es6/chart/BarChart.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$recharts$2f$es6$2f$cartesian$2f$Bar$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/node_modules/recharts/es6/cartesian/Bar.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$recharts$2f$es6$2f$cartesian$2f$XAxis$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/node_modules/recharts/es6/cartesian/XAxis.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$recharts$2f$es6$2f$cartesian$2f$YAxis$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/node_modules/recharts/es6/cartesian/YAxis.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$recharts$2f$es6$2f$component$2f$Tooltip$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/node_modules/recharts/es6/component/Tooltip.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$recharts$2f$es6$2f$component$2f$ResponsiveContainer$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/node_modules/recharts/es6/component/ResponsiveContainer.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$recharts$2f$es6$2f$component$2f$Cell$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/node_modules/recharts/es6/component/Cell.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2d$big$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle$3e$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/node_modules/lucide-react/dist/esm/icons/circle-check-big.js [app-ssr] (ecmascript) <export default as CheckCircle>");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$right$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowRight$3e$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/node_modules/lucide-react/dist/esm/icons/arrow-right.js [app-ssr] (ecmascript) <export default as ArrowRight>");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$briefcase$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Briefcase$3e$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/node_modules/lucide-react/dist/esm/icons/briefcase.js [app-ssr] (ecmascript) <export default as Briefcase>");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$star$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Star$3e$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/node_modules/lucide-react/dist/esm/icons/star.js [app-ssr] (ecmascript) <export default as Star>");
"use client";
;
;
;
;
;
;
// Dynamic color palette for skill categories
const CATEGORY_COLOR_PALETTE = [
    "#D72638",
    "#FBE4E3",
    "#98111E",
    "#ff6b7a",
    "#ff9aa3",
    "#7a1018",
    "#b8242f",
    "#e8535d"
];
// Dynamically assign colors to categories found in data
function getCategoryColors(skills) {
    const uniqueCategories = [
        ...new Set(skills.map((s)=>s.category))
    ];
    const colorMap = {};
    uniqueCategories.forEach((category, index)=>{
        colorMap[category] = CATEGORY_COLOR_PALETTE[index % CATEGORY_COLOR_PALETTE.length];
    });
    return colorMap;
}
function SkillGraph({ analysis, onConfirm }) {
    // Sort skills by importance - this is dynamic based on JD analysis
    const sortedSkills = [
        ...analysis.skills
    ].sort((a, b)=>b.importance - a.importance);
    // Show top skills (adaptive based on count)
    const displayCount = Math.min(sortedSkills.length, 8);
    const topSkills = sortedSkills.slice(0, displayCount);
    // Generate dynamic colors based on actual categories in the data
    const categoryColors = getCategoryColors(analysis.skills);
    // Get unique categories actually present in the data
    const presentCategories = [
        ...new Set(topSkills.map((s)=>s.category))
    ];
    const chartData = topSkills.map((skill)=>({
            name: skill.name.length > 12 ? skill.name.slice(0, 12) + "..." : skill.name,
            fullName: skill.name,
            importance: skill.importance,
            category: skill.category,
            rationale: skill.rationale,
            color: categoryColors[skill.category]
        }));
    // Calculate category distribution stats
    const categoryStats = presentCategories.map((cat)=>({
            category: cat,
            count: analysis.skills.filter((s)=>s.category === cat).length,
            avgImportance: (analysis.skills.filter((s)=>s.category === cat).reduce((sum, s)=>sum + s.importance, 0) / analysis.skills.filter((s)=>s.category === cat).length).toFixed(1)
        }));
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "min-h-screen p-8",
        style: {
            background: "linear-gradient(135deg, #3F0D12 0%, #1a0508 50%, #3F0D12 100%)"
        },
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "max-w-5xl mx-auto space-y-8",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "text-center",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$badge$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Badge"], {
                            className: "mb-4",
                            style: {
                                backgroundColor: "rgba(215, 38, 56, 0.2)",
                                color: "#D72638",
                                borderColor: "rgba(215, 38, 56, 0.3)"
                            },
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2d$big$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle$3e$__["CheckCircle"], {
                                    className: "h-3 w-3 mr-1"
                                }, void 0, false, {
                                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                                    lineNumber: 76,
                                    columnNumber: 25
                                }, this),
                                " Analysis Complete"
                            ]
                        }, void 0, true, {
                            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                            lineNumber: 75,
                            columnNumber: 21
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                            className: "text-3xl font-bold mb-2",
                            style: {
                                color: "#FBE4E3"
                            },
                            children: "Phase 2: Skill Map"
                        }, void 0, false, {
                            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                            lineNumber: 78,
                            columnNumber: 21
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            style: {
                                color: "rgba(251, 228, 227, 0.6)"
                            },
                            children: "LYRA has decoded the job requirements. Review the skill priority distribution."
                        }, void 0, false, {
                            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                            lineNumber: 79,
                            columnNumber: 21
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                    lineNumber: 74,
                    columnNumber: 17
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$card$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Card"], {
                    className: "border-0",
                    style: {
                        backgroundColor: "rgba(251, 228, 227, 0.08)",
                        backdropFilter: "blur(20px)"
                    },
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$card$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["CardHeader"], {
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex items-center gap-3",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "h-12 w-12 rounded-xl flex items-center justify-center",
                                        style: {
                                            background: "linear-gradient(135deg, #D72638 0%, #98111E 100%)"
                                        },
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$briefcase$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Briefcase$3e$__["Briefcase"], {
                                            className: "h-6 w-6 text-white"
                                        }, void 0, false, {
                                            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                                            lineNumber: 87,
                                            columnNumber: 33
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                                        lineNumber: 86,
                                        columnNumber: 29
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$card$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["CardTitle"], {
                                                className: "text-xl",
                                                style: {
                                                    color: "#FBE4E3"
                                                },
                                                children: analysis.roleTitle
                                            }, void 0, false, {
                                                fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                                                lineNumber: 90,
                                                columnNumber: 33
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "flex gap-2 mt-1",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$badge$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Badge"], {
                                                        variant: "outline",
                                                        style: {
                                                            color: "#D72638",
                                                            borderColor: "rgba(215, 38, 56, 0.5)"
                                                        },
                                                        children: analysis.experienceLevel
                                                    }, void 0, false, {
                                                        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                                                        lineNumber: 92,
                                                        columnNumber: 37
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$badge$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Badge"], {
                                                        variant: "outline",
                                                        style: {
                                                            color: "#FBE4E3",
                                                            borderColor: "rgba(251, 228, 227, 0.3)"
                                                        },
                                                        children: [
                                                            analysis.skills.length,
                                                            " Skills Identified"
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                                                        lineNumber: 93,
                                                        columnNumber: 37
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                                                lineNumber: 91,
                                                columnNumber: 33
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                                        lineNumber: 89,
                                        columnNumber: 29
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                                lineNumber: 85,
                                columnNumber: 25
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                            lineNumber: 84,
                            columnNumber: 21
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$card$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["CardContent"], {
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                style: {
                                    color: "rgba(251, 228, 227, 0.8)"
                                },
                                className: "leading-relaxed",
                                children: analysis.summary
                            }, void 0, false, {
                                fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                                lineNumber: 99,
                                columnNumber: 25
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                            lineNumber: 98,
                            columnNumber: 21
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                    lineNumber: 83,
                    columnNumber: 17
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "grid grid-cols-2 md:grid-cols-4 gap-3",
                    children: categoryStats.map((stat, i)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$card$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Card"], {
                            className: "border-0",
                            style: {
                                backgroundColor: "rgba(251, 228, 227, 0.05)"
                            },
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$card$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["CardContent"], {
                                className: "p-4 text-center",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "h-3 w-3 rounded-full mx-auto mb-2",
                                        style: {
                                            backgroundColor: categoryColors[stat.category]
                                        }
                                    }, void 0, false, {
                                        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                                        lineNumber: 108,
                                        columnNumber: 33
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "text-lg font-bold",
                                        style: {
                                            color: "#FBE4E3"
                                        },
                                        children: stat.count
                                    }, void 0, false, {
                                        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                                        lineNumber: 109,
                                        columnNumber: 33
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "text-xs",
                                        style: {
                                            color: "rgba(251, 228, 227, 0.6)"
                                        },
                                        children: [
                                            stat.category,
                                            " Skills"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                                        lineNumber: 110,
                                        columnNumber: 33
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "text-[10px] mt-1",
                                        style: {
                                            color: categoryColors[stat.category]
                                        },
                                        children: [
                                            "Avg: ",
                                            stat.avgImportance,
                                            "/10"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                                        lineNumber: 111,
                                        columnNumber: 33
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                                lineNumber: 107,
                                columnNumber: 29
                            }, this)
                        }, i, false, {
                            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                            lineNumber: 106,
                            columnNumber: 25
                        }, this))
                }, void 0, false, {
                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                    lineNumber: 104,
                    columnNumber: 17
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$card$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Card"], {
                    className: "border-0",
                    style: {
                        backgroundColor: "rgba(251, 228, 227, 0.08)",
                        backdropFilter: "blur(20px)"
                    },
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$card$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["CardHeader"], {
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$card$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["CardTitle"], {
                                    className: "text-lg flex items-center gap-2",
                                    style: {
                                        color: "#FBE4E3"
                                    },
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$star$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Star$3e$__["Star"], {
                                            className: "h-5 w-5",
                                            style: {
                                                color: "#D72638"
                                            }
                                        }, void 0, false, {
                                            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                                            lineNumber: 121,
                                            columnNumber: 29
                                        }, this),
                                        "Priority Distribution"
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                                    lineNumber: 120,
                                    columnNumber: 25
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$card$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["CardDescription"], {
                                    style: {
                                        color: "rgba(251, 228, 227, 0.5)"
                                    },
                                    children: [
                                        "Top ",
                                        displayCount,
                                        " skills ranked by importance (1-10 scale) • Extracted from JD"
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                                    lineNumber: 124,
                                    columnNumber: 25
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                            lineNumber: 119,
                            columnNumber: 21
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$card$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["CardContent"], {
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "h-72",
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$recharts$2f$es6$2f$component$2f$ResponsiveContainer$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ResponsiveContainer"], {
                                        width: "100%",
                                        height: "100%",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$recharts$2f$es6$2f$chart$2f$BarChart$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["BarChart"], {
                                            data: chartData,
                                            layout: "vertical",
                                            margin: {
                                                left: 20,
                                                right: 20
                                            },
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$recharts$2f$es6$2f$cartesian$2f$XAxis$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["XAxis"], {
                                                    type: "number",
                                                    domain: [
                                                        0,
                                                        10
                                                    ],
                                                    tick: {
                                                        fill: "rgba(251, 228, 227, 0.6)",
                                                        fontSize: 12
                                                    },
                                                    axisLine: {
                                                        stroke: "rgba(251, 228, 227, 0.2)"
                                                    }
                                                }, void 0, false, {
                                                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                                                    lineNumber: 132,
                                                    columnNumber: 37
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$recharts$2f$es6$2f$cartesian$2f$YAxis$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["YAxis"], {
                                                    type: "category",
                                                    dataKey: "name",
                                                    tick: {
                                                        fill: "#FBE4E3",
                                                        fontSize: 12
                                                    },
                                                    axisLine: {
                                                        stroke: "rgba(251, 228, 227, 0.2)"
                                                    },
                                                    width: 100
                                                }, void 0, false, {
                                                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                                                    lineNumber: 133,
                                                    columnNumber: 37
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$recharts$2f$es6$2f$component$2f$Tooltip$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Tooltip"], {
                                                    contentStyle: {
                                                        backgroundColor: "#3F0D12",
                                                        border: "1px solid rgba(251, 228, 227, 0.2)",
                                                        borderRadius: "8px"
                                                    },
                                                    labelStyle: {
                                                        color: "#FBE4E3"
                                                    },
                                                    formatter: (value, name, props)=>[
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                children: [
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                                                        children: [
                                                                            value,
                                                                            "/10"
                                                                        ]
                                                                    }, void 0, true, {
                                                                        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                                                                        lineNumber: 139,
                                                                        columnNumber: 49
                                                                    }, void 0),
                                                                    " - ",
                                                                    props.payload.category,
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("br", {}, void 0, false, {
                                                                        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                                                                        lineNumber: 140,
                                                                        columnNumber: 49
                                                                    }, void 0),
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                        style: {
                                                                            fontSize: "11px",
                                                                            opacity: 0.7
                                                                        },
                                                                        children: props.payload.rationale
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                                                                        lineNumber: 141,
                                                                        columnNumber: 49
                                                                    }, void 0)
                                                                ]
                                                            }, "value", true, {
                                                                fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                                                                lineNumber: 138,
                                                                columnNumber: 45
                                                            }, void 0),
                                                            props.payload.fullName
                                                        ]
                                                }, void 0, false, {
                                                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                                                    lineNumber: 134,
                                                    columnNumber: 37
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$recharts$2f$es6$2f$cartesian$2f$Bar$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Bar"], {
                                                    dataKey: "importance",
                                                    radius: [
                                                        0,
                                                        4,
                                                        4,
                                                        0
                                                    ],
                                                    children: chartData.map((entry, index)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$recharts$2f$es6$2f$component$2f$Cell$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Cell"], {
                                                            fill: entry.color
                                                        }, index, false, {
                                                            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                                                            lineNumber: 148,
                                                            columnNumber: 45
                                                        }, this))
                                                }, void 0, false, {
                                                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                                                    lineNumber: 146,
                                                    columnNumber: 37
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                                            lineNumber: 131,
                                            columnNumber: 33
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                                        lineNumber: 130,
                                        columnNumber: 29
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                                    lineNumber: 129,
                                    columnNumber: 25
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex justify-center flex-wrap gap-4 mt-4 pt-4",
                                    style: {
                                        borderTop: "1px solid rgba(251, 228, 227, 0.1)"
                                    },
                                    children: presentCategories.map((cat)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "flex items-center gap-2",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "h-3 w-3 rounded-full",
                                                    style: {
                                                        backgroundColor: categoryColors[cat]
                                                    }
                                                }, void 0, false, {
                                                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                                                    lineNumber: 159,
                                                    columnNumber: 37
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "text-xs",
                                                    style: {
                                                        color: "rgba(251, 228, 227, 0.6)"
                                                    },
                                                    children: cat
                                                }, void 0, false, {
                                                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                                                    lineNumber: 160,
                                                    columnNumber: 37
                                                }, this)
                                            ]
                                        }, cat, true, {
                                            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                                            lineNumber: 158,
                                            columnNumber: 33
                                        }, this))
                                }, void 0, false, {
                                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                                    lineNumber: 156,
                                    columnNumber: 25
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                            lineNumber: 128,
                            columnNumber: 21
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                    lineNumber: 118,
                    columnNumber: 17
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "grid grid-cols-2 md:grid-cols-4 gap-3",
                    children: sortedSkills.map((skill, i)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$card$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Card"], {
                            className: "border-0 transition-colors hover:opacity-90",
                            style: {
                                backgroundColor: "rgba(251, 228, 227, 0.05)"
                            },
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$card$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["CardContent"], {
                                className: "p-4",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex items-center justify-between mb-2",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$badge$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Badge"], {
                                                style: {
                                                    backgroundColor: `${categoryColors[skill.category]}20`,
                                                    color: categoryColors[skill.category],
                                                    borderColor: `${categoryColors[skill.category]}50`
                                                },
                                                variant: "outline",
                                                className: "text-[10px]",
                                                children: skill.category
                                            }, void 0, false, {
                                                fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                                                lineNumber: 173,
                                                columnNumber: 37
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "text-lg font-bold",
                                                style: {
                                                    color: "#FBE4E3"
                                                },
                                                children: skill.importance
                                            }, void 0, false, {
                                                fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                                                lineNumber: 176,
                                                columnNumber: 37
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                                        lineNumber: 172,
                                        columnNumber: 33
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "text-sm font-medium truncate",
                                        style: {
                                            color: "#FBE4E3"
                                        },
                                        children: skill.name
                                    }, void 0, false, {
                                        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                                        lineNumber: 178,
                                        columnNumber: 33
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "text-xs mt-1 line-clamp-2",
                                        style: {
                                            color: "rgba(251, 228, 227, 0.5)"
                                        },
                                        children: skill.rationale
                                    }, void 0, false, {
                                        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                                        lineNumber: 179,
                                        columnNumber: 33
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                                lineNumber: 171,
                                columnNumber: 29
                            }, this)
                        }, i, false, {
                            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                            lineNumber: 170,
                            columnNumber: 25
                        }, this))
                }, void 0, false, {
                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                    lineNumber: 168,
                    columnNumber: 17
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "flex justify-center",
                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Button"], {
                        onClick: onConfirm,
                        className: "h-12 px-8 text-white font-semibold",
                        style: {
                            background: "linear-gradient(135deg, #D72638 0%, #98111E 100%)",
                            boxShadow: "0 4px 20px rgba(215, 38, 56, 0.4)"
                        },
                        children: [
                            "Generate Assessment Blueprint",
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$right$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowRight$3e$__["ArrowRight"], {
                                className: "ml-2 h-5 w-5"
                            }, void 0, false, {
                                fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                                lineNumber: 196,
                                columnNumber: 25
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                        lineNumber: 187,
                        columnNumber: 21
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
                    lineNumber: 186,
                    columnNumber: 17
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
            lineNumber: 72,
            columnNumber: 13
        }, this)
    }, void 0, false, {
        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx",
        lineNumber: 71,
        columnNumber: 9
    }, this);
}
}),
"[project]/SNW/LYRA/lyra-ui/src/components/lyra/assessment-view.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "AssessmentView",
    ()=>AssessmentView
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$card$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/src/components/ui/card.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/src/components/ui/button.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$badge$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/src/components/ui/badge.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$clock$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Clock$3e$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/node_modules/lucide-react/dist/esm/icons/clock.js [app-ssr] (ecmascript) <export default as Clock>");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$code$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Code$3e$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/node_modules/lucide-react/dist/esm/icons/code.js [app-ssr] (ecmascript) <export default as Code>");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$message$2d$square$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__MessageSquare$3e$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/node_modules/lucide-react/dist/esm/icons/message-square.js [app-ssr] (ecmascript) <export default as MessageSquare>");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$square$2d$check$2d$big$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckSquare$3e$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/node_modules/lucide-react/dist/esm/icons/square-check-big.js [app-ssr] (ecmascript) <export default as CheckSquare>");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$play$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Play$3e$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/node_modules/lucide-react/dist/esm/icons/play.js [app-ssr] (ecmascript) <export default as Play>");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$loader$2d$circle$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Loader2$3e$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/node_modules/lucide-react/dist/esm/icons/loader-circle.js [app-ssr] (ecmascript) <export default as Loader2>");
"use client";
;
;
;
;
;
;
const TYPE_ICONS = {
    MCQ: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$square$2d$check$2d$big$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckSquare$3e$__["CheckSquare"], {
        className: "h-4 w-4"
    }, void 0, false, {
        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/assessment-view.tsx",
        lineNumber: 17,
        columnNumber: 10
    }, ("TURBOPACK compile-time value", void 0)),
    Subjective: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$message$2d$square$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__MessageSquare$3e$__["MessageSquare"], {
        className: "h-4 w-4"
    }, void 0, false, {
        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/assessment-view.tsx",
        lineNumber: 18,
        columnNumber: 17
    }, ("TURBOPACK compile-time value", void 0)),
    Practical: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$code$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Code$3e$__["Code"], {
        className: "h-4 w-4"
    }, void 0, false, {
        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/assessment-view.tsx",
        lineNumber: 19,
        columnNumber: 16
    }, ("TURBOPACK compile-time value", void 0))
};
const DIFFICULTY_STYLES = {
    Easy: {
        bg: "rgba(16, 185, 129, 0.2)",
        color: "#10b981",
        border: "rgba(16, 185, 129, 0.3)"
    },
    Medium: {
        bg: "rgba(251, 228, 227, 0.2)",
        color: "#FBE4E3",
        border: "rgba(251, 228, 227, 0.3)"
    },
    Hard: {
        bg: "rgba(215, 38, 56, 0.2)",
        color: "#D72638",
        border: "rgba(215, 38, 56, 0.3)"
    }
};
function AssessmentView({ blueprint, onRunSimulation, isSimulating }) {
    const [expandedQ, setExpandedQ] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "min-h-screen p-8",
        style: {
            background: "linear-gradient(135deg, #3F0D12 0%, #1a0508 50%, #3F0D12 100%)"
        },
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "max-w-4xl mx-auto space-y-6",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "text-center mb-8",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$badge$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Badge"], {
                            className: "mb-4",
                            style: {
                                backgroundColor: "rgba(152, 17, 30, 0.2)",
                                color: "#D72638",
                                borderColor: "rgba(152, 17, 30, 0.3)"
                            },
                            children: "Phase 3: Assessment Architecture"
                        }, void 0, false, {
                            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/assessment-view.tsx",
                            lineNumber: 36,
                            columnNumber: 21
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                            className: "text-3xl font-bold mb-2",
                            style: {
                                color: "#FBE4E3"
                            },
                            children: "Assessment Blueprint"
                        }, void 0, false, {
                            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/assessment-view.tsx",
                            lineNumber: 39,
                            columnNumber: 21
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            style: {
                                color: "rgba(251, 228, 227, 0.6)"
                            },
                            children: [
                                blueprint.questions.length,
                                " questions • ",
                                blueprint.totalTime,
                                " minutes total"
                            ]
                        }, void 0, true, {
                            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/assessment-view.tsx",
                            lineNumber: 40,
                            columnNumber: 21
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/assessment-view.tsx",
                    lineNumber: 35,
                    columnNumber: 17
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "space-y-4",
                    children: blueprint.questions.map((q, index)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(QuestionCard, {
                            question: q,
                            index: index,
                            isExpanded: expandedQ === q.id,
                            onToggle: ()=>setExpandedQ(expandedQ === q.id ? null : q.id)
                        }, q.id, false, {
                            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/assessment-view.tsx",
                            lineNumber: 48,
                            columnNumber: 25
                        }, this))
                }, void 0, false, {
                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/assessment-view.tsx",
                    lineNumber: 46,
                    columnNumber: 17
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$card$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Card"], {
                    className: "border-0",
                    style: {
                        background: "linear-gradient(135deg, rgba(215, 38, 56, 0.15) 0%, rgba(152, 17, 30, 0.15) 100%)",
                        backdropFilter: "blur(20px)"
                    },
                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$card$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["CardContent"], {
                        className: "p-6",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "flex items-center justify-between",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                            className: "text-lg font-semibold",
                                            style: {
                                                color: "#FBE4E3"
                                            },
                                            children: "Ready to Test?"
                                        }, void 0, false, {
                                            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/assessment-view.tsx",
                                            lineNumber: 63,
                                            columnNumber: 33
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "text-sm",
                                            style: {
                                                color: "rgba(251, 228, 227, 0.6)"
                                            },
                                            children: "Run a ghost simulation to see LYRA's evaluation capabilities"
                                        }, void 0, false, {
                                            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/assessment-view.tsx",
                                            lineNumber: 64,
                                            columnNumber: 33
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/assessment-view.tsx",
                                    lineNumber: 62,
                                    columnNumber: 29
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Button"], {
                                    onClick: onRunSimulation,
                                    disabled: isSimulating,
                                    className: "h-12 px-6 text-white font-semibold",
                                    style: {
                                        background: "linear-gradient(135deg, #D72638 0%, #98111E 100%)",
                                        boxShadow: "0 4px 20px rgba(215, 38, 56, 0.4)"
                                    },
                                    children: isSimulating ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$loader$2d$circle$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Loader2$3e$__["Loader2"], {
                                                className: "mr-2 h-5 w-5 animate-spin"
                                            }, void 0, false, {
                                                fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/assessment-view.tsx",
                                                lineNumber: 77,
                                                columnNumber: 41
                                            }, this),
                                            "Simulating Candidate..."
                                        ]
                                    }, void 0, true) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$play$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Play$3e$__["Play"], {
                                                className: "mr-2 h-5 w-5"
                                            }, void 0, false, {
                                                fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/assessment-view.tsx",
                                                lineNumber: 82,
                                                columnNumber: 41
                                            }, this),
                                            "Run Simulation"
                                        ]
                                    }, void 0, true)
                                }, void 0, false, {
                                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/assessment-view.tsx",
                                    lineNumber: 66,
                                    columnNumber: 29
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/assessment-view.tsx",
                            lineNumber: 61,
                            columnNumber: 25
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/assessment-view.tsx",
                        lineNumber: 60,
                        columnNumber: 21
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/assessment-view.tsx",
                    lineNumber: 59,
                    columnNumber: 17
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/assessment-view.tsx",
            lineNumber: 33,
            columnNumber: 13
        }, this)
    }, void 0, false, {
        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/assessment-view.tsx",
        lineNumber: 32,
        columnNumber: 9
    }, this);
}
function QuestionCard({ question, index, isExpanded, onToggle }) {
    const diffStyle = DIFFICULTY_STYLES[question.difficulty];
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$card$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Card"], {
        className: "border-0 transition-all cursor-pointer",
        style: {
            backgroundColor: "rgba(251, 228, 227, 0.05)",
            backdropFilter: "blur(20px)"
        },
        onClick: onToggle,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$card$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["CardHeader"], {
                className: "pb-3",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "flex items-start justify-between",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "flex items-center gap-3",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "h-10 w-10 rounded-lg flex items-center justify-center",
                                    style: {
                                        backgroundColor: "rgba(215, 38, 56, 0.2)",
                                        color: "#D72638"
                                    },
                                    children: TYPE_ICONS[question.type]
                                }, void 0, false, {
                                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/assessment-view.tsx",
                                    lineNumber: 107,
                                    columnNumber: 25
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "flex items-center gap-2",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$card$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["CardTitle"], {
                                                    className: "text-base",
                                                    style: {
                                                        color: "#FBE4E3"
                                                    },
                                                    children: [
                                                        "Question ",
                                                        index + 1
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/assessment-view.tsx",
                                                    lineNumber: 112,
                                                    columnNumber: 33
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$badge$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Badge"], {
                                                    variant: "outline",
                                                    className: "text-xs",
                                                    style: {
                                                        color: "#D72638",
                                                        borderColor: "rgba(215, 38, 56, 0.5)"
                                                    },
                                                    children: question.type
                                                }, void 0, false, {
                                                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/assessment-view.tsx",
                                                    lineNumber: 113,
                                                    columnNumber: 33
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/assessment-view.tsx",
                                            lineNumber: 111,
                                            columnNumber: 29
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "flex items-center gap-2 mt-1",
                                            children: question.relatedSkills.slice(0, 2).map((skill, i)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$badge$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Badge"], {
                                                    variant: "outline",
                                                    className: "text-[10px]",
                                                    style: {
                                                        color: "rgba(251, 228, 227, 0.6)",
                                                        borderColor: "rgba(251, 228, 227, 0.2)"
                                                    },
                                                    children: skill
                                                }, i, false, {
                                                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/assessment-view.tsx",
                                                    lineNumber: 119,
                                                    columnNumber: 37
                                                }, this))
                                        }, void 0, false, {
                                            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/assessment-view.tsx",
                                            lineNumber: 117,
                                            columnNumber: 29
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/assessment-view.tsx",
                                    lineNumber: 110,
                                    columnNumber: 25
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/assessment-view.tsx",
                            lineNumber: 106,
                            columnNumber: 21
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "flex items-center gap-2",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$badge$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Badge"], {
                                    variant: "outline",
                                    style: {
                                        backgroundColor: diffStyle.bg,
                                        color: diffStyle.color,
                                        borderColor: diffStyle.border
                                    },
                                    children: question.difficulty
                                }, void 0, false, {
                                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/assessment-view.tsx",
                                    lineNumber: 127,
                                    columnNumber: 25
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex items-center gap-1 text-xs",
                                    style: {
                                        color: "rgba(251, 228, 227, 0.6)"
                                    },
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$clock$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Clock$3e$__["Clock"], {
                                            className: "h-3 w-3"
                                        }, void 0, false, {
                                            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/assessment-view.tsx",
                                            lineNumber: 131,
                                            columnNumber: 29
                                        }, this),
                                        question.estimatedMinutes,
                                        "m"
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/assessment-view.tsx",
                                    lineNumber: 130,
                                    columnNumber: 25
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/assessment-view.tsx",
                            lineNumber: 126,
                            columnNumber: 21
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/assessment-view.tsx",
                    lineNumber: 105,
                    columnNumber: 17
                }, this)
            }, void 0, false, {
                fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/assessment-view.tsx",
                lineNumber: 104,
                columnNumber: 13
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$card$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["CardContent"], {
                className: "pt-0",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: `text-sm ${isExpanded ? "" : "line-clamp-2"}`,
                        style: {
                            color: "rgba(251, 228, 227, 0.8)"
                        },
                        children: question.question
                    }, void 0, false, {
                        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/assessment-view.tsx",
                        lineNumber: 139,
                        columnNumber: 17
                    }, this),
                    isExpanded && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "mt-4 space-y-4",
                        children: [
                            question.options && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "grid grid-cols-2 gap-2",
                                children: question.options.map((opt, i)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "p-3 rounded-lg text-sm",
                                        style: {
                                            backgroundColor: "rgba(251, 228, 227, 0.05)",
                                            border: "1px solid rgba(251, 228, 227, 0.1)",
                                            color: "rgba(251, 228, 227, 0.8)"
                                        },
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "font-mono mr-2",
                                                style: {
                                                    color: "#D72638"
                                                },
                                                children: [
                                                    String.fromCharCode(65 + i),
                                                    "."
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/assessment-view.tsx",
                                                lineNumber: 149,
                                                columnNumber: 41
                                            }, this),
                                            opt
                                        ]
                                    }, i, true, {
                                        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/assessment-view.tsx",
                                        lineNumber: 148,
                                        columnNumber: 37
                                    }, this))
                            }, void 0, false, {
                                fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/assessment-view.tsx",
                                lineNumber: 146,
                                columnNumber: 29
                            }, this),
                            question.starterCode && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "rounded-lg p-4 overflow-x-auto",
                                style: {
                                    backgroundColor: "#1a0508"
                                },
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("pre", {
                                    className: "text-sm font-mono",
                                    style: {
                                        color: "#D72638"
                                    },
                                    children: question.starterCode
                                }, void 0, false, {
                                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/assessment-view.tsx",
                                    lineNumber: 158,
                                    columnNumber: 33
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/assessment-view.tsx",
                                lineNumber: 157,
                                columnNumber: 29
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "p-3 rounded-lg",
                                style: {
                                    backgroundColor: "rgba(215, 38, 56, 0.1)",
                                    border: "1px solid rgba(215, 38, 56, 0.2)"
                                },
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    className: "text-xs",
                                    style: {
                                        color: "rgba(251, 228, 227, 0.8)"
                                    },
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "font-semibold",
                                            children: "Rubric:"
                                        }, void 0, false, {
                                            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/assessment-view.tsx",
                                            lineNumber: 166,
                                            columnNumber: 33
                                        }, this),
                                        " ",
                                        question.rubric
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/assessment-view.tsx",
                                    lineNumber: 165,
                                    columnNumber: 29
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/assessment-view.tsx",
                                lineNumber: 164,
                                columnNumber: 25
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/assessment-view.tsx",
                        lineNumber: 144,
                        columnNumber: 21
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/assessment-view.tsx",
                lineNumber: 138,
                columnNumber: 13
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/assessment-view.tsx",
        lineNumber: 99,
        columnNumber: 9
    }, this);
}
}),
"[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "ResultsDashboard",
    ()=>ResultsDashboard
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$card$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/src/components/ui/card.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$badge$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/src/components/ui/badge.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$recharts$2f$es6$2f$chart$2f$RadarChart$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/node_modules/recharts/es6/chart/RadarChart.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$recharts$2f$es6$2f$polar$2f$Radar$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/node_modules/recharts/es6/polar/Radar.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$recharts$2f$es6$2f$polar$2f$PolarGrid$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/node_modules/recharts/es6/polar/PolarGrid.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$recharts$2f$es6$2f$polar$2f$PolarAngleAxis$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/node_modules/recharts/es6/polar/PolarAngleAxis.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$recharts$2f$es6$2f$polar$2f$PolarRadiusAxis$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/node_modules/recharts/es6/polar/PolarRadiusAxis.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$recharts$2f$es6$2f$chart$2f$PieChart$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/node_modules/recharts/es6/chart/PieChart.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$recharts$2f$es6$2f$polar$2f$Pie$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/node_modules/recharts/es6/polar/Pie.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$recharts$2f$es6$2f$component$2f$Cell$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/node_modules/recharts/es6/component/Cell.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$recharts$2f$es6$2f$component$2f$ResponsiveContainer$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/node_modules/recharts/es6/component/ResponsiveContainer.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$shield$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Shield$3e$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/node_modules/lucide-react/dist/esm/icons/shield.js [app-ssr] (ecmascript) <export default as Shield>");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trending$2d$up$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__TrendingUp$3e$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/node_modules/lucide-react/dist/esm/icons/trending-up.js [app-ssr] (ecmascript) <export default as TrendingUp>");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$triangle$2d$alert$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__AlertTriangle$3e$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/node_modules/lucide-react/dist/esm/icons/triangle-alert.js [app-ssr] (ecmascript) <export default as AlertTriangle>");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2d$big$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle$3e$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/node_modules/lucide-react/dist/esm/icons/circle-check-big.js [app-ssr] (ecmascript) <export default as CheckCircle>");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$award$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Award$3e$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/node_modules/lucide-react/dist/esm/icons/award.js [app-ssr] (ecmascript) <export default as Award>");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$clock$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Clock$3e$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/node_modules/lucide-react/dist/esm/icons/clock.js [app-ssr] (ecmascript) <export default as Clock>");
"use client";
;
;
;
;
;
const RECOMMENDATION_STYLES = {
    "Strong Hire": {
        bg: "#10b981",
        text: "#10b981",
        icon: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$award$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Award$3e$__["Award"], {
            className: "h-6 w-6"
        }, void 0, false, {
            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
            lineNumber: 19,
            columnNumber: 60
        }, ("TURBOPACK compile-time value", void 0))
    },
    "Hire": {
        bg: "#D72638",
        text: "#D72638",
        icon: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2d$big$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle$3e$__["CheckCircle"], {
            className: "h-6 w-6"
        }, void 0, false, {
            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
            lineNumber: 20,
            columnNumber: 53
        }, ("TURBOPACK compile-time value", void 0))
    },
    "Review": {
        bg: "#FBE4E3",
        text: "#FBE4E3",
        icon: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$clock$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Clock$3e$__["Clock"], {
            className: "h-6 w-6"
        }, void 0, false, {
            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
            lineNumber: 21,
            columnNumber: 55
        }, ("TURBOPACK compile-time value", void 0))
    },
    "Reject": {
        bg: "#98111E",
        text: "#98111E",
        icon: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$triangle$2d$alert$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__AlertTriangle$3e$__["AlertTriangle"], {
            className: "h-6 w-6"
        }, void 0, false, {
            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
            lineNumber: 22,
            columnNumber: 55
        }, ("TURBOPACK compile-time value", void 0))
    }
};
const RISK_COLORS = {
    Low: "#10b981",
    Medium: "#FBE4E3",
    High: "#D72638"
};
function ResultsDashboard({ evaluation, analysis }) {
    const recStyle = RECOMMENDATION_STYLES[evaluation.recommendation] || RECOMMENDATION_STYLES["Review"];
    const radarData = evaluation.skillScores.map((s)=>({
            skill: s.skill.length > 10 ? s.skill.slice(0, 10) + "..." : s.skill,
            fullName: s.skill,
            score: s.score,
            fullMark: 100
        }));
    const integrityData = [
        {
            name: "Trust",
            value: evaluation.integrityScore
        },
        {
            name: "Risk",
            value: 100 - evaluation.integrityScore
        }
    ];
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "min-h-screen p-8",
        style: {
            background: "linear-gradient(135deg, #3F0D12 0%, #1a0508 50%, #3F0D12 100%)"
        },
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "max-w-6xl mx-auto space-y-8",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "text-center",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$badge$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Badge"], {
                            className: "mb-4",
                            style: {
                                backgroundColor: "rgba(215, 38, 56, 0.2)",
                                color: "#D72638",
                                borderColor: "rgba(215, 38, 56, 0.3)"
                            },
                            children: "Phase 5-6: Evaluation Complete"
                        }, void 0, false, {
                            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                            lineNumber: 51,
                            columnNumber: 21
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                            className: "text-3xl font-bold mb-2",
                            style: {
                                color: "#FBE4E3"
                            },
                            children: "LYRA Evaluation Report"
                        }, void 0, false, {
                            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                            lineNumber: 54,
                            columnNumber: 21
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            style: {
                                color: "rgba(251, 228, 227, 0.6)"
                            },
                            children: [
                                analysis.roleTitle,
                                " Assessment Results"
                            ]
                        }, void 0, true, {
                            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                            lineNumber: 55,
                            columnNumber: 21
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                    lineNumber: 50,
                    columnNumber: 17
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "grid grid-cols-3 gap-6",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$card$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Card"], {
                            className: "border-0 col-span-1",
                            style: {
                                backgroundColor: "rgba(251, 228, 227, 0.08)",
                                backdropFilter: "blur(20px)"
                            },
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$card$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["CardContent"], {
                                className: "p-6 text-center",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "mx-auto mb-4 h-16 w-16 rounded-2xl flex items-center justify-center",
                                        style: {
                                            backgroundColor: `${recStyle.bg}20`,
                                            color: recStyle.text
                                        },
                                        children: recStyle.icon
                                    }, void 0, false, {
                                        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                        lineNumber: 63,
                                        columnNumber: 29
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "text-5xl font-bold mb-2",
                                        style: {
                                            color: "#FBE4E3"
                                        },
                                        children: evaluation.overallScore
                                    }, void 0, false, {
                                        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                        lineNumber: 66,
                                        columnNumber: 29
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "text-sm mb-3",
                                        style: {
                                            color: "rgba(251, 228, 227, 0.6)"
                                        },
                                        children: "Overall Score"
                                    }, void 0, false, {
                                        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                        lineNumber: 69,
                                        columnNumber: 29
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$badge$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Badge"], {
                                        className: "text-sm px-4 py-1",
                                        style: {
                                            backgroundColor: `${recStyle.bg}30`,
                                            color: recStyle.text
                                        },
                                        children: evaluation.recommendation.toUpperCase()
                                    }, void 0, false, {
                                        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                        lineNumber: 70,
                                        columnNumber: 29
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                lineNumber: 62,
                                columnNumber: 25
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                            lineNumber: 61,
                            columnNumber: 21
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$card$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Card"], {
                            className: "border-0 col-span-1",
                            style: {
                                backgroundColor: "rgba(251, 228, 227, 0.08)",
                                backdropFilter: "blur(20px)"
                            },
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$card$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["CardHeader"], {
                                    className: "pb-2",
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$card$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["CardTitle"], {
                                        className: "text-sm flex items-center gap-2",
                                        style: {
                                            color: "rgba(251, 228, 227, 0.6)"
                                        },
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$shield$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Shield$3e$__["Shield"], {
                                                className: "h-4 w-4"
                                            }, void 0, false, {
                                                fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                                lineNumber: 80,
                                                columnNumber: 33
                                            }, this),
                                            " Integrity Shield"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                        lineNumber: 79,
                                        columnNumber: 29
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                    lineNumber: 78,
                                    columnNumber: 25
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$card$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["CardContent"], {
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "h-40",
                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$recharts$2f$es6$2f$component$2f$ResponsiveContainer$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ResponsiveContainer"], {
                                                width: "100%",
                                                height: "100%",
                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$recharts$2f$es6$2f$chart$2f$PieChart$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["PieChart"], {
                                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$recharts$2f$es6$2f$polar$2f$Pie$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Pie"], {
                                                        data: integrityData,
                                                        cx: "50%",
                                                        cy: "50%",
                                                        innerRadius: 40,
                                                        outerRadius: 60,
                                                        dataKey: "value",
                                                        startAngle: 90,
                                                        endAngle: -270,
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$recharts$2f$es6$2f$component$2f$Cell$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Cell"], {
                                                                fill: RISK_COLORS[evaluation.riskLevel]
                                                            }, void 0, false, {
                                                                fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                                                lineNumber: 97,
                                                                columnNumber: 45
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$recharts$2f$es6$2f$component$2f$Cell$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Cell"], {
                                                                fill: "#3F0D12"
                                                            }, void 0, false, {
                                                                fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                                                lineNumber: 98,
                                                                columnNumber: 45
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                                        lineNumber: 87,
                                                        columnNumber: 41
                                                    }, this)
                                                }, void 0, false, {
                                                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                                    lineNumber: 86,
                                                    columnNumber: 37
                                                }, this)
                                            }, void 0, false, {
                                                fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                                lineNumber: 85,
                                                columnNumber: 33
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                            lineNumber: 84,
                                            columnNumber: 29
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "text-center -mt-4",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "text-2xl font-bold",
                                                    style: {
                                                        color: "#FBE4E3"
                                                    },
                                                    children: [
                                                        evaluation.integrityScore,
                                                        "%"
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                                    lineNumber: 104,
                                                    columnNumber: 33
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$badge$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Badge"], {
                                                    variant: "outline",
                                                    style: {
                                                        color: RISK_COLORS[evaluation.riskLevel],
                                                        borderColor: RISK_COLORS[evaluation.riskLevel]
                                                    },
                                                    children: [
                                                        evaluation.riskLevel,
                                                        " Risk"
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                                    lineNumber: 105,
                                                    columnNumber: 33
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                            lineNumber: 103,
                                            columnNumber: 29
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                    lineNumber: 83,
                                    columnNumber: 25
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                            lineNumber: 77,
                            columnNumber: 21
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$card$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Card"], {
                            className: "border-0 col-span-1",
                            style: {
                                backgroundColor: "rgba(251, 228, 227, 0.08)",
                                backdropFilter: "blur(20px)"
                            },
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$card$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["CardHeader"], {
                                    className: "pb-2",
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$card$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["CardTitle"], {
                                        className: "text-sm flex items-center gap-2",
                                        style: {
                                            color: "rgba(251, 228, 227, 0.6)"
                                        },
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trending$2d$up$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__TrendingUp$3e$__["TrendingUp"], {
                                                className: "h-4 w-4"
                                            }, void 0, false, {
                                                fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                                lineNumber: 116,
                                                columnNumber: 33
                                            }, this),
                                            " Skill Radar"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                        lineNumber: 115,
                                        columnNumber: 29
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                    lineNumber: 114,
                                    columnNumber: 25
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$card$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["CardContent"], {
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "h-48",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$recharts$2f$es6$2f$component$2f$ResponsiveContainer$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ResponsiveContainer"], {
                                            width: "100%",
                                            height: "100%",
                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$recharts$2f$es6$2f$chart$2f$RadarChart$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["RadarChart"], {
                                                data: radarData,
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$recharts$2f$es6$2f$polar$2f$PolarGrid$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["PolarGrid"], {
                                                        stroke: "rgba(251, 228, 227, 0.2)"
                                                    }, void 0, false, {
                                                        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                                        lineNumber: 123,
                                                        columnNumber: 41
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$recharts$2f$es6$2f$polar$2f$PolarAngleAxis$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["PolarAngleAxis"], {
                                                        dataKey: "skill",
                                                        tick: {
                                                            fill: "rgba(251, 228, 227, 0.6)",
                                                            fontSize: 10
                                                        }
                                                    }, void 0, false, {
                                                        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                                        lineNumber: 124,
                                                        columnNumber: 41
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$recharts$2f$es6$2f$polar$2f$PolarRadiusAxis$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["PolarRadiusAxis"], {
                                                        angle: 30,
                                                        domain: [
                                                            0,
                                                            100
                                                        ],
                                                        tick: {
                                                            fill: "rgba(251, 228, 227, 0.4)",
                                                            fontSize: 10
                                                        }
                                                    }, void 0, false, {
                                                        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                                        lineNumber: 125,
                                                        columnNumber: 41
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$recharts$2f$es6$2f$polar$2f$Radar$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Radar"], {
                                                        name: "Score",
                                                        dataKey: "score",
                                                        stroke: "#D72638",
                                                        fill: "#D72638",
                                                        fillOpacity: 0.3
                                                    }, void 0, false, {
                                                        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                                        lineNumber: 126,
                                                        columnNumber: 41
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                                lineNumber: 122,
                                                columnNumber: 37
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                            lineNumber: 121,
                                            columnNumber: 33
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                        lineNumber: 120,
                                        columnNumber: 29
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                    lineNumber: 119,
                                    columnNumber: 25
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                            lineNumber: 113,
                            columnNumber: 21
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                    lineNumber: 59,
                    columnNumber: 17
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$card$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Card"], {
                    className: "border-0",
                    style: {
                        backgroundColor: "rgba(251, 228, 227, 0.08)",
                        backdropFilter: "blur(20px)"
                    },
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$card$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["CardHeader"], {
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$card$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["CardTitle"], {
                                    className: "text-lg",
                                    style: {
                                        color: "#FBE4E3"
                                    },
                                    children: "Skill Breakdown"
                                }, void 0, false, {
                                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                    lineNumber: 143,
                                    columnNumber: 25
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$card$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["CardDescription"], {
                                    style: {
                                        color: "rgba(251, 228, 227, 0.5)"
                                    },
                                    children: "Individual skill performance with AI feedback"
                                }, void 0, false, {
                                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                    lineNumber: 144,
                                    columnNumber: 25
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                            lineNumber: 142,
                            columnNumber: 21
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$card$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["CardContent"], {
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "grid grid-cols-2 gap-4",
                                children: evaluation.skillScores.map((skill, i)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "p-4 rounded-lg",
                                        style: {
                                            backgroundColor: "rgba(251, 228, 227, 0.05)",
                                            border: "1px solid rgba(251, 228, 227, 0.1)"
                                        },
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "flex items-center justify-between mb-2",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "font-medium",
                                                        style: {
                                                            color: "#FBE4E3"
                                                        },
                                                        children: skill.skill
                                                    }, void 0, false, {
                                                        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                                        lineNumber: 151,
                                                        columnNumber: 41
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "text-lg font-bold",
                                                        style: {
                                                            color: skill.score >= 70 ? "#10b981" : skill.score >= 50 ? "#FBE4E3" : "#D72638"
                                                        },
                                                        children: [
                                                            skill.score,
                                                            "%"
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                                        lineNumber: 152,
                                                        columnNumber: 41
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                                lineNumber: 150,
                                                columnNumber: 37
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "h-2 rounded-full overflow-hidden",
                                                style: {
                                                    backgroundColor: "rgba(251, 228, 227, 0.1)"
                                                },
                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "h-full rounded-full transition-all",
                                                    style: {
                                                        width: `${skill.score}%`,
                                                        backgroundColor: skill.score >= 70 ? "#10b981" : skill.score >= 50 ? "#FBE4E3" : "#D72638"
                                                    }
                                                }, void 0, false, {
                                                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                                    lineNumber: 157,
                                                    columnNumber: 41
                                                }, this)
                                            }, void 0, false, {
                                                fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                                lineNumber: 156,
                                                columnNumber: 37
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                className: "text-xs mt-2",
                                                style: {
                                                    color: "rgba(251, 228, 227, 0.5)"
                                                },
                                                children: skill.feedback
                                            }, void 0, false, {
                                                fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                                lineNumber: 165,
                                                columnNumber: 37
                                            }, this)
                                        ]
                                    }, i, true, {
                                        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                        lineNumber: 149,
                                        columnNumber: 33
                                    }, this))
                            }, void 0, false, {
                                fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                lineNumber: 147,
                                columnNumber: 25
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                            lineNumber: 146,
                            columnNumber: 21
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                    lineNumber: 141,
                    columnNumber: 17
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$card$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Card"], {
                    className: "border-0",
                    style: {
                        backgroundColor: "rgba(251, 228, 227, 0.08)",
                        backdropFilter: "blur(20px)"
                    },
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$card$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["CardHeader"], {
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$card$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["CardTitle"], {
                                    className: "text-lg",
                                    style: {
                                        color: "#FBE4E3"
                                    },
                                    children: "Integrity Signals"
                                }, void 0, false, {
                                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                    lineNumber: 175,
                                    columnNumber: 25
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$card$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["CardDescription"], {
                                    style: {
                                        color: "rgba(251, 228, 227, 0.5)"
                                    },
                                    children: "Automated fraud detection analysis"
                                }, void 0, false, {
                                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                    lineNumber: 176,
                                    columnNumber: 25
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                            lineNumber: 174,
                            columnNumber: 21
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$card$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["CardContent"], {
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "space-y-3",
                                children: evaluation.integritySignals.map((signal, i)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex items-center justify-between p-3 rounded-lg",
                                        style: {
                                            backgroundColor: "rgba(251, 228, 227, 0.05)",
                                            border: "1px solid rgba(251, 228, 227, 0.1)"
                                        },
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "flex items-center gap-3",
                                                children: [
                                                    signal.riskLevel === "Low" ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2d$big$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle$3e$__["CheckCircle"], {
                                                        className: "h-5 w-5",
                                                        style: {
                                                            color: "#10b981"
                                                        }
                                                    }, void 0, false, {
                                                        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                                        lineNumber: 184,
                                                        columnNumber: 45
                                                    }, this) : signal.riskLevel === "Medium" ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$triangle$2d$alert$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__AlertTriangle$3e$__["AlertTriangle"], {
                                                        className: "h-5 w-5",
                                                        style: {
                                                            color: "#FBE4E3"
                                                        }
                                                    }, void 0, false, {
                                                        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                                        lineNumber: 186,
                                                        columnNumber: 45
                                                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$triangle$2d$alert$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__AlertTriangle$3e$__["AlertTriangle"], {
                                                        className: "h-5 w-5",
                                                        style: {
                                                            color: "#D72638"
                                                        }
                                                    }, void 0, false, {
                                                        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                                        lineNumber: 188,
                                                        columnNumber: 45
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                                className: "text-sm font-medium",
                                                                style: {
                                                                    color: "#FBE4E3"
                                                                },
                                                                children: signal.type
                                                            }, void 0, false, {
                                                                fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                                                lineNumber: 191,
                                                                columnNumber: 45
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                                className: "text-xs",
                                                                style: {
                                                                    color: "rgba(251, 228, 227, 0.5)"
                                                                },
                                                                children: signal.description
                                                            }, void 0, false, {
                                                                fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                                                lineNumber: 192,
                                                                columnNumber: 45
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                                        lineNumber: 190,
                                                        columnNumber: 41
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                                lineNumber: 182,
                                                columnNumber: 37
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$badge$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Badge"], {
                                                style: {
                                                    color: RISK_COLORS[signal.riskLevel],
                                                    backgroundColor: `${RISK_COLORS[signal.riskLevel]}20`,
                                                    borderColor: RISK_COLORS[signal.riskLevel]
                                                },
                                                children: signal.riskLevel
                                            }, void 0, false, {
                                                fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                                lineNumber: 195,
                                                columnNumber: 37
                                            }, this)
                                        ]
                                    }, i, true, {
                                        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                        lineNumber: 181,
                                        columnNumber: 33
                                    }, this))
                            }, void 0, false, {
                                fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                lineNumber: 179,
                                columnNumber: 25
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                            lineNumber: 178,
                            columnNumber: 21
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                    lineNumber: 173,
                    columnNumber: 17
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$card$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Card"], {
                    className: "border-0",
                    style: {
                        background: "linear-gradient(135deg, rgba(215, 38, 56, 0.15) 0%, rgba(152, 17, 30, 0.15) 100%)",
                        backdropFilter: "blur(20px)"
                    },
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$card$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["CardHeader"], {
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$card$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["CardTitle"], {
                                className: "text-lg",
                                style: {
                                    color: "#FBE4E3"
                                },
                                children: "LYRA Evaluation"
                            }, void 0, false, {
                                fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                lineNumber: 207,
                                columnNumber: 25
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                            lineNumber: 206,
                            columnNumber: 21
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$ui$2f$card$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["CardContent"], {
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "leading-relaxed",
                                style: {
                                    color: "rgba(251, 228, 227, 0.8)"
                                },
                                children: evaluation.feedback
                            }, void 0, false, {
                                fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                                lineNumber: 210,
                                columnNumber: 25
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                            lineNumber: 209,
                            columnNumber: 21
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
                    lineNumber: 205,
                    columnNumber: 17
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
            lineNumber: 48,
            columnNumber: 13
        }, this)
    }, void 0, false, {
        fileName: "[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx",
        lineNumber: 47,
        columnNumber: 9
    }, this);
}
}),
"[project]/SNW/LYRA/lyra-ui/src/app/portal/page.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>CandidatePortalPage
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$lib$2f$gemini$2d$service$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/src/lib/gemini-service.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$lyra$2f$jd$2d$parser$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/src/components/lyra/jd-parser.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$lyra$2f$skill$2d$graph$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/src/components/lyra/skill-graph.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$lyra$2f$assessment$2d$view$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/src/components/lyra/assessment-view.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$lyra$2f$results$2d$dashboard$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/src/components/lyra/results-dashboard.tsx [app-ssr] (ecmascript)");
"use client";
;
;
;
;
;
;
;
function CandidatePortalPage() {
    const [phase, setPhase] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("jd-input");
    const [jobAnalysis, setJobAnalysis] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [blueprint, setBlueprint] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [responses, setResponses] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])([]);
    const [evaluation, setEvaluation] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [isLoading, setIsLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    // Phase 1 Complete -> Move to Phase 2
    const handleJDAnalyzed = (analysis)=>{
        setJobAnalysis(analysis);
        setPhase("skill-map");
    };
    // Phase 2 Complete -> Generate Blueprint
    const handleSkillMapConfirmed = async ()=>{
        if (!jobAnalysis) return;
        setIsLoading(true);
        try {
            const assessmentBlueprint = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$lib$2f$gemini$2d$service$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["generateAssessment"])(jobAnalysis);
            setBlueprint(assessmentBlueprint);
            setPhase("blueprint");
        } catch (error) {
            console.error("Blueprint generation failed:", error);
        } finally{
            setIsLoading(false);
        }
    };
    // Phase 4 -> Run Simulation
    const handleRunSimulation = async ()=>{
        if (!jobAnalysis || !blueprint) return;
        setIsLoading(true);
        try {
            // Generate dummy candidate responses
            const candidateResponses = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$lib$2f$gemini$2d$service$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["generateDummyResponses"])(blueprint.questions, jobAnalysis.experienceLevel);
            setResponses(candidateResponses);
            // Evaluate the candidate
            const evalResult = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$lib$2f$gemini$2d$service$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["evaluateCandidate"])(jobAnalysis, blueprint.questions, candidateResponses);
            setEvaluation(evalResult);
            setPhase("results");
        } catch (error) {
            console.error("Simulation failed:", error);
        } finally{
            setIsLoading(false);
        }
    };
    // Render based on current phase
    switch(phase){
        case "jd-input":
            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$lyra$2f$jd$2d$parser$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["JDParser"], {
                onComplete: handleJDAnalyzed
            }, void 0, false, {
                fileName: "[project]/SNW/LYRA/lyra-ui/src/app/portal/page.tsx",
                lineNumber: 72,
                columnNumber: 20
            }, this);
        case "skill-map":
            return jobAnalysis ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$lyra$2f$skill$2d$graph$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["SkillGraph"], {
                analysis: jobAnalysis,
                onConfirm: handleSkillMapConfirmed
            }, void 0, false, {
                fileName: "[project]/SNW/LYRA/lyra-ui/src/app/portal/page.tsx",
                lineNumber: 76,
                columnNumber: 17
            }, this) : null;
        case "blueprint":
            return blueprint ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$lyra$2f$assessment$2d$view$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["AssessmentView"], {
                blueprint: blueprint,
                onRunSimulation: handleRunSimulation,
                isSimulating: isLoading
            }, void 0, false, {
                fileName: "[project]/SNW/LYRA/lyra-ui/src/app/portal/page.tsx",
                lineNumber: 81,
                columnNumber: 17
            }, this) : null;
        case "results":
            return evaluation && jobAnalysis ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$lyra$2f$results$2d$dashboard$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ResultsDashboard"], {
                evaluation: evaluation,
                analysis: jobAnalysis
            }, void 0, false, {
                fileName: "[project]/SNW/LYRA/lyra-ui/src/app/portal/page.tsx",
                lineNumber: 90,
                columnNumber: 17
            }, this) : null;
        default:
            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$components$2f$lyra$2f$jd$2d$parser$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["JDParser"], {
                onComplete: handleJDAnalyzed
            }, void 0, false, {
                fileName: "[project]/SNW/LYRA/lyra-ui/src/app/portal/page.tsx",
                lineNumber: 94,
                columnNumber: 20
            }, this);
    }
}
}),
];

//# sourceMappingURL=SNW_LYRA_lyra-ui_src_b01a9b41._.js.map