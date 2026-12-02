import {useEffect, useState} from "react"
import DashboardOverview from "../components/dashboard/DashboardOverview"
import DashboardPerformance from "../components/dashboard/DashboardPerformance"
import DashboardTraffic from "../components/dashboard/DashboardTraffic"
import DashboardUsers from "../components/dashboard/DashboardUsers"
import DashboardAlerts from "../components/dashboard/DashboardAlerts"

const TABS = ["Overview", "Performance", "Traffic", "Users", "Alerts"]

export default function AdminDashboardPage() {
    const [tab, setTab] = useState("Overview")
    const [live, setLive] = useState(true)
    const [refreshKey, setRefreshKey] = useState(0)
    const [lastUpdate, setLastUpdate] = useState<string | null>(null)

    useEffect(() => {
        const updateTimestamp = () => {
            const now = new Date()
            const formatted = now.toLocaleTimeString()
            setLastUpdate(formatted)
        }

        if (!live) return
        const interval = setInterval(() => {
            setRefreshKey(k => k + 1)
            updateTimestamp()
        }, 30000)

        updateTimestamp()
        return () => clearInterval(interval)
    }, [live])

    const manualRefresh = () => {
        setRefreshKey(k => k + 1)
        const now = new Date()
        const formatted = now.toLocaleTimeString()
        setLastUpdate(formatted)
    }

    const renderTab = () => {
        switch (tab) {
            case "Overview":
                return <DashboardOverview key={refreshKey}/>
            case "Performance":
                return <DashboardPerformance key={refreshKey}/>
            case "Traffic":
                return <DashboardTraffic key={refreshKey}/>
            case "Users":
                return <DashboardUsers key={refreshKey}/>
            case "Alerts":
                return <DashboardAlerts key={refreshKey}/>
        }
    }

    return (
        <div className="p-6">
            {/* Header */}
            <div className="flex justify-between items-center mb-4">
                <div>
                    <h1 className="text-2xl font-bold">📍 Admin Dashboard</h1>
                    <p className="text-sm text-gray-400">
                        Last updated: {lastUpdate ?? "Loading..."}
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 text-sm">
                        <div className={`w-2 h-2 rounded-full animate-pulse ${live ? "bg-green-400" : "bg-zinc-600"}`}/>
                        <span className="text-gray-300">{live ? "Live" : "Paused"}</span>
                    </div>
                    <button
                        onClick={() => setLive(l => !l)}
                        className={`px-3 py-1 text-sm rounded ${
                            live ? "bg-green-600 hover:bg-green-700" : "bg-zinc-700 hover:bg-zinc-600"
                        } text-white`}
                    >
                        {live ? "⏸ Pause" : "▶️ Resume"}
                    </button>
                    <button
                        onClick={manualRefresh}
                        className="px-3 py-1 text-sm rounded bg-blue-700 hover:bg-blue-800 text-white"
                    >
                        🔁 Refresh
                    </button>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-6 border-b border-zinc-700">
                {TABS.map(t => (
                    <button
                        key={t}
                        onClick={() => setTab(t)}
                        className={`px-4 py-2 text-sm border-b-2 transition ${
                            tab === t ? "border-green-500 text-white font-bold" : "border-transparent text-gray-400"
                        }`}
                    >
                        {t}
                    </button>
                ))}
            </div>

            {/* Tab content */}
            <div className="animate-fadeIn">{renderTab()}</div>
        </div>
    )
}
