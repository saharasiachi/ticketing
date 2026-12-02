import './App.css'
import {BrowserRouter as Router, Navigate, Route, Routes, useLocation} from "react-router-dom"
import LoginPage from "./pages/Login"
import HomePage from "./pages/Home"
import {isAuthenticated, useAuthGuard} from "./utils/auth"
import type {ReactNode} from "react"
import {SidebarProvider} from "./contexts/SidebarContext"
import AdminTicketsPage from "./pages/AdminTickets"
import AdminLayout from "./layouts/AdminLayout.tsx";
import AdminCategoriesPage from "./pages/AdminCategories"
import AdminDashboard from "./pages/AdminDashboard.tsx";

function ProtectedRoute({children}: { children: ReactNode }) {
    const {checked, valid} = useAuthGuard()
    const location = useLocation()

    if (!checked) {
        return <div className="text-white text-center p-4">Loading...</div>
    }

    if (!valid) {
        return <Navigate to="/login" state={{from: location}} replace/>
    }

    return <>{children}</>
}

function GuestRoute({children}: { children: ReactNode }) {
    const auth = isAuthenticated()
    if (auth) {
        return <Navigate to="/" replace/>
    }
    return <>{children}</>
}

export default function App() {
    return (
        <Router>
            <SidebarProvider>
                <Routes>
                    <Route
                        path="/"
                        element={
                            <ProtectedRoute>
                                <HomePage/>
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/login"
                        element={
                            <GuestRoute>
                                <LoginPage/>
                            </GuestRoute>
                        }
                    />
                    <Route
                        path="/admin/tickets"
                        element={
                            <ProtectedRoute>
                                <AdminLayout>
                                    <AdminTicketsPage/>
                                </AdminLayout>
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/admin/categories"
                        element={
                            <ProtectedRoute>
                                <AdminLayout>
                                    <AdminCategoriesPage/>
                                </AdminLayout>
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/admin/dashboard"
                        element={
                            <ProtectedRoute>
                                <AdminLayout>
                                    <AdminDashboard/>
                                </AdminLayout>
                            </ProtectedRoute>
                        }
                    />
                </Routes>
            </SidebarProvider>
        </Router>
    )
}
