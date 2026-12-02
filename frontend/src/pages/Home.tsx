import {useUser} from "../contexts/UserContext"
import AdminLayout from "../layouts/AdminLayout"

export default function HomePage() {
    const {user, loading} = useUser()

    if (loading) return <div className="text-white p-4">Loading...</div>
    if (!user) return <div className="text-red-400 p-4">User not found.</div>

    if (user.is_admin) {
        return (
            <AdminLayout>
                <h1 className="text-2xl font-bold mb-4">Welcome to TicketChi, {user.username}</h1>
                <p className="text-gray-300">Admin panel overview</p>
            </AdminLayout>
        )
    }

    return (
        <div className="min-h-screen bg-zinc-900 text-white p-6">
            <h1 className="text-2xl font-bold mb-4">Welcome, {user.username}</h1>
            <p className="text-gray-400">You can view and create your support tickets.</p>
        </div>
    )
}
