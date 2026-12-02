import {useEffect, useState} from "react"
import axios from "axios"
import {Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis} from "recharts"

type Times = {
    avg_first_response_time_minutes: number | null
    avg_resolution_time_minutes: number | null
    avg_message_gap_minutes: number | null
    reopen_rate_percent: number
}

type AdminStats = {
    avg_first_response_time_by_admin: Record<string, number>
}

export default function DashboardPerformance() {
    const [times, setTimes] = useState<Times | null>(null)
    const [admins, setAdmins] = useState<AdminStats | null>(null)

    useEffect(() => {
        axios.get("http://localhost:8000/dashboard/times", {
            headers: {
                Authorization: `Bearer ${localStorage.getItem("access_token")}`
            }
        }).then(res => setTimes(res.data)).catch(console.error)

        axios.get("http://localhost:8000/dashboard/users", {
            headers: {
                Authorization: `Bearer ${localStorage.getItem("access_token")}`
            }
        }).then(res => {
            setAdmins({avg_first_response_time_by_admin: res.data.avg_first_response_time_by_admin})
        }).catch(console.error)
    }, [])

    if (!times || !admins) return <p className="text-gray-400">Loading...</p>

    const barData = Object.entries(admins.avg_first_response_time_by_admin).map(([username, time]) => ({
        username,
        time
    }))

    return (
        <div className="space-y-6">
            {/* KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <KPI title="Avg First Response" value={times.avg_first_response_time_minutes ?? "-"} suffix="min"
                     color="bg-teal-600"/>
                <KPI title="Avg Resolution Time" value={times.avg_resolution_time_minutes ?? "-"} suffix="min"
                     color="bg-blue-700"/>
                <KPI title="Avg Message Gap" value={times.avg_message_gap_minutes ?? "-"} suffix="min"
                     color="bg-purple-600"/>
                <KPI title="Reopen Rate" value={`${times.reopen_rate_percent}%`} color="bg-rose-600"/>
            </div>

            {/* Admin Bar Chart */}
            <div className="bg-zinc-800 p-4 rounded border border-zinc-700">
                <h3 className="text-white font-semibold mb-3">Avg First Response by Admin</h3>
                <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={barData}>
                        <CartesianGrid stroke="#444"/>
                        <XAxis dataKey="username" stroke="#ccc"/>
                        <YAxis stroke="#ccc"/>
                        <Tooltip contentStyle={{backgroundColor: "#222", borderColor: "#444"}}/>
                        <Bar dataKey="time" fill="#10b981"/>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    )
}

function KPI({title, value, color, suffix = ""}: {
    title: string
    value: string | number
    color: string
    suffix?: string
}) {
    return (
        <div className={`p-4 rounded shadow-md text-white ${color} bg-opacity-80 backdrop-blur-sm`}>
            <div className="text-sm text-gray-300">{title}</div>
            <div className="text-xl font-bold">{value} {suffix}</div>
        </div>
    )
}
