"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Clock, ChevronLeft, ChevronRight, Flag } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import { GeneratedQuestion } from "@/lib/question-generator"
import { evaluateAnswers } from "@/lib/question-generator"

export default function TestPage() {
    const router = useRouter()
    const { user } = useAuth()
    const [questions, setQuestions] = useState<GeneratedQuestion[]>([])
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
    const [answers, setAnswers] = useState<Record<string, string>>({})
    const [timeRemaining, setTimeRemaining] = useState(30 * 60) // 30 minutes
    const [hasStarted, setHasStarted] = useState(false)

    const currentQuestion = questions[currentQuestionIndex]

    useEffect(() => {
        // Load generated questions from localStorage
        const storedQuestions = localStorage.getItem("generated_questions")
        if (storedQuestions) {
            setQuestions(JSON.parse(storedQuestions))
        } else {
            // No questions found, redirect back
            router.push("/portal")
        }
    }, [router])

    useEffect(() => {
        if (!hasStarted || timeRemaining <= 0) return

        const timer = setInterval(() => {
            setTimeRemaining(prev => {
                if (prev <= 1) {
                    handleSubmit()
                    return 0
                }
                return prev - 1
            })
        }, 1000)

        return () => clearInterval(timer)
    }, [hasStarted, timeRemaining])

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60)
        const secs = seconds % 60
        return `${mins}:${secs.toString().padStart(2, '0')}`
    }

    const handleStart = () => {
        setHasStarted(true)
    }

    const handleAnswerChange = (answer: string) => {
        setAnswers(prev => ({
            ...prev,
            [currentQuestion.id]: answer
        }))
    }

    const handleMCQSelect = (optionIndex: number) => {
        const currentAnswer = answers[currentQuestion.id]
        const newAnswer = currentAnswer === optionIndex.toString() ? "" : optionIndex.toString()
        handleAnswerChange(newAnswer)
    }

    const handleNext = () => {
        if (currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex(prev => prev + 1)
        }
    }

    const handlePrevious = () => {
        if (currentQuestionIndex > 0) {
            setCurrentQuestionIndex(prev => prev - 1)
        }
    }

    const handleSubmit = () => {
        const evaluation = evaluateAnswers(questions, answers)
        const timeSpent = (30 * 60) - timeRemaining

        const result = {
            id: `result_${Date.now()}`,
            candidateId: user?.id || "",
            candidateName: user?.name || "",
            score: evaluation.score,
            totalPoints: evaluation.totalPoints,
            earnedPoints: evaluation.earnedPoints,
            timeSpent,
            submittedAt: new Date().toISOString(),
            answers: evaluation.breakdown
        }

        // Store result
        const existingResults = JSON.parse(localStorage.getItem("test_results") || "[]")
        localStorage.setItem("test_results", JSON.stringify([...existingResults, result]))

        // Navigate to results
        router.push(`/portal/results/${result.id}`)
    }

    if (questions.length === 0) {
        return <div className="min-h-screen p-8" style={{ background: "linear-gradient(135deg, #3F0D12 0%, #1a0508 50%, #3F0D12 100%)" }}>
            <p style={{ color: "#FBE4E3" }}>Loading test...</p>
        </div>
    }

    if (!hasStarted) {
        return (
            <div className="min-h-screen p-8 flex items-center justify-center" style={{ background: "linear-gradient(135deg, #3F0D12 0%, #1a0508 50%, #3F0D12 100%)" }}>
                <Card className="max-w-2xl border-0" style={{ backgroundColor: "rgba(251, 228, 227, 0.08)", backdropFilter: "blur(20px)" }}>
                    <CardHeader className="text-center">
                        <CardTitle className="text-2xl" style={{ color: "#FBE4E3" }}>Your Personalized Assessment</CardTitle>
                        <p className="text-sm mt-2" style={{ color: "rgba(251, 228, 227, 0.6)" }}>Generated based on your skills and experience</p>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="p-4 rounded-lg" style={{ backgroundColor: "rgba(251, 228, 227, 0.05)" }}>
                                <p className="text-xs" style={{ color: "rgba(251, 228, 227, 0.5)" }}>Duration</p>
                                <p className="text-2xl font-bold" style={{ color: "#D72638" }}>30 min</p>
                            </div>
                            <div className="p-4 rounded-lg" style={{ backgroundColor: "rgba(251, 228, 227, 0.05)" }}>
                                <p className="text-xs" style={{ color: "rgba(251, 228, 227, 0.5)" }}>Questions</p>
                                <p className="text-2xl font-bold" style={{ color: "#D72638" }}>{questions.length}</p>
                            </div>
                        </div>

                        <div className="p-4 rounded-lg" style={{ backgroundColor: "rgba(215, 38, 56, 0.1)", borderLeft: "3px solid #D72638" }}>
                            <p className="text-sm font-semibold mb-2" style={{ color: "#FBE4E3" }}>Instructions:</p>
                            <ul className="text-xs space-y-1" style={{ color: "rgba(251, 228, 227, 0.7)" }}>
                                <li>• Timer starts when you click &quot;Start Test&quot;</li>
                                <li>• MCQ: Click to select/deselect options</li>
                                <li>• Coding: Write your solution in the text area</li>
                                <li>• Integer: Enter numeric answers only</li>
                                <li>• Navigate between questions anytime</li>
                                <li>• Click &quot;Submit Test&quot; when finished</li>
                            </ul>
                        </div>

                        <Button
                            onClick={handleStart}
                            className="w-full h-12 text-white font-semibold"
                            style={{ background: "linear-gradient(135deg, #D72638 0%, #98111E 100%)" }}
                        >
                            Start Test
                        </Button>
                    </CardContent>
                </Card>
            </div>
        )
    }

    return (
        <div className="min-h-screen" style={{ background: "linear-gradient(135deg, #3F0D12 0%, #1a0508 50%, #3F0D12 100%)" }}>
            {/* Header with Timer */}
            <div className="sticky top-0 z-10 border-b" style={{ backgroundColor: "rgba(63, 13, 18, 0.95)", backdropFilter: "blur(10px)", borderColor: "rgba(251, 228, 227, 0.1)" }}>
                <div className="max-w-4xl mx-auto px-8 py-4 flex items-center justify-between">
                    <div>
                        <h2 className="text-lg font-semibold" style={{ color: "#FBE4E3" }}>Assessment Test</h2>
                        <p className="text-xs" style={{ color: "rgba(251, 228, 227, 0.5)" }}>
                            Question {currentQuestionIndex + 1} of {questions.length}
                        </p>
                    </div>
                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-2">
                            <Clock className="h-5 w-5" style={{ color: timeRemaining < 300 ? "#D72638" : "#FBE4E3" }} />
                            <span className="text-xl font-mono font-bold" style={{ color: timeRemaining < 300 ? "#D72638" : "#FBE4E3" }}>
                                {formatTime(timeRemaining)}
                            </span>
                        </div>
                        <Button
                            onClick={handleSubmit}
                            size="sm"
                            className="text-white"
                            style={{ background: "linear-gradient(135deg, #D72638 0%, #98111E 100%)" }}
                        >
                            <Flag className="h-4 w-4 mr-2" />
                            Submit Test
                        </Button>
                    </div>
                </div>
            </div>

            {/* Question Area */}
            <div className="max-w-4xl mx-auto p-8 space-y-6">
                <Card className="border-0" style={{ backgroundColor: "rgba(251, 228, 227, 0.08)", backdropFilter: "blur(20px)" }}>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <div className="flex gap-2">
                                <Badge style={{ backgroundColor: "rgba(215, 38, 56, 0.2)", color: "#D72638" }}>
                                    {currentQuestion.type}
                                </Badge>
                                <Badge variant="outline" style={{ color: "#FBE4E3", borderColor: "rgba(251, 228, 227, 0.3)" }}>
                                    {currentQuestion.skill}
                                </Badge>
                            </div>
                            <span className="text-sm" style={{ color: "rgba(251, 228, 227, 0.6)" }}>
                                {currentQuestion.points} points
                            </span>
                        </div>
                        <CardTitle className="text-xl mt-4" style={{ color: "#FBE4E3" }}>
                            {currentQuestion.question}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {/* MCQ Options */}
                        {currentQuestion.type === "MCQ" && currentQuestion.options && (
                            <div className="space-y-3">
                                {currentQuestion.options.map((option, index) => {
                                    const isSelected = answers[currentQuestion.id] === index.toString()
                                    return (
                                        <button
                                            key={index}
                                            onClick={() => handleMCQSelect(index)}
                                            className="w-full p-4 rounded-lg text-left transition-all"
                                            style={{
                                                backgroundColor: isSelected ? "rgba(215, 38, 56, 0.2)" : "rgba(251, 228, 227, 0.05)",
                                                border: `2px solid ${isSelected ? "#D72638" : "rgba(251, 228, 227, 0.1)"}`,
                                                color: "#FBE4E3"
                                            }}
                                        >
                                            <span className="font-mono font-bold mr-3" style={{ color: "#D72638" }}>
                                                {String.fromCharCode(65 + index)}.
                                            </span>
                                            {option}
                                        </button>
                                    )
                                })}
                            </div>
                        )}

                        {/* Coding Question */}
                        {currentQuestion.type === "Coding" && (
                            <div>
                                <p className="text-xs mb-2" style={{ color: "rgba(251, 228, 227, 0.5)" }}>
                                    Write your code solution below:
                                </p>
                                <textarea
                                    value={answers[currentQuestion.id] || ""}
                                    onChange={(e) => handleAnswerChange(e.target.value)}
                                    placeholder="// Write your code here..."
                                    className="w-full h-64 p-4 rounded-lg font-mono text-sm outline-none resize-none"
                                    style={{
                                        backgroundColor: "#1a0508",
                                        color: "#D72638",
                                        border: "1px solid rgba(251, 228, 227, 0.1)"
                                    }}
                                />
                            </div>
                        )}

                        {/* Integer Question */}
                        {currentQuestion.type === "Integer" && (
                            <div>
                                <p className="text-xs mb-2" style={{ color: "rgba(251, 228, 227, 0.5)" }}>
                                    Enter your numeric answer:
                                </p>
                                <Input
                                    type="number"
                                    value={answers[currentQuestion.id] || ""}
                                    onChange={(e) => handleAnswerChange(e.target.value)}
                                    placeholder="Enter number..."
                                    className="h-12 text-lg"
                                    style={{
                                        backgroundColor: "rgba(251, 228, 227, 0.05)",
                                        color: "#FBE4E3",
                                        border: "1px solid rgba(251, 228, 227, 0.1)"
                                    }}
                                />
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Navigation */}
                <div className="flex items-center justify-between">
                    <Button
                        onClick={handlePrevious}
                        disabled={currentQuestionIndex === 0}
                        variant="outline"
                        style={{ borderColor: "rgba(251, 228, 227, 0.3)", color: "#FBE4E3" }}
                    >
                        <ChevronLeft className="h-4 w-4 mr-2" />
                        Previous
                    </Button>

                    <div className="flex gap-2">
                        {questions.map((_, index) => (
                            <button
                                key={index}
                                onClick={() => setCurrentQuestionIndex(index)}
                                className="h-8 w-8 rounded-full text-xs font-medium transition-all"
                                style={{
                                    backgroundColor: index === currentQuestionIndex
                                        ? "#D72638"
                                        : answers[questions[index].id]
                                            ? "rgba(16, 185, 129, 0.3)"
                                            : "rgba(251, 228, 227, 0.1)",
                                    color: index === currentQuestionIndex ? "white" : "#FBE4E3",
                                    border: `1px solid ${index === currentQuestionIndex ? "#D72638" : "rgba(251, 228, 227, 0.2)"}`
                                }}
                            >
                                {index + 1}
                            </button>
                        ))}
                    </div>

                    <Button
                        onClick={handleNext}
                        disabled={currentQuestionIndex === questions.length - 1}
                        variant="outline"
                        style={{ borderColor: "rgba(251, 228, 227, 0.3)", color: "#FBE4E3" }}
                    >
                        Next
                        <ChevronRight className="h-4 w-4 ml-2" />
                    </Button>
                </div>
            </div>
        </div>
    )
}
