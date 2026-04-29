"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
    SquareTerminal,
    LayoutDashboard,
    Users,
    FileCheck,
    Brain,
    ShieldCheck
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

export function Sidebar() {
    const pathname = usePathname()

    const links = [
        { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
        { name: "Assessments", href: "/assessments", icon: SquareTerminal },
        { name: "Candidates", href: "/candidates", icon: Users },
        { name: "Evaluation", href: "/evaluation", icon: FileCheck },
        { name: "Integrity", href: "/integrity", icon: ShieldCheck },
    ]

    return (
        <div className="flex h-full w-[250px] flex-col border-r bg-zinc-950 text-white">
            <div className="flex h-16 items-center px-6">
                <Brain className="mr-2 h-6 w-6 text-green-400" />
                <span className="text-xl font-bold tracking-tight">LYRA</span>
            </div>

            <div className="flex-1 px-4 py-6">
                <div className="mb-4 px-2 text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                    Orchestration
                </div>
                <nav className="space-y-1">
                    {links.map((link) => {
                        const Icon = link.icon
                        const isActive = pathname.startsWith(link.href)
                        return (
                            <Button
                                key={link.href}
                                variant="ghost"
                                className={cn(
                                    "w-full justify-start text-sm font-medium transition-colors",
                                    isActive
                                        ? "bg-green-600/10 text-green-400 hover:bg-green-600/20 hover:text-green-300"
                                        : "text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-100"
                                )}
                                asChild
                            >
                                <Link href={link.href}>
                                    <Icon className="mr-2 h-4 w-4" />
                                    {link.name}
                                    {link.name === "Assessments" && (
                                        <Badge variant="secondary" className="ml-auto bg-green-500/20 text-green-300 hover:bg-green-500/30">
                                            3
                                        </Badge>
                                    )}
                                </Link>
                            </Button>
                        )
                    })}
                </nav>
            </div>

            <div className="p-4">
                <div className="rounded-xl bg-gradient-to-br from-green-500 to-emerald-700 p-4">
                    <h4 className="mb-1 text-sm font-bold text-white">System Status</h4>
                    <p className="text-xs text-green-100/80 mb-3">
                        All systems verified.
                        <br />
                        Orchestrator Active.
                    </p>
                    <div className="h-1.5 w-full rounded-full bg-black/20">
                        <div className="h-1.5 w-[85%] rounded-full bg-white" />
                    </div>
                </div>
            </div>
        </div>
    )
}
