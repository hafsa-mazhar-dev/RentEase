import { useEffect, useState } from "react"
import { Navigate } from "react-router-dom"
import { getCurrentUser } from "../api/authApi.js"

export default function ProtectedRoute({ children, requiredRole, user, setUser, setUserRole }) {
  const [status, setStatus] = useState("idle")
  const [verifiedId, setVerifiedId] = useState(user?.id)

  // Another tab may change accounts while this page is in the background.
  useEffect(() => {
    function checkOnReturn() {
      setStatus(document.hidden ? "hidden" : "checking")
    }

    document.addEventListener("visibilitychange", checkOnReturn)
    window.addEventListener("focus", checkOnReturn)
    return () => {
      document.removeEventListener("visibilitychange", checkOnReturn)
      window.removeEventListener("focus", checkOnReturn)
    }
  }, [])

  useEffect(() => {
    const needsUser = status === "idle" && user === null
    if (!needsUser && status !== "checking") {
      return
    }

    const controller = new AbortController()

    async function checkSession() {
      try {
        const currentUser = await getCurrentUser(controller.signal)
        if (controller.signal.aborted) {
          return
        }

        if (currentUser === null) {
          setUser(null)
          setUserRole("guest")
          setStatus("signedOut")
          return
        }

        setUserRole(currentUser.role)
        if (currentUser.role !== requiredRole) {
          setUser(null)
          setStatus("wrongRole")
        } else if (needsUser && currentUser.id === verifiedId) {
          // Avoid retrying forever if the same account was denied access.
          setStatus("error")
        } else {
          setVerifiedId(currentUser.id)
          setUser(currentUser)
          setStatus("idle")
        }
      } catch {
        if (!controller.signal.aborted) {
          setStatus("error")
        }
      }
    }

    const timer = setTimeout(checkSession, 0)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [status, user, verifiedId, requiredRole, setUser, setUserRole])

  if (status === "signedOut") {
    return <Navigate to="/auth" replace />
  }
  if (status === "wrongRole" || (user && user.role !== requiredRole)) {
    return <Navigate to="/" replace />
  }

  const ready = user !== null && status === "idle"
  // Forms stay mounted but hidden during a check, so their inputs survive.
  let page = ready && children
  if (user && typeof children === "function") {
    page = children(!ready)
  }

  return (
    <>
      {page}
      {!ready && (status === "error" ? (
        <main>
          <p role="alert">Could not check your session. Please try again.</p>
          <button type="button" onClick={() => setStatus("checking")}>Retry</button>
        </main>
      ) : (
        <main role="status">Checking your session...</main>
      ))}
    </>
  )
}
