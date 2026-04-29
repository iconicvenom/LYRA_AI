"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Brain, Eye, EyeOff, Lock, Mail, Sparkles, Users, ClipboardCheck, ArrowLeft } from "lucide-react"
import { useAuth } from "@/lib/auth-context"

type UserRole = "admin" | "candidate" | null

export default function LoginPage() {
  const [selectedRole, setSelectedRole] = useState<UserRole>(null)
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const { login } = useAuth()
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    const success = await login(username, password)

    if (success) {
      // Router will be handled by auth context based on role
      const storedUser = JSON.parse(localStorage.getItem("lyra_user") || "{}")
      if (storedUser.role === "orchestrator") {
        router.push("/dashboard")
      } else {
        router.push("/portal")
      }
    } else {
      setError("Invalid credentials. Try: admin/demo123 or alice/demo123")
    }
    setIsLoading(false)
  }

  // Role selection view
  if (!selectedRole) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950 relative overflow-hidden">
        {/* Decorative Background */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(16,185,129,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(16,185,129,0.03)_1px,transparent_1px)] bg-[size:64px_64px]" />
        <div className="absolute top-20 right-20 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 left-20 w-96 h-96 bg-green-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />

        <div className="relative z-10 w-full max-w-5xl px-8">
          {/* Logo */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-3 mb-4">
              <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-emerald-400 to-green-600 flex items-center justify-center shadow-2xl shadow-emerald-500/30">
                <Brain className="h-9 w-9 text-white" />
              </div>
              <span className="text-5xl font-bold text-white tracking-tight">LYRA</span>
            </div>
            <p className="text-zinc-400 text-xl">AI Hiring Intelligence Orchestrator</p>
          </div>

          {/* Role Selection Cards */}
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Admin Card */}
            <Card
              onClick={() => setSelectedRole("admin")}
              className="cursor-pointer border-2 border-zinc-800 bg-zinc-900/50 backdrop-blur-xl hover:border-emerald-500 hover:bg-zinc-900/80 transition-all duration-300 group relative overflow-hidden"
            >
              {/* Glow effect on hover */}
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/0 to-green-500/0 group-hover:from-emerald-500/10 group-hover:to-green-500/10 transition-all duration-300" />

              <CardHeader className="text-center pb-4 relative z-10">
                <div className="mx-auto h-20 w-20 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-green-600/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 shadow-lg shadow-emerald-500/20">
                  <Users className="h-10 w-10 text-emerald-400" />
                </div>
                <CardTitle className="text-white text-2xl mb-2">Admin</CardTitle>
                <CardDescription className="text-zinc-400 text-base">Recruiters & Hiring Managers</CardDescription>
              </CardHeader>
              <CardContent className="text-center relative z-10">
                <div className="space-y-3 text-sm text-zinc-500 mb-6">
                  <p className="flex items-center justify-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Create & Manage Assessments
                  </p>
                  <p className="flex items-center justify-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Review Candidate Results
                  </p>
                  <p className="flex items-center justify-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Access Leaderboards & Analytics
                  </p>
                </div>
                <Badge className="bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 border-emerald-500/30">
                  Full Access
                </Badge>
              </CardContent>
            </Card>

            {/* Candidate Card */}
            <Card
              onClick={() => setSelectedRole("candidate")}
              className="cursor-pointer border-2 border-zinc-800 bg-zinc-900/50 backdrop-blur-xl hover:border-blue-500 hover:bg-zinc-900/80 transition-all duration-300 group relative overflow-hidden"
            >
              {/* Glow effect on hover */}
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/0 to-cyan-500/0 group-hover:from-blue-500/10 group-hover:to-cyan-500/10 transition-all duration-300" />

              <CardHeader className="text-center pb-4 relative z-10">
                <div className="mx-auto h-20 w-20 rounded-2xl bg-gradient-to-br from-blue-500/20 to-cyan-600/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 shadow-lg shadow-blue-500/20">
                  <ClipboardCheck className="h-10 w-10 text-blue-400" />
                </div>
                <CardTitle className="text-white text-2xl mb-2">Candidate</CardTitle>
                <CardDescription className="text-zinc-400 text-base">Job Applicants & Test Takers</CardDescription>
              </CardHeader>
              <CardContent className="text-center relative z-10">
                <div className="space-y-3 text-sm text-zinc-500 mb-6">
                  <p className="flex items-center justify-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                    Take Assigned Assessments
                  </p>
                  <p className="flex items-center justify-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                    View Your Results
                  </p>
                  <p className="flex items-center justify-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                    Track Application Status
                  </p>
                </div>
                <Badge className="bg-blue-500/20 text-blue-300 hover:bg-blue-500/30 border-blue-500/30">
                  Candidate Portal
                </Badge>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    )
  }

  // Login form view
  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Login Form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-gradient-to-br from-zinc-50 via-white to-zinc-100 relative overflow-hidden">
        {/* Decorative Background Elements */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-emerald-200/30 to-green-300/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-gradient-to-tr from-blue-200/20 to-emerald-200/30 rounded-full blur-3xl" />

        <div className="w-full max-w-md relative z-10">
          {/* Logo */}
          <div className="mb-8">
            <div className="inline-flex items-center gap-3 mb-2">
              <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-emerald-400 to-green-600 flex items-center justify-center shadow-lg shadow-emerald-500/30">
                <Brain className="h-7 w-7 text-white" />
              </div>
              <span className="text-3xl font-bold bg-gradient-to-r from-zinc-800 to-zinc-600 bg-clip-text text-transparent">
                LYRA
              </span>
            </div>
            <p className="text-sm text-zinc-500 ml-1">AI Hiring Intelligence Orchestrator</p>
          </div>

          {/* Back Button */}
          <button
            onClick={() => setSelectedRole(null)}
            className="flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-900 transition-colors mb-6 group"
          >
            <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
            Back to role selection
          </button>

          {/* Sign In Heading */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-zinc-900 mb-2">
              {selectedRole === "admin" ? "Admin Sign in" : "Candidate Sign in"}
            </h1>
            <p className="text-zinc-500">
              {selectedRole === "admin"
                ? "Access the orchestrator dashboard"
                : "Enter your candidate credentials"}
            </p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-5">
            {/* Username/Email Field */}
            <div>
              <label className="block text-sm font-semibold text-zinc-700 mb-2">
                Username or Email
              </label>
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-green-500 rounded-xl blur opacity-0 group-hover:opacity-20 transition-opacity duration-300" />
                <div className="relative flex items-center">
                  <Mail className="absolute left-4 h-5 w-5 text-zinc-400 group-hover:text-emerald-500 transition-colors" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full h-12 pl-12 pr-4 rounded-xl border-2 border-zinc-200 bg-white/80 backdrop-blur-sm text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-400 focus:ring-4 focus:ring-emerald-400/10 outline-none transition-all shadow-sm hover:shadow-md"
                    placeholder="admin or alice"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label className="block text-sm font-semibold text-zinc-700 mb-2">
                Password
              </label>
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-green-500 rounded-xl blur opacity-0 group-hover:opacity-20 transition-opacity duration-300" />
                <div className="relative flex items-center">
                  <Lock className="absolute left-4 h-5 w-5 text-zinc-400 group-hover:text-emerald-500 transition-colors" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full h-12 pl-12 pr-12 rounded-xl border-2 border-zinc-200 bg-white/80 backdrop-blur-sm text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-400 focus:ring-4 focus:ring-emerald-400/10 outline-none transition-all shadow-sm hover:shadow-md"
                    placeholder="••••••••"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 text-zinc-400 hover:text-zinc-600 transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Remember Me */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer group">
                <div className="relative">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="peer sr-only"
                  />
                  <div className="h-5 w-5 rounded border-2 border-zinc-300 bg-white peer-checked:bg-gradient-to-br peer-checked:from-emerald-400 peer-checked:to-green-600 peer-checked:border-emerald-500 transition-all shadow-sm" />
                  <svg
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-3 w-3 text-white opacity-0 peer-checked:opacity-100 transition-opacity"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={3}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <span className="text-sm text-zinc-600 group-hover:text-zinc-900 transition-colors">
                  Remember me
                </span>
              </label>
              <button
                type="button"
                className="text-sm font-medium text-emerald-600 hover:text-emerald-700 transition-colors"
              >
                Forgot Password?
              </button>
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            {/* Sign In Button */}
            <Button
              type="submit"
              disabled={isLoading}
              className="w-full h-12 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white font-semibold rounded-xl shadow-lg shadow-emerald-500/30 hover:shadow-xl hover:shadow-emerald-500/40 transition-all duration-300 relative overflow-hidden group"
            >
              <span className="relative z-10 flex items-center justify-center gap-2">
                {isLoading ? "Signing in..." : "Sign in"}
                <Sparkles className="h-4 w-4 group-hover:rotate-12 transition-transform" />
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
            </Button>

            {/* Divider */}
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-zinc-200" />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-white px-4 text-zinc-500">Demo Accounts</span>
              </div>
            </div>

            {/* Demo Credentials */}
            <div className="p-4 rounded-xl bg-gradient-to-br from-zinc-50 to-zinc-100 border border-zinc-200">
              <p className="text-xs font-semibold text-zinc-700 mb-2">Demo Credentials:</p>
              <div className="space-y-1 text-xs text-zinc-600">
                {selectedRole === "admin" ? (
                  <p><span className="font-mono bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded">admin</span> / demo123</p>
                ) : (
                  <>
                    <p><span className="font-mono bg-blue-100 text-blue-700 px-2 py-0.5 rounded">alice</span> / demo123</p>
                    <p><span className="font-mono bg-blue-100 text-blue-700 px-2 py-0.5 rounded">bob</span> / demo123</p>
                    <p><span className="font-mono bg-blue-100 text-blue-700 px-2 py-0.5 rounded">carol</span> / demo123</p>
                    <p><span className="font-mono bg-blue-100 text-blue-700 px-2 py-0.5 rounded">david</span> / demo123</p>
                  </>
                )}
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* Right Panel - Branding */}
      <div className="hidden lg:flex flex-1 bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950 relative overflow-hidden items-center justify-center p-12">
        {/* Decorative Grid Pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(16,185,129,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(16,185,129,0.03)_1px,transparent_1px)] bg-[size:64px_64px]" />

        {/* Glowing Orbs */}
        <div className="absolute top-20 right-20 w-64 h-64 bg-emerald-500/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 left-20 w-80 h-80 bg-green-500/10 rounded-full blur-3xl animate-pulse delay-1000" />

        <div className="relative z-10 max-w-lg">
          {/* Large 3D Logo */}
          <div className="mb-12 flex justify-center">
            <div className="relative group">
              {/* Glow effect */}
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-400 to-green-600 rounded-3xl blur-2xl opacity-50 group-hover:opacity-70 transition-opacity" />

              {/* Logo container with skeuomorphic depth */}
              <div className="relative h-32 w-32 rounded-3xl bg-gradient-to-br from-emerald-400 via-emerald-500 to-green-600 flex items-center justify-center shadow-2xl transform group-hover:scale-105 transition-transform duration-300">
                {/* Inner shadow for depth */}
                <div className="absolute inset-2 rounded-2xl bg-gradient-to-br from-white/10 to-transparent" />
                <div className="absolute inset-0 rounded-3xl shadow-inner" />

                <Brain className="h-16 w-16 text-white relative z-10 drop-shadow-lg" />
              </div>
            </div>
          </div>

          {/* Welcome Text */}
          <div className="text-center mb-8">
            <h2 className="text-4xl font-bold text-white mb-3 tracking-tight">
              Welcome to LYRA
            </h2>
            <p className="text-zinc-400 text-lg">
              AI Hiring Intelligence Orchestrator
            </p>
          </div>

          {/* Feature Card with Glassmorphism */}
          <div className="relative group">
            {/* Glow on hover */}
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/20 to-green-500/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

            {/* Glass card */}
            <div className="relative backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6 shadow-2xl">
              {/* Shine effect */}
              <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-transparent rounded-2xl" />

              <div className="relative z-10">
                <h3 className="text-xl font-bold text-white mb-3">
                  Get your right job and right place apply now
                </h3>
                <p className="text-zinc-400 text-sm mb-4">
                  Be among the first founders to experience the easiest way to start run a business.
                </p>

                {/* Avatar Group */}
                <div className="flex items-center gap-2">
                  <div className="flex -space-x-3">
                    {[1, 2, 3, 4].map((i) => (
                      <div
                        key={i}
                        className="h-10 w-10 rounded-full bg-gradient-to-br from-emerald-400 to-green-600 border-2 border-zinc-900 flex items-center justify-center text-white text-sm font-semibold shadow-lg"
                      >
                        {String.fromCharCode(64 + i)}
                      </div>
                    ))}
                  </div>
                  <span className="text-xs text-zinc-500 ml-2">17k+ people joined us</span>
                </div>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mt-8">
            {[
              { label: "Active Jobs", value: "2.5K+" },
              { label: "Companies", value: "500+" },
              { label: "Success Rate", value: "98%" }
            ].map((stat, i) => (
              <div
                key={i}
                className="backdrop-blur-sm bg-white/5 border border-white/10 rounded-xl p-4 text-center hover:bg-white/10 transition-colors"
              >
                <p className="text-2xl font-bold text-emerald-400">{stat.value}</p>
                <p className="text-xs text-zinc-500 mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
