import {useEffect, useState} from "react"
import axios from "axios"
import TicketChat from "./TicketChat.tsx";

type Ticket = {
    id: number
    title: string
    status: "open" | "closed"
    priority: "low" | "medium" | "high" | "urgent"
    waiting_for: "user" | "admin"
    category: { id: number, name: string } | null
    created_at: string
    updated_at: string
}

const PRIORITY_COLORS: Record<Ticket["priority"], string> = {
    low: "bg-green-600",
    medium: "bg-yellow-500",
    high: "bg-orange-500",
    urgent: "bg-red-600"
}

export default function AdminTicketsPage() {
    const [tickets, setTickets] = useState<Ticket[]>([])
    const [total, setTotal] = useState(0)
    const [page, setPage] = useState(1)
    const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null)
    const [loading, setLoading] = useState(true)
    const [statusFilter, setStatusFilter] = useState("")
    const [priorityFilter, setPriorityFilter] = useState("")

    const limit = 10
    const offset = (page - 1) * limit

    const fetchTickets = async () => {
        setLoading(true)
        try {
            const res = await axios.get("http://localhost:8000/tickets", {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("access_token")}`
                },
                params: {
                    limit,
                    offset,
                    ...(statusFilter && {status: statusFilter}),
                    ...(priorityFilter && {priority: priorityFilter})
                }
            })
            setTickets(res.data.items)
            setTotal(res.data.total)
        } catch (err) {
            console.error("Failed to fetch tickets:", err)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchTickets()
    }, [page, statusFilter, priorityFilter])

    const handleCloseTicket = async (ticketId: number) => {
        if (!confirm("Are you sure you want to close this ticket?")) return
        try {
            await axios.put(`http://localhost:8000/tickets/${ticketId}/close`, {}, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("access_token")}`
                }
            })
            setTickets(prev =>
                prev.map(t =>
                    t.id === ticketId ? {...t, status: "closed"} : t
                )
            )
        } catch (err) {
            console.error("Failed to close ticket:", err)
            alert("Error closing ticket")
        }
    }

    const handleTicketUpdated = () => {
        fetchTickets()
    }

    const totalPages = Math.ceil(total / limit)

    return (
        <div>
            <h1 className="text-2xl font-bold mb-4">Tickets</h1>

            {/* Filters */}
            <div className="flex gap-4 mb-4">
                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="bg-zinc-800 border border-zinc-600 text-white px-3 py-1 rounded"
                >
                    <option value="">All Statuses</option>
                    <option value="open">Open</option>
                    <option value="closed">Closed</option>
                </select>
                <select
                    value={priorityFilter}
                    onChange={(e) => setPriorityFilter(e.target.value)}
                    className="bg-zinc-800 border border-zinc-600 text-white px-3 py-1 rounded"
                >
                    <option value="">All Priorities</option>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                </select>
            </div>

            {/* Table */}
            <div className="overflow-x-auto rounded border border-zinc-700">
                <table className="w-full text-sm text-left text-gray-400">
                    <thead className="bg-zinc-900 text-gray-300">
                    <tr>
                        <th className="px-4 py-2">ID</th>
                        <th className="px-4 py-2">Title</th>
                        <th className="px-4 py-2">Status</th>
                        <th className="px-4 py-2">Priority</th>
                        <th className="px-4 py-2">Waiting</th>
                        <th className="px-4 py-2">Category</th>
                        <th className="px-4 py-2">Created</th>
                        <th className="px-4 py-2">Updated</th>
                        <th className="px-4 py-2">Action</th>
                    </tr>
                    </thead>
                    <tbody>
                    {loading ? (
                        <tr>
                            <td colSpan={9} className="text-center py-6">Loading...</td>
                        </tr>
                    ) : tickets.map(ticket => (
                        <tr
                            key={ticket.id}
                            onClick={() => setSelectedTicket(ticket)}
                            className={`border-t border-zinc-700 hover:bg-zinc-800 cursor-pointer ${ticket.status === "closed" ? "opacity-50" : ""}`}
                        >
                            <td className="px-4 py-2">{ticket.id}</td>
                            <td className="px-4 py-2">{ticket.title}</td>
                            <td className="px-4 py-2 capitalize">
                                <span
                                    className={`px-2 py-1 rounded text-xs ${ticket.status === "closed" ? "bg-zinc-700 text-gray-400" : "bg-blue-700 text-white"}`}>
                                    {ticket.status}
                                </span>
                            </td>
                            <td className="px-4 py-2">
                                <span
                                    className={`text-white text-xs px-2 py-1 rounded ${PRIORITY_COLORS[ticket.priority]}`}>
                                    {ticket.priority}
                                </span>
                            </td>
                            <td className="px-4 py-2">{ticket.waiting_for}</td>
                            <td className="px-4 py-2">{ticket.category?.name || "-"}</td>
                            <td className="px-4 py-2">{new Date(ticket.created_at).toLocaleDateString()}</td>
                            <td className="px-4 py-2">{new Date(ticket.updated_at).toLocaleDateString()}</td>
                            <td className="px-4 py-2">
                                {ticket.status !== "closed" && (
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation()
                                            handleCloseTicket(ticket.id)
                                        }}
                                        className="text-xs px-2 py-1 bg-red-600 hover:bg-red-700 text-white rounded"
                                    >
                                        Close
                                    </button>
                                )}
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            <div className="flex justify-between items-center mt-4">
                <p className="text-sm text-gray-400">Page {page} of {totalPages}</p>
                <div className="space-x-2">
                    <button
                        disabled={page <= 1}
                        onClick={() => setPage(p => p - 1)}
                        className="px-3 py-1 rounded bg-zinc-800 text-gray-200 border border-zinc-600 disabled:opacity-40"
                    >
                        Prev
                    </button>
                    <button
                        disabled={page >= totalPages}
                        onClick={() => setPage(p => p + 1)}
                        className="px-3 py-1 rounded bg-zinc-800 text-gray-200 border border-zinc-600 disabled:opacity-40"
                    >
                        Next
                    </button>
                </div>
            </div>

            {/* Ticket Chat */}
            {selectedTicket && (
                <div className="mt-6">
                    <div className="mt-10 border-t border-zinc-700 pt-6 flex justify-between items-center mb-2">
                        <h2 className="text-xl font-bold mb-2">Ticket #{selectedTicket.id} Chat</h2>
                        <button
                            onClick={() => setSelectedTicket(null)}
                            className="text-sm text-red-400 hover:text-red-600 transition"
                        >
                            ✖ Close
                        </button>
                    </div>
                    <TicketChat ticketId={selectedTicket.id} onUpdate={handleTicketUpdated}/>
                </div>
            )}
        </div>
    )
}
