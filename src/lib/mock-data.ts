// Mock assessments and test data

export interface Assessment {
    id: string
    title: string
    company: string
    duration: number // minutes
    totalQuestions: number
    status: "pending" | "in_progress" | "completed"
    assignedTo: string[] // candidate IDs
    deadline: string
}

export interface TestQuestion {
    id: string
    type: "MCQ" | "Coding" | "Subjective"
    question: string
    options?: string[] // For MCQ
    correctAnswer?: string | number // For MCQ (index) or exact answer
    starterCode?: string // For Coding
    testCases?: { input: string; output: string }[] // For Coding
    points: number
}

export interface TestSession {
    assessmentId: string
    candidateId: string
    startedAt: string
    answers: Record<string, string> // questionId -> answer
    timeRemaining: number // seconds
}

export interface TestResult {
    id: string
    assessmentId: string
    candidateId: string
    candidateName: string
    score: number // percentage
    totalPoints: number
    earnedPoints: number
    timeSpent: number // seconds
    submittedAt: string
    answers: Record<string, { answer: string; correct: boolean; points: number }>
}

// Pre-defined assessments
export const ASSESSMENTS: Assessment[] = [
    {
        id: "assess_fs_001",
        title: "Senior Full Stack Engineer Assessment",
        company: "TechCorp Inc.",
        duration: 60,
        totalQuestions: 5,
        status: "pending",
        assignedTo: ["cand_alice", "cand_bob", "cand_carol", "cand_david"],
        deadline: "2026-02-15"
    },
    {
        id: "assess_react_001",
        title: "React Developer Challenge",
        company: "StartupXYZ",
        duration: 45,
        totalQuestions: 4,
        status: "pending",
        assignedTo: ["cand_alice", "cand_carol"],
        deadline: "2026-02-12"
    },
    {
        id: "assess_backend_001",
        title: "Backend Engineering Test",
        company: "FinTech Ltd.",
        duration: 90,
        totalQuestions: 6,
        status: "pending",
        assignedTo: ["cand_bob", "cand_david"],
        deadline: "2026-02-20"
    }
]

// Questions for Full Stack assessment
export const FULLSTACK_QUESTIONS: TestQuestion[] = [
    {
        id: "q1",
        type: "MCQ",
        question: "Which React hook is used for managing side effects?",
        options: ["useState", "useEffect", "useMemo", "useCallback"],
        correctAnswer: 1, // useEffect
        points: 10
    },
    {
        id: "q2",
        type: "MCQ",
        question: "What is the time complexity of binary search?",
        options: ["O(n)", "O(log n)", "O(n²)", "O(1)"],
        correctAnswer: 1, // O(log n)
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
            { input: "2, 3", output: "5" },
            { input: "10, 20", output: "30" },
            { input: "-5, 5", output: "0" }
        ],
        correctAnswer: "return a + b",
        points: 20
    },
    {
        id: "q4",
        type: "MCQ",
        question: "Which HTTP method is used to update a resource?",
        options: ["GET", "POST", "PUT", "DELETE"],
        correctAnswer: 2, // PUT
        points: 10
    },
    {
        id: "q5",
        type: "Subjective",
        question: "Explain the difference between SQL and NoSQL databases in 2-3 sentences.",
        points: 15
    }
]

// Mock results for demo accounts
export const MOCK_RESULTS: TestResult[] = [
    {
        id: "result_001",
        assessmentId: "assess_fs_001",
        candidateId: "cand_alice",
        candidateName: "Alice Chen",
        score: 88,
        totalPoints: 65,
        earnedPoints: 57,
        timeSpent: 3420, // 57 minutes
        submittedAt: "2026-02-05T14:30:00Z",
        answers: {
            q1: { answer: "1", correct: true, points: 10 },
            q2: { answer: "1", correct: true, points: 10 },
            q3: { answer: "return a + b;", correct: true, points: 20 },
            q4: { answer: "2", correct: true, points: 10 },
            q5: { answer: "Sample answer...", correct: true, points: 7 }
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
        timeSpent: 3600, // 60 minutes
        submittedAt: "2026-02-05T15:00:00Z",
        answers: {
            q1: { answer: "1", correct: true, points: 10 },
            q2: { answer: "0", correct: false, points: 0 },
            q3: { answer: "return a + b", correct: true, points: 20 },
            q4: { answer: "2", correct: true, points: 10 },
            q5: { answer: "Sample answer...", correct: true, points: 7 }
        }
    }
]
