import {useState} from "react"
import axios from "axios"
import {useNavigate} from "react-router-dom"

export default function LoginPage() {
    const navigate = useNavigate()
    const [username, setUsername] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError("")
        setLoading(true)
        try {
            const res = await axios.post("http://localhost:8000/auth/login", {
                username,
                password
            })
            localStorage.setItem("access_token", res.data.access_token)
            navigate("/")
        } catch {
            setError("Invalid username or password")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="w-full h-screen flex items-center justify-center bg-[#18181B] px-4">
            <form
                onSubmit={handleSubmit}
                className="w-full max-w-[380px] bg-[#1E1E20] border border-[#2E2E33] rounded-lg p-6 space-y-5 shadow-sm"
            >
                <h1 className="text-center text-lg text-[#E4E4E7] font-semibold tracking-tight">
                    TicketChi
                </h1>

                {error && (
                    <p className="text-sm text-[#EF4444] text-center">{error}</p>
                )}

                <div className="space-y-2">
                    <label htmlFor="username" className="text-sm text-[#A1A1AA]">
                        Username
                    </label>
                    <input
                        id="username"
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="johndoe"
                        className="w-full h-10 px-3 rounded-md bg-[#2B2B2F] text-[#F4F4F5] placeholder-[#6B6B74] border border-[#3A3A42] focus:outline-none focus:ring-1 focus:ring-[#5E5E68]"
                        required
                    />
                </div>

                <div className="space-y-2">
                    <label htmlFor="password" className="text-sm text-[#A1A1AA]">
                        Password
                    </label>
                    <input
                        id="password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full h-10 px-3 rounded-md bg-[#2B2B2F] text-[#F4F4F5] placeholder-[#6B6B74] border border-[#3A3A42] focus:outline-none focus:ring-1 focus:ring-[#5E5E68]"
                        required
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className={`w-full h-10 rounded-md font-medium transition-colors duration-150 ${
                        loading
                            ? "bg-[#3A3A42] text-[#9CA3AF] cursor-not-allowed"
                            : "bg-[#E4E4E7] text-black hover:bg-[#F9FAFB] hover:text-black cursor-pointer"
                    }`}
                >
                    {loading ? "Signing in..." : "Sign In"}
                </button>
            </form>
        </div>
    )
}
