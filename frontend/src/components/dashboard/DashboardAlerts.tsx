import {useEffect, useState} from "react"
import axios from "axios"
import {CheckCircle, RotateCcw, Timer, UserX,} from "lucide-react"

type SlaStats = {
    sla_under_60min_percent: number
    one_touch_resolution_percent: number
    closed_without_admin_reply_percent: number
    reopened_percent: number
}

const INDICATORS = [
    {
        key: "sla_under_60min_percent",
        label: "Responses < 60min",
        icon: <Timer className="text-blue-400" size={24}/>,
        color: "bg-blue-900 border-blue-600",
        bar: "bg-blue-400",
        good: true,
        threshold: 70,
    },
    {
        key: "one_touch_resolution_percent",
        label: "One-Touch Resolutions",
        icon: <CheckCircle className="text-emerald-400" size={24}/>,
        color: "bg-emerald-900 border-emerald-600",
        bar: "bg-emerald-400",
        good: true,
        threshold: 50,
    },
    {
        key: "closed_without_admin_reply_percent",
        label: "Closed w/o Admin Reply",
        icon: <UserX className="text-red-400" size={24}/>,
        color: "bg-red-900 border-red-600",
        bar: "bg-red-400",
        good: false,
        threshold: 20,
    },
    {
        key: "reopened_percent",
        label: "Reopened Tickets",
        icon: <RotateCcw className="text-orange-400" size={24}/>,
        color: "bg-orange-900 border-orange-600",
        bar: "bg-orange-400",
        good: false,
        threshold: 15,
    },
]

export default function DashboardSla() {
    const [sla, setSla] = useState<SlaStats | null>(null)

    useEffect(() => {
        axios
            .get("http://localhost:8000/dashboard/sla", {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("access_token")}`,
                },
            })
            .then((res) => setSla(res.data))
            .catch(console.error)
    }, [])

    if (!sla) return <p className="text-gray-400">Loading SLA metrics...</p>

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {INDICATORS.map((item) => {
                const value = sla[item.key as keyof SlaStats]
                const isGood = item.good ? value >= item.threshold : value <= item.threshold
                return (
                    <div
                        key={item.key}
                        className={`relative p-5 rounded border shadow transition-all duration-300 hover:shadow-lg ${item.color}`}
                    >
                        <div className="flex items-center gap-3 mb-3">
                            <div>{item.icon}</div>
                            <div>
                                <p className="text-gray-300 text-sm">{item.label}</p>
                                <p className={`text-2xl font-bold ${isGood ? "text-green-400" : "text-yellow-400"}`}>
                                    {value}%
                                </p>
                            </div>
                        </div>
                        <div className="h-3 bg-zinc-700 rounded overflow-hidden mt-2">
                            <div
                                className={`h-3 ${item.bar}`}
                                style={{width: `${Math.min(value, 100)}%`}}
                            />
                        </div>
                        <div className="text-xs text-gray-400 mt-2 text-right italic">
                            Target: {item.good ? "≥" : "≤"} {item.threshold}%
                        </div>
                    </div>
                )
            })}
        </div>
    )
}
