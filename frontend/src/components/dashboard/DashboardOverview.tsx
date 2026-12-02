import {useEffect, useState} from "react"
import axios from "axios"

type Summary = {
    total_tickets: number
    open_tickets: number
    closed_tickets: number
    waiting_for_user: number
    waiting_for_admin: number
    avg_response_time_minutes: number | null
    avg_close_time_minutes: number | null
    by_priority: Record<string, number>
    by_category: Record<string, number>
}

export default function DashboardOverview() {
    const [data, setData] = useState<Summary | null>(null)

    useEffect(() => {
        axios.get("http://localhost:8000/dashboard/summary", {
            headers: {
                Authorization: `Bearer ${localStorage.getItem("access_token")}`
            }
        }).then(res => setData(res.data)).catch(console.error)
    }, [])

    if (!data) return <p className="text-gray-400">Loading...</p>

    return (
        <div className="space-y-6">
            {/* KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                <KPI title="Total Tickets" value={data.total_tickets} icon="📄" color="bg-blue-800"/>
                <KPI title="Open Tickets" value={data.open_tickets} icon="🟢" color="bg-green-700"/>
                <KPI title="Closed Tickets" value={data.closed_tickets} icon="🔴" color="bg-red-700"/>
                <KPI title="Waiting for User" value={data.waiting_for_user} icon="🙋‍♂️" color="bg-yellow-600"/>
                <KPI title="Waiting for Admin" value={data.waiting_for_admin} icon="🛠️" color="bg-orange-600"/>
                <KPI title="Avg Response Time" value={data.avg_response_time_minutes ?? "-"} icon="⏱️"
                     color="bg-zinc-700" suffix="min"/>
                <KPI title="Avg Close Time" value={data.avg_close_time_minutes ?? "-"} icon="📦" color="bg-zinc-700"
                     suffix="min"/>
            </div>

            {/* Priority Chart */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <CategoryList title="By Priority" data={data.by_priority}/>
                <CategoryList title="By Category" data={data.by_category}/>
            </div>
        </div>
    )
}

function KPI({title, value, icon, color, suffix = ""}: {
    title: string,
    value: string | number,
    icon: string,
    color: string,
    suffix?: string
}) {
    return (
        <div className={`p-4 rounded shadow-md text-white ${color} bg-opacity-80 backdrop-blur-sm`}>
            <div className="flex items-center justify-between">
                <div className="text-2xl">{icon}</div>
                <div className="text-right">
                    <div className="text-sm text-gray-300">{title}</div>
                    <div className="text-xl font-bold">
                        {value} {suffix}
                    </div>
                </div>
            </div>
        </div>
    )
}

function CategoryList({title, data}: {
    title: string,
    data: Record<string, number>
}) {
    return (
        <div className="bg-zinc-800 rounded p-4 border border-zinc-700">
            <h3 className="text-white font-semibold mb-3">{title}</h3>
            <ul className="space-y-2">
                {Object.entries(data).map(([key, value]) => (
                    <li key={key} className="flex justify-between text-gray-300 text-sm">
                        <span>{key}</span>
                        <span className="font-bold">{value}</span>
                    </li>
                ))}
                {Object.keys(data).length === 0 && (
                    <li className="text-gray-500 text-sm">No data available</li>
                )}
            </ul>
        </div>
    )
}
