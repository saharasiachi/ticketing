import {useSidebar} from "../contexts/SidebarContext"
import AdminSidebar from "../components/AdminSidebar"
import type {ReactNode} from "react"

export default function AdminLayout({children}: { children: ReactNode }) {
    const {collapsed} = useSidebar()
    const margin = collapsed ? "ml-16" : "ml-60"

    return (
        <div className="min-h-screen bg-zinc-900 text-white">
            <AdminSidebar/>
            <main className={`transition-all duration-300 ${margin} p-6`}>
                {children}
            </main>
        </div>
    )
}
