import {Link, useLocation} from "react-router-dom"
import {ChevronLeft, GaugeCircle, HeartPlus, Menu, Shapes} from "lucide-react"
import {useState} from "react"

const menu = [
    {
        label: "Dashboard",
        path: "/admin/dashboard/",
        icon: GaugeCircle
    },
    {
        label: "Tickets",
        path: "/admin/tickets/",
        icon: HeartPlus
    },
    {
        label: "Categories",
        path: "/admin/categories",
        icon: Shapes
    }
]

export default function AdminSidebar() {
    const [collapsed, setCollapsed] = useState(false)
    const location = useLocation()

    return (
        <aside
            className={`h-screen bg-zinc-950 border-r border-zinc-800 z-10 shadow-md transition-all duration-300 ${
                collapsed ? "w-16" : "w-60"
            } fixed left-0 top-0`}
        >
            <div className="flex items-center justify-between p-4 border-b border-zinc-800">
                {!collapsed && (
                    <h2 className="text-white text-lg font-bold tracking-wide">Admin</h2>
                )}
                <button
                    onClick={() => setCollapsed(!collapsed)}
                    className="text-zinc-400 hover:text-white transition"
                >
                    {collapsed ? <Menu size={20}/> : <ChevronLeft size={20}/>}
                </button>
            </div>

            <nav className="p-3 flex flex-col gap-2">
                {menu.map(({label, path, icon: Icon}) => {
                    const isActive = location.pathname === path
                    return (
                        <Link
                            key={path}
                            to={path}
                            className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors outline-none focus:outline-none focus:ring-0 focus:ring-transparent ${
                                isActive
                                    ? "bg-zinc-800 text-white font-semibold"
                                    : "text-zinc-400 hover:bg-zinc-800 hover:text-white"
                            }`}
                        >
                            <Icon size={18}/>
                            {!collapsed && <span>{label}</span>}
                        </Link>
                    )
                })}
            </nav>
        </aside>
    )
}
