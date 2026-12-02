import {useEffect, useState} from "react"
import axios from "axios"

export function getToken(): string | null {
    return localStorage.getItem("access_token")
}

export function isAuthenticated(): boolean {
    return !!getToken()
}

export function useAuthGuard() {
    const [checked, setChecked] = useState(false)
    const [valid, setValid] = useState(false)

    useEffect(() => {
        const token = getToken()
        if (!token) {
            setChecked(true)
            setValid(false)
            return
        }

        axios
            .get("http://localhost:8000/auth/me", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })
            .then(() => {
                setValid(true)
            })
            .catch(() => {
                localStorage.removeItem("access_token")
                setValid(false)
            })
            .finally(() => {
                setChecked(true)
            })
    }, [])

    return {checked, valid}
}
