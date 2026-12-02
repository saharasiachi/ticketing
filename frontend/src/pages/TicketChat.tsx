import {useEffect, useRef, useState} from "react"
import axios from "axios"

type Message = {
    id: number
    message: string
    sender_id: number
    is_mine: boolean
    created_at: string
}

type TicketChatProps = {
    ticketId: number
    onUpdate?: () => void
}

export default function TicketChat({ticketId, onUpdate}: TicketChatProps) {
    const [messages, setMessages] = useState<Message[]>([])
    const [loading, setLoading] = useState(true)
    const [input, setInput] = useState("")
    const messagesEndRef = useRef<HTMLDivElement | null>(null)

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({behavior: "smooth"})
    }

    useEffect(() => {
        const fetchMessages = async () => {
            try {
                const res = await axios.get(`http://localhost:8000/tickets/${ticketId}`, {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("access_token")}`,
                    },
                })
                setMessages(res.data.messages)
            } catch (err) {
                console.error("Failed to fetch ticket messages:", err)
            } finally {
                setLoading(false)
                setTimeout(scrollToBottom, 100)
            }
        }

        fetchMessages()
    }, [ticketId])

    const sendMessage = async () => {
        if (!input.trim()) return
        try {
            await axios.post(
                `http://localhost:8000/tickets/${ticketId}/messages`,
                {message: input},
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("access_token")}`,
                    },
                }
            )
            setInput("")
            const res = await axios.get(`http://localhost:8000/tickets/${ticketId}`, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("access_token")}`,
                },
            })
            setMessages(res.data.messages)
            setTimeout(scrollToBottom, 100)
            onUpdate?.()  // ✅ پس از ارسال پیام، جدول تیکت‌ها بروز شود
        } catch (err) {
            console.error("Failed to send message:", err)
        }
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === "Enter" && e.ctrlKey) {
            e.preventDefault()
            sendMessage()
        }
    }

    return (
        <div className="mt-8">
            <div className="h-80 overflow-y-auto bg-zinc-900 border border-zinc-700 rounded p-4 space-y-3">
                {loading ? (
                    <p className="text-gray-400">Loading messages...</p>
                ) : messages.length === 0 ? (
                    <p className="text-gray-400">No messages yet.</p>
                ) : (
                    messages.map((msg) => (
                        <div
                            key={msg.id}
                            className={`max-w-[75%] rounded px-4 py-2 ${
                                msg.is_mine ? "bg-green-600 ml-auto text-white" : "bg-zinc-800 text-gray-200"
                            }`}
                        >
                            <div className="text-sm font-semibold mb-1">
                                {msg.is_mine ? "You" : `User ${msg.sender_id}`}
                            </div>
                            <div className="text-sm whitespace-pre-wrap">{msg.message}</div>
                            <div className="text-xs text-gray-300 mt-1 text-right">
                                {new Date(msg.created_at).toLocaleString()}
                            </div>
                        </div>
                    ))
                )}
                <div ref={messagesEndRef}/>
            </div>

            <div className="mt-4 flex flex-col">
                <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Type your message... (Ctrl + Enter to send)"
                    className="bg-zinc-900 border border-zinc-700 text-white rounded px-3 py-2 resize-none h-24"
                />
                <button
                    onClick={sendMessage}
                    className="self-end mt-2 px-4 py-2 rounded bg-green-600 hover:bg-green-700 text-white text-sm transition"
                >
                    Send
                </button>
            </div>
        </div>
    )
}
