import type {ReactNode} from "react"
import {createContext, useContext, useState} from "react"

type SidebarContextType = {
    collapsed: boolean
    toggle: () => void
}

const SidebarContext = createContext<SidebarContextType | undefined>(undefined)

export function SidebarProvider({children}: { children: ReactNode }) {
    const [collapsed, setCollapsed] = useState(false)
    const toggle = () => setCollapsed((prev) => !prev)

    return (
        <SidebarContext.Provider value={{collapsed, toggle}}>
            {children}
        </SidebarContext.Provider>
    )
}

export function useSidebar() {
    const context = useContext(SidebarContext)
    if (!context) throw new Error("useSidebar must be used inside SidebarProvider")
    return context
}
