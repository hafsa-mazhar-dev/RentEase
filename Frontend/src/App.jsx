import { useEffect, useState } from "react"
import { Route, Routes, useMatch } from "react-router-dom"
import { getCurrentUser } from "./api/authApi.js"
import ProtectedRoute from "./components/ProtectedRoute.jsx"
import Footer from "./components/layout/Footer.jsx"
import Header from "./components/layout/Header.jsx"
import AdminDashboard from "./pages/AdminDashboard.jsx"
import Auth from "./pages/Auth.jsx"
import Home from "./pages/Home.jsx"
import ListingForm from "./pages/ListingForm.jsx"
import ListingPages from "./pages/ListingPages.jsx"
import MyListings from "./pages/MyListings.jsx"
import StudentDashboard from "./pages/StudentDashboard.jsx"

export default function App() {
  const isStudentPage = useMatch("/student") !== null
  const isOwnerPage = useMatch("/owner/listings/*") !== null
  const isAdminPage = useMatch("/admin") !== null
  const isProtectedPage = isStudentPage || isOwnerPage || isAdminPage
  const [userRole, setUserRole] = useState(null)
  const [verifiedUser, setVerifiedUser] = useState(null)

  // Check the session again when returning to a private page.
  useEffect(() => {
    if (isProtectedPage) {
      return () => setVerifiedUser(null)
    }
  }, [isProtectedPage])

  // ProtectedRoute handles the session check on private pages.
  useEffect(() => {
    if (isProtectedPage || userRole !== null) {
      return
    }

    const controller = new AbortController()

    async function checkSession() {
      try {
        const user = await getCurrentUser(controller.signal)
        if (controller.signal.aborted) {
          return
        }

        if (user === null) {
          setUserRole("guest")
        } else {
          setUserRole(user.role)
        }
      } catch {
        // Public pages still work if the server is unavailable.
      }
    }

    // Let React cancel a repeated development check before it sends a request.
    const timer = setTimeout(checkSession, 0)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [isProtectedPage, userRole])

  function handleLogin(user) {
    setUserRole(user.role)
    setVerifiedUser(user)
  }

  const ownerForm = (
    <ProtectedRoute
      requiredRole="owner"
      user={verifiedUser}
      setUser={setVerifiedUser}
      setUserRole={setUserRole}
    >
      {(hidden) => (
        <ListingForm key={verifiedUser.id} hidden={hidden} setUser={setVerifiedUser} />
      )}
    </ProtectedRoute>
  )

  return (
    <>
      <Header userRole={userRole} />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/auth" element={<Auth onLogin={handleLogin} />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute
              requiredRole="admin"
              user={verifiedUser}
              setUser={setVerifiedUser}
              setUserRole={setUserRole}
            >
              <AdminDashboard key={verifiedUser?.id} setUser={setVerifiedUser} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student"
          element={
            <ProtectedRoute
              requiredRole="student"
              user={verifiedUser}
              setUser={setVerifiedUser}
              setUserRole={setUserRole}
            >
              <StudentDashboard student={verifiedUser} setStudent={setVerifiedUser} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/owner/listings"
          element={
            <ProtectedRoute
              requiredRole="owner"
              user={verifiedUser}
              setUser={setVerifiedUser}
              setUserRole={setUserRole}
            >
              <MyListings key={verifiedUser?.id} setUser={setVerifiedUser} />
            </ProtectedRoute>
          }
        />
        <Route path="/owner/listings/new" element={ownerForm} />
        <Route path="/owner/listings/:id/edit" element={ownerForm} />
        <Route
          path="/listings/:id?"
          element={<ListingPages setUserRole={setUserRole} />}
        />
      </Routes>
      <Footer />
    </>
  )
}
