
import { NextResponse } from 'next/server';

export async function GET() {
    const report = {
        id: "cand_alice_x99",
        name: "Alice Candidate",
        role: "Senior Full Stack Engineer",
        date: "Feb 06, 2026",
        score: 88.5,
        grade: "A",
        status: "Shortlisted",
        integrity: "Verified",
        skills: [
            { name: "Python", score: 90 },
            { name: "React", score: 95 },
            { name: "System Design", score: 85 },
            { name: "Communication", score: 80 }
        ],
        feedback: "Alice demonstrated exceptional proficiency in React implementation and strong backend fundamentals. System design approach was solid but could improve on caching strategies.",
        integrityLogs: [
            { type: "Tab Switch", count: 1, severity: "Low" }
        ]
    };

    return NextResponse.json(report);
}
