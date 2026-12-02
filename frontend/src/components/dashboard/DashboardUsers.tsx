import {useEffect, useState} from "react"
import axios from "axios"
import {Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis} from "recharts"


const BAR_COLORS = ["#60a5fa", "#3b82f6", "#1d4ed8", "#0ea5e9"]
const BADGE_COLORS = ["bg-yellow-400", "bg-gray-400", "bg-orange-400"]

type UserStats = {
    open_tickets_by_user: Record<string, number>
    admin_reply_counts: Record<string, number>
    avg_first_response_time_by_admin: Record<string, number>
}

export default function DashboardUsers() {
    const [stats, setStats] = useState<UserStats | null>(null)

    useEffect(() => {
        axios.get("http://localhost:8000/dashboard/users", {
            headers: {
                Authorization: `Bearer ${localStorage.getItem("access_token")}`
            }
        }).then(res => setStats(res.data)).catch(console.error)
    }, [])

    if (!stats) return <p className="text-gray-400">Loading...</p>

    const totalOpen = Object.values(stats.open_tickets_by_user).reduce((a, b) => a + b, 0)
    const totalReplies = Object.values(stats.admin_reply_counts).reduce((a, b) => a + b, 0)
    const admins = Object.keys(stats.admin_reply_counts)

    const pieData = Object.entries(stats.open_tickets_by_user)
        .map(([user, count]) => ({
            name: user,
            value: count
        }))
        .sort((a, b) => b.value - a.value)

    const barDataReplies = Object.entries(stats.admin_reply_counts).map(([admin, count]) => ({
        admin,
        replies: count
    }))

    const minTime = Math.min(...Object.values(stats.avg_first_response_time_by_admin))
    const maxTime = Math.max(...Object.values(stats.avg_first_response_time_by_admin))

    const barDataTimes = Object.entries(stats.avg_first_response_time_by_admin).map(([admin, time]) => ({
        admin,
        time,
        relative: ((time - minTime) / (maxTime - minTime)) * 100
    }))

    return (
        <div className="space-y-10">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-zinc-800 rounded p-4 border border-zinc-700">
                    <p className="text-gray-400 text-sm">Users with Open Tickets</p>
                    <p className="text-2xl font-bold text-yellow-400">{Object.keys(stats.open_tickets_by_user).length}</p>
                </div>
                <div className="bg-zinc-800 rounded p-4 border border-zinc-700">
                    <p className="text-gray-400 text-sm">Active Admins</p>
                    <p className="text-2xl font-bold text-blue-400">{admins.length}</p>
                </div>
                <div className="bg-zinc-800 rounded p-4 border border-zinc-700">
                    <p className="text-gray-400 text-sm">Total Admin Replies</p>
                    <p className="text-2xl font-bold text-green-400">{totalReplies}</p>
                </div>
            </div>

            {/* Open Tickets by User - BarChart instead of Pie */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Bar Chart */}
                <div className="bg-zinc-800 p-4 rounded border border-zinc-700">
                    <h3 className="text-white font-semibold mb-3">Open Tickets by User</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={pieData}>
                            <CartesianGrid stroke="#444"/>
                            <XAxis dataKey="name" stroke="#ccc"/>
                            <YAxis allowDecimals={false} stroke="#ccc"/>
                            <Tooltip contentStyle={{backgroundColor: "#222", borderColor: "#444"}}/>
                            <Bar dataKey="value">
                                {pieData.map((_, i) => (
                                    <Cell key={i} fill={BAR_COLORS[i % BAR_COLORS.length]}/>
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Table */}
                <div className="overflow-auto bg-zinc-800 p-6 rounded border border-zinc-700">
                    <h3 className="text-white font-semibold mb-4 text-lg">User Breakdown</h3>
                    <table className="w-full text-sm text-left text-gray-300">
                        <thead>
                        <tr>
                            <th className="py-2">Rank</th>
                            <th>Username</th>
                            <th>Open Tickets</th>
                            <th>Percent</th>
                        </tr>
                        </thead>
                        <tbody>
                        {pieData.map((user, idx) => (
                            <tr key={user.name} className="border-t border-zinc-700">
                                <td className="py-1">
                    <span
                        className={`text-xs w-8 text-center inline-block py-1 rounded font-semibold ${idx < 3 ? BADGE_COLORS[idx] : "bg-zinc-600"}`}>
                      {idx + 1}
                    </span>
                                </td>
                                <td>{user.name}</td>
                                <td>{user.value}</td>
                                <td>{((user.value / totalOpen) * 100).toFixed(1)}%</td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Admin Reply Count */}
            <div className="bg-zinc-800 p-4 rounded border border-zinc-700">
                <h3 className="text-white font-semibold mb-3">Admin Reply Counts</h3>
                <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={barDataReplies} layout="vertical">
                        <CartesianGrid stroke="#444"/>
                        <XAxis type="number" stroke="#ccc"/>
                        <YAxis dataKey="admin" type="category" stroke="#ccc"/>
                        <Tooltip contentStyle={{backgroundColor: "#222", borderColor: "#444"}}/>
                        <Bar dataKey="replies" fill="#3b82f6"/>
                    </BarChart>
                </ResponsiveContainer>
            </div>

            {/* Avg Response Time */}
            <div className="bg-zinc-800 p-4 rounded border border-zinc-700">
                <h3 className="text-white font-semibold mb-4">Avg First Response Time by Admin</h3>
                <div className="space-y-4">
                    {barDataTimes.map(admin => (
                        <div key={admin.admin}>
                            <div className="flex justify-between mb-1 text-sm text-gray-300">
                                <span>{admin.admin}</span>
                                <span>{admin.time.toFixed(1)} min</span>
                            </div>
                            <div className="w-full h-3 bg-zinc-700 rounded">
                                <div
                                    className="h-3 rounded bg-emerald-500"
                                    style={{width: `${admin.relative}%`}}
                                />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}


