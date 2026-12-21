import { useState } from "react"
import { Link } from "react-router-dom"
import { logoutUser } from "../../api/authApi.js"
import "../../styles/header.css"

export default function Header({ userRole }) {
  const isSignedIn = userRole === "student" || userRole === "owner" || userRole === "admin"
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [logoutError, setLogoutError] = useState("")

  async function handleLogout() {
    setIsLoggingOut(true)
    setLogoutError("")

    try {
      await logoutUser()
      // Reload to clear the signed-in user's data.
      window.location.replace("/auth")
    } catch {
      setLogoutError("Could not log out. Please try again.")
      setIsLoggingOut(false)
    }
  }

  return (
    <header className="site-header">
      <Link className="site-header-brand" to="/">RentEase</Link>
      <nav className="site-header-nav" aria-label="Main navigation">
        <Link to="/listings">Find a place</Link>
        {userRole === "student" && <Link to="/student">Dashboard</Link>}
        {userRole === "owner" && <Link to="/owner/listings">My Listings</Link>}
        {userRole === "admin" && <Link to="/admin">Admin Panel</Link>}
        {isSignedIn ? (
          <button type="button" onClick={handleLogout} disabled={isLoggingOut}>
            Log out
          </button>
        ) : (
          <Link to="/auth">Log in</Link>
        )}
      </nav>
      {logoutError && <p role="alert">{logoutError}</p>}
    </header>
  )
}
