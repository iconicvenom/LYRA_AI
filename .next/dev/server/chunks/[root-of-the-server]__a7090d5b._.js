module.exports = [
"[externals]/next/dist/compiled/next-server/app-route-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-route-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/@opentelemetry/api [external] (next/dist/compiled/@opentelemetry/api, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/@opentelemetry/api", () => require("next/dist/compiled/@opentelemetry/api"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}),
"[project]/SNW/LYRA/lyra-ui/src/lib/mock-data.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

// Mock assessments and test data
__turbopack_context__.s([
    "ASSESSMENTS",
    ()=>ASSESSMENTS,
    "FULLSTACK_QUESTIONS",
    ()=>FULLSTACK_QUESTIONS,
    "MOCK_RESULTS",
    ()=>MOCK_RESULTS
]);
const ASSESSMENTS = [
    {
        id: "assess_fs_001",
        title: "Senior Full Stack Engineer Assessment",
        company: "TechCorp Inc.",
        duration: 60,
        totalQuestions: 5,
        status: "pending",
        assignedTo: [
            "cand_alice",
            "cand_bob",
            "cand_carol",
            "cand_david"
        ],
        deadline: "2026-02-15"
    },
    {
        id: "assess_react_001",
        title: "React Developer Challenge",
        company: "StartupXYZ",
        duration: 45,
        totalQuestions: 4,
        status: "pending",
        assignedTo: [
            "cand_alice",
            "cand_carol"
        ],
        deadline: "2026-02-12"
    },
    {
        id: "assess_backend_001",
        title: "Backend Engineering Test",
        company: "FinTech Ltd.",
        duration: 90,
        totalQuestions: 6,
        status: "pending",
        assignedTo: [
            "cand_bob",
            "cand_david"
        ],
        deadline: "2026-02-20"
    }
];
const FULLSTACK_QUESTIONS = [
    {
        id: "q1",
        type: "MCQ",
        question: "Which React hook is used for managing side effects?",
        options: [
            "useState",
            "useEffect",
            "useMemo",
            "useCallback"
        ],
        correctAnswer: 1,
        points: 10
    },
    {
        id: "q2",
        type: "MCQ",
        question: "What is the time complexity of binary search?",
        options: [
            "O(n)",
            "O(log n)",
            "O(n²)",
            "O(1)"
        ],
        correctAnswer: 1,
        points: 10
    },
    {
        id: "q3",
        type: "Coding",
        question: "Write a function that returns the sum of two numbers.",
        starterCode: `function sum(a, b) {
  // Your code here
  
}`,
        testCases: [
            {
                input: "2, 3",
                output: "5"
            },
            {
                input: "10, 20",
                output: "30"
            },
            {
                input: "-5, 5",
                output: "0"
            }
        ],
        correctAnswer: "return a + b",
        points: 20
    },
    {
        id: "q4",
        type: "MCQ",
        question: "Which HTTP method is used to update a resource?",
        options: [
            "GET",
            "POST",
            "PUT",
            "DELETE"
        ],
        correctAnswer: 2,
        points: 10
    },
    {
        id: "q5",
        type: "Subjective",
        question: "Explain the difference between SQL and NoSQL databases in 2-3 sentences.",
        points: 15
    }
];
const MOCK_RESULTS = [
    {
        id: "result_001",
        assessmentId: "assess_fs_001",
        candidateId: "cand_alice",
        candidateName: "Alice Chen",
        score: 88,
        totalPoints: 65,
        earnedPoints: 57,
        timeSpent: 3420,
        submittedAt: "2026-02-05T14:30:00Z",
        answers: {
            q1: {
                answer: "1",
                correct: true,
                points: 10
            },
            q2: {
                answer: "1",
                correct: true,
                points: 10
            },
            q3: {
                answer: "return a + b;",
                correct: true,
                points: 20
            },
            q4: {
                answer: "2",
                correct: true,
                points: 10
            },
            q5: {
                answer: "Sample answer...",
                correct: true,
                points: 7
            }
        }
    },
    {
        id: "result_002",
        assessmentId: "assess_fs_001",
        candidateId: "cand_bob",
        candidateName: "Bob Kumar",
        score: 72,
        totalPoints: 65,
        earnedPoints: 47,
        timeSpent: 3600,
        submittedAt: "2026-02-05T15:00:00Z",
        answers: {
            q1: {
                answer: "1",
                correct: true,
                points: 10
            },
            q2: {
                answer: "0",
                correct: false,
                points: 0
            },
            q3: {
                answer: "return a + b",
                correct: true,
                points: 20
            },
            q4: {
                answer: "2",
                correct: true,
                points: 10
            },
            q5: {
                answer: "Sample answer...",
                correct: true,
                points: 7
            }
        }
    }
];
}),
"[project]/SNW/LYRA/lyra-ui/src/app/api/leaderboard/route.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "GET",
    ()=>GET
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/SNW/LYRA/lyra-ui/src/lib/mock-data.ts [app-route] (ecmascript)");
;
;
async function GET() {
    // Merge mock results with any localStorage results
    // In production, this would query a database
    const storedResults = ("TURBOPACK compile-time falsy", 0) ? "TURBOPACK unreachable" : [];
    const allResults = [
        ...__TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["MOCK_RESULTS"],
        ...storedResults
    ];
    // Transform for leaderboard
    const leaderboard = allResults.map((result, index)=>({
            rank: index + 1,
            id: result.candidateId,
            name: result.candidateName,
            score: result.score,
            assessment: result.assessmentId,
            timeSpent: result.timeSpent,
            submittedAt: result.submittedAt,
            status: result.score >= 70 ? "Pass" : "Review"
        }));
    // Sort by score descending
    leaderboard.sort((a, b)=>b.score - a.score);
    // Update ranks
    leaderboard.forEach((item, index)=>{
        item.rank = index + 1;
    });
    return __TURBOPACK__imported__module__$5b$project$5d2f$SNW$2f$LYRA$2f$lyra$2d$ui$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
        leaderboard,
        total: leaderboard.length
    });
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__a7090d5b._.js.map