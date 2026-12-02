import type {ReactNode} from "react"
import {createContext, useContext, useEffect, useState} from "react"
import axios from "axios"
import {getToken} from "../utils/auth"

interface User {
    id: number
    username: string
    is_admin: boolean
}

interface UserContextType {
    user: User | null
    loading: boolean
    setUser: (user: User | null) => void
}


const UserContext = createContext<UserContextType | undefined>(undefined)


export function UserProvider({children}: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const token = getToken()
        if (!token) {
            setLoading(false)
            return
        }

        axios
            .get("http://localhost:8000/auth/me", {
                headers: {Authorization: `Bearer ${token}`}
            })
            .then((res) => {
                setUser(res.data)
            })
            .catch(() => {
                localStorage.removeItem("access_token")
                setUser(null)
            })
            .finally(() => {
                setLoading(false)
            })
    }, [])

    return (
        <UserContext.Provider value={{user, loading, setUser}}>
            {children}
        </UserContext.Provider>
    )
}


export function useUser() {
    const context = useContext(UserContext)
    if (!context) throw new Error("useUser must be used inside <UserProvider>")
    return context
}
