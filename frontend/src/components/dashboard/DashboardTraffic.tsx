import {useEffect, useState} from "react"
import axios from "axios"
import {Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis} from "recharts"

type TrafficData = {
    tickets_per_day: Record<string, number>
    tickets_per_hour: Record<number, number>
}

export default function DashboardTraffic() {
    const [data, setData] = useState<TrafficData | null>(null)

    useEffect(() => {
        axios.get("http://localhost:8000/dashboard/traffic", {
            headers: {
                Authorization: `Bearer ${localStorage.getItem("access_token")}`
            }
        }).then(res => setData(res.data)).catch(console.error)
    }, [])

    if (!data) return <p className="text-gray-400">Loading traffic data...</p>

    const dailyData = Object.entries(data.tickets_per_day).map(([date, count]) => ({
        date,
        count
    }))

    const hourlyData = Array.from({length: 24}, (_, hour) => ({
        hour: `${hour}:00`,
        count: data.tickets_per_hour[hour] || 0
    }))

    return (
        <div className="space-y-6">
            {/* Line Chart - Daily Traffic */}
            <div className="bg-zinc-800 p-4 rounded border border-zinc-700">
                <h3 className="text-white font-semibold mb-3">Tickets per Day (Last 7 Days)</h3>
                <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={dailyData}>
                        <CartesianGrid stroke="#444"/>
                        <XAxis dataKey="date" stroke="#ccc"/>
                        <YAxis allowDecimals={false} stroke="#ccc"/>
                        <Tooltip contentStyle={{backgroundColor: "#222", borderColor: "#444"}}/>
                        <Line type="monotone" dataKey="count" stroke="#34d399" strokeWidth={2} dot={{r: 4}}/>
                    </LineChart>
                </ResponsiveContainer>
            </div>

            {/* Bar Chart - Hourly Traffic */}
            <div className="bg-zinc-800 p-4 rounded border border-zinc-700">
                <h3 className="text-white font-semibold mb-3">Tickets per Hour</h3>
                <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={hourlyData}>
                        <CartesianGrid stroke="#444"/>
                        <XAxis dataKey="hour" stroke="#ccc"/>
                        <YAxis allowDecimals={false} stroke="#ccc"/>
                        <Tooltip contentStyle={{backgroundColor: "#222", borderColor: "#444"}}/>
                        <Bar dataKey="count" fill="#10b981"/>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    )
}
