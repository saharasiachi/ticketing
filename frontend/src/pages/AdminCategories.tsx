import {useEffect, useState} from "react"
import axios from "axios"

type Category = {
    id: number
    name: string
}

export default function AdminCategoriesPage() {
    const [categories, setCategories] = useState<Category[]>([])
    const [name, setName] = useState("")
    const [editingId, setEditingId] = useState<number | null>(null)
    const [loading, setLoading] = useState(false)
    const [total, setTotal] = useState(0)
    const [page, setPage] = useState(1)
    const limit = 10
    const offset = (page - 1) * limit

    const fetchCategories = async () => {
        try {
            const res = await axios.get("http://localhost:8000/categories", {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("access_token")}`
                },
                params: {limit, offset}
            })
            setCategories(res.data.items)
            setTotal(res.data.total)
        } catch (err) {
            console.error("Failed to fetch categories:", err)
        }
    }

    useEffect(() => {
        fetchCategories()
    }, [page])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!name.trim()) return
        setLoading(true)

        try {
            if (editingId !== null) {
                await axios.put(
                    `http://localhost:8000/categories/${editingId}`,
                    {name},
                    {
                        headers: {
                            Authorization: `Bearer ${localStorage.getItem("access_token")}`
                        }
                    }
                )
            } else {
                await axios.post(
                    "http://localhost:8000/categories",
                    {name},
                    {
                        headers: {
                            Authorization: `Bearer ${localStorage.getItem("access_token")}`
                        }
                    }
                )
            }

            setName("")
            setEditingId(null)
            await fetchCategories()
        } catch (err) {
            console.error("Failed to save category:", err)
        } finally {
            setLoading(false)
        }
    }

    const handleEdit = (cat: Category) => {
        setName(cat.name)
        setEditingId(cat.id)
    }

    const handleDelete = async (id: number) => {
        if (!confirm("Are you sure you want to delete this category?")) return

        try {
            await axios.delete(`http://localhost:8000/categories/${id}`, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("access_token")}`
                }
            })
            await fetchCategories()
        } catch (err) {
            console.error("Failed to delete category:", err)
        }
    }

    const totalPages = Math.ceil(total / limit)

    return (
        <div>
            <h1 className="text-2xl font-bold mb-4">Ticket Categories</h1>

            {/* Form */}
            <form onSubmit={handleSubmit} className="flex gap-2 mb-6">
                <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Category name"
                    className="px-3 py-2 rounded bg-zinc-900 border border-zinc-700 text-white"
                    required
                />
                <button
                    type="submit"
                    disabled={loading}
                    className="px-4 py-2 rounded bg-green-600 hover:bg-green-700 text-white"
                >
                    {editingId !== null ? (loading ? "Updating..." : "Update") : (loading ? "Adding..." : "Add")}
                </button>
                {editingId !== null && (
                    <button
                        type="button"
                        onClick={() => {
                            setEditingId(null)
                            setName("")
                        }}
                        className="px-4 py-2 rounded bg-zinc-600 hover:bg-zinc-700 text-white"
                    >
                        Cancel
                    </button>
                )}
            </form>

            {/* Table */}
            <div className="rounded border border-zinc-700 overflow-hidden">
                <table className="w-full text-sm text-left text-gray-300">
                    <thead className="bg-zinc-900">
                    <tr>
                        <th className="px-4 py-2">ID</th>
                        <th className="px-4 py-2">Name</th>
                        <th className="px-4 py-2">Actions</th>
                    </tr>
                    </thead>
                    <tbody>
                    {categories.map(cat => (
                        <tr key={cat.id} className="border-t border-zinc-700">
                            <td className="px-4 py-2">{cat.id}</td>
                            <td className="px-4 py-2">{cat.name}</td>
                            <td className="px-4 py-2 space-x-2">
                                <button
                                    onClick={() => handleEdit(cat)}
                                    className="text-blue-400 hover:underline"
                                >
                                    Edit
                                </button>
                                <button
                                    onClick={() => handleDelete(cat.id)}
                                    className="text-red-400 hover:underline"
                                >
                                    Delete
                                </button>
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
        </div>
    )
}
