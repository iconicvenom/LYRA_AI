import { NextResponse } from "next/server"
import { MOCK_RESULTS } from "@/lib/mock-data"

export async function GET() {
    // Merge mock results with any localStorage results
    // In production, this would query a database
    const storedResults = typeof window !== 'undefined'
        ? JSON.parse(localStorage.getItem("test_results") || "[]")
        : []

    const allResults = [...MOCK_RESULTS, ...storedResults]

    // Transform for leaderboard
    const leaderboard = allResults.map((result, index) => ({
        rank: index + 1,
        id: result.candidateId,
        name: result.candidateName,
        score: result.score,
        assessment: result.assessmentId,
        timeSpent: result.timeSpent,
        submittedAt: result.submittedAt,
        status: result.score >= 70 ? "Pass" : "Review"
    }))

    // Sort by score descending
    leaderboard.sort((a, b) => b.score - a.score)

    // Update ranks
    leaderboard.forEach((item, index) => {
        item.rank = index + 1
    })

    return NextResponse.json({ leaderboard, total: leaderboard.length })
}
