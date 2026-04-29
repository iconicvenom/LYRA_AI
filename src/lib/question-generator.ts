// AI-powered question generation based on candidate JD

import { JobAnalysis, Skill } from "./types"

export interface GeneratedQuestion {
    id: string
    type: "MCQ" | "Coding" | "Integer"
    question: string
    options?: string[] // For MCQ
    correctAnswer: string | number
    points: number
    skill: string
    difficulty: "Easy" | "Medium" | "Hard"
}

// Generate questions based on candidate's JD analysis
export function generateQuestionsFromJD(analysis: JobAnalysis): GeneratedQuestion[] {
    const questions: GeneratedQuestion[] = []
    const skills = analysis.skills.sort((a, b) => b.importance - a.importance).slice(0, 6)

    // Generate 10-15 questions covering top skills
    skills.forEach((skill, index) => {
        // MCQ question
        questions.push(generateMCQ(skill, index))

        // Coding or Integer question for technical skills
        if (skill.category === "Technical" || skill.category === "Tool") {
            if (Math.random() > 0.5) {
                questions.push(generateCodingQuestion(skill, index))
            } else {
                questions.push(generateIntegerQuestion(skill, index))
            }
        }
    })

    return questions.slice(0, 12) // Return 12 questions
}

function generateMCQ(skill: Skill, index: number): GeneratedQuestion {
    const mcqTemplates = {
        React: {
            question: "Which React hook is used to manage side effects in functional components?",
            options: ["useState", "useEffect", "useMemo", "useCallback"],
            correctAnswer: 1
        },
        Python: {
            question: "What is the output of: print(type([]) == list)?",
            options: ["True", "False", "TypeError", "None"],
            correctAnswer: 0
        },
        JavaScript: {
            question: "What does 'this' keyword refer to in an arrow function?",
            options: ["Global object", "Parent scope", "Undefined", "Function itself"],
            correctAnswer: 1
        },
        "Node.js": {
            question: "Which module is used for file system operations in Node.js?",
            options: ["http", "fs", "path", "os"],
            correctAnswer: 1
        },
        SQL: {
            question: "Which SQL command is used to retrieve data from a database?",
            options: ["GET", "SELECT", "FETCH", "RETRIEVE"],
            correctAnswer: 1
        },
        Docker: {
            question: "What is the purpose of a Dockerfile?",
            options: ["Run containers", "Define container image", "Manage networks", "Store volumes"],
            correctAnswer: 1
        }
    }

    const template = mcqTemplates[skill.name as keyof typeof mcqTemplates] || {
        question: `What is the primary use case for ${skill.name}?`,
        options: ["Data processing", "User interface", "Backend logic", "Testing"],
        correctAnswer: 0
    }

    return {
        id: `q_mcq_${index}`,
        type: "MCQ",
        question: template.question,
        options: template.options,
        correctAnswer: template.correctAnswer,
        points: skill.importance >= 8 ? 15 : 10,
        skill: skill.name,
        difficulty: skill.importance >= 8 ? "Hard" : skill.importance >= 5 ? "Medium" : "Easy"
    }
}

function generateCodingQuestion(skill: Skill, index: number): GeneratedQuestion {
    const codingTemplates = {
        Python: {
            question: "Write a function to reverse a string without using built-in reverse methods.",
            correctAnswer: "[::-1]"
        },
        JavaScript: {
            question: "Write a function that returns the sum of all numbers in an array.",
            correctAnswer: "reduce"
        },
        React: {
            question: "Create a custom hook that manages a counter with increment and decrement functions.",
            correctAnswer: "useState"
        }
    }

    const template = codingTemplates[skill.name as keyof typeof codingTemplates] || {
        question: `Write a function that demonstrates your knowledge of ${skill.name}.`,
        correctAnswer: "function"
    }

    return {
        id: `q_code_${index}`,
        type: "Coding",
        question: template.question,
        correctAnswer: template.correctAnswer,
        points: 20,
        skill: skill.name,
        difficulty: "Medium"
    }
}

function generateIntegerQuestion(skill: Skill, index: number): GeneratedQuestion {
    const integerTemplates = {
        SQL: {
            question: "How many types of JOINs are there in SQL?",
            correctAnswer: 4
        },
        Docker: {
            question: "What is the default port for Docker daemon?",
            correctAnswer: 2375
        },
        "Node.js": {
            question: "What is the default port for Express.js applications?",
            correctAnswer: 3000
        }
    }

    const template = integerTemplates[skill.name as keyof typeof integerTemplates] || {
        question: `On a scale of 1-10, rate the importance of ${skill.name} for this role.`,
        correctAnswer: skill.importance
    }

    return {
        id: `q_int_${index}`,
        type: "Integer",
        question: template.question,
        correctAnswer: template.correctAnswer,
        points: 10,
        skill: skill.name,
        difficulty: "Easy"
    }
}

// Evaluate candidate answers
export function evaluateAnswers(
    questions: GeneratedQuestion[],
    answers: Record<string, string>
): {
    score: number
    totalPoints: number
    earnedPoints: number
    breakdown: Record<string, { correct: boolean; points: number }>
} {
    let totalPoints = 0
    let earnedPoints = 0
    const breakdown: Record<string, { correct: boolean; points: number }> = {}

    questions.forEach(q => {
        totalPoints += q.points
        const userAnswer = answers[q.id] || ""
        let isCorrect = false
        let pointsEarned = 0

        if (q.type === "MCQ") {
            isCorrect = userAnswer === q.correctAnswer.toString()
            pointsEarned = isCorrect ? q.points : 0
        } else if (q.type === "Integer") {
            isCorrect = parseInt(userAnswer) === q.correctAnswer
            pointsEarned = isCorrect ? q.points : 0
        } else if (q.type === "Coding") {
            // Check if answer contains the correct keyword
            isCorrect = userAnswer.toLowerCase().includes((q.correctAnswer as string).toLowerCase())
            pointsEarned = isCorrect ? q.points : Math.floor(q.points * 0.3) // Partial credit
        }

        earnedPoints += pointsEarned
        breakdown[q.id] = { correct: isCorrect, points: pointsEarned }
    })

    const score = Math.round((earnedPoints / totalPoints) * 100)

    return { score, totalPoints, earnedPoints, breakdown }
}
