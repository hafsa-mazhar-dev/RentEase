import { useState } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { loginUser, getCurrentUser } from "../api/authApi.js"
import "../styles/auth.css"

export default function Auth({ onLogin }) {
  const navigate = useNavigate()
  const location = useLocation()
  let initialMessage = ""
  if (location.state && location.state.sessionExpired) {
    initialMessage = "Your session expired. Please sign in again."
  }

  const [activeForm, setActiveForm] = useState("signIn")
  const [message, setMessage] = useState(initialMessage)
  const [isSubmitting, setIsSubmitting] = useState(false)

  function switchForm(nextForm) {
    if (activeForm !== nextForm) {
      setActiveForm(nextForm)
      setMessage("")
    }
  }

  async function handleSignIn(event) {
    event.preventDefault()

    if (isSubmitting) {
      return
    }

    const form = event.currentTarget
    const fields = new FormData(form)
    const email = fields.get("email")
    const password = fields.get("password")

    setIsSubmitting(true)
    setMessage("")

    const failureMessage = "Could not sign in. Please try again."

    try {
      const response = await loginUser(email, password)

      // The user may have switched to the signup form while waiting.
      if (!form.isConnected) {
        return
      }

      if (response.status === 400) {
        setMessage("Please enter your email and password.")
        return
      }

      if (response.status === 401) {
        setMessage("Invalid email or password")
        return
      }

      if (!response.ok) {
        setMessage(failureMessage)
        return
      }

      // The session tells us which account signed in.
      const user = await getCurrentUser()
      if (!form.isConnected) {
        return
      }

      if (user === null) {
        setMessage(failureMessage)
        return
      }

      onLogin(user)

      if (user.role === "student") {
        navigate("/student")
      } else if (user.role === "owner") {
        navigate("/owner/listings")
      } else if (user.role === "admin") {
        navigate("/admin")
      } else {
        setMessage(failureMessage)
      }
    } catch {
      if (form.isConnected) {
        setMessage(failureMessage)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleSignUp(event) {
    event.preventDefault()

    if (isSubmitting) return

    const form = event.currentTarget
    const fields = new FormData(form)
    const account = {
      fullName: fields.get("fullName"),
      email: fields.get("email"),
      phone: fields.get("phone"),
      role: fields.get("role"),
      password: fields.get("password"),
    }

    setIsSubmitting(true)
    setMessage("")
    const failureMessage = "Could not create account. Please try again."
    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(account),
      })

      let resultMessage = failureMessage
      if (response.status === 201) {
        form.reset()
        resultMessage = "Account created successfully"
      } else if (response.status === 400 || response.status === 409) {
        const result = await response.json()
        resultMessage = result.message || failureMessage
      }
      if (form.isConnected) setMessage(resultMessage)
    } catch {
      if (form.isConnected) setMessage(failureMessage)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-intro">
        <p className="intro-label">YOUR NEXT CHAPTER STARTS HERE</p>
        <h1>
          A room to land.<br />
          Room to belong.
        </h1>
        <p className="intro-text">
          Find a little more than a place near campus.<br />
          Find the space for your next chapter.
        </p>
        <figure>
          <img
            src="/auth-room.jpg"
            alt="Sunlit bedroom with a bed and desk"
            width="624"
            height="504"
          />
          <figcaption>A little closer to campus. A little closer to home.</figcaption>
        </figure>
      </section>
      <section className="auth-panel">
        <div className="auth-switch">
          <button type="button" aria-pressed={activeForm === "signIn"} onClick={() => switchForm("signIn")}>
            Sign in
          </button>
          <button type="button" aria-pressed={activeForm === "signUp"} onClick={() => switchForm("signUp")}>
            Create account
          </button>
        </div>

        {activeForm === "signIn" && (
          <>
            <h2>Login</h2>
            <form onSubmit={handleSignIn}>
              <div>
                <label htmlFor="email">Email</label>
                <input id="email" name="email" type="email" autoComplete="username" required />
              </div>
              <div>
                <label htmlFor="password">Password</label>
                <input id="password" name="password" type="password" autoComplete="current-password" required />
              </div>
              <button type="submit" disabled={isSubmitting}>Login</button>
            </form>
          </>
        )}

        {activeForm === "signUp" && (
          <>
            <h2 className="signup-heading">Make yourself at home.</h2>
            <form onSubmit={handleSignUp}>
              <fieldset className="role-options">
                <legend>I’m joining as</legend>
                <label>
                  <input type="radio" name="role" value="student" defaultChecked />
                  Student
                </label>
                <label>
                  <input type="radio" name="role" value="owner" />
                  Owner
                </label>
              </fieldset>
              <div>
                <label htmlFor="fullName">Full name</label>
                <input id="fullName" name="fullName" type="text" autoComplete="name" required />
              </div>
              <div>
                <label htmlFor="signupEmail">Email address</label>
                <input id="signupEmail" name="email" type="email" autoComplete="email" required />
              </div>
              <div>
                <label htmlFor="phone">Phone number</label>
                <input id="phone" name="phone" type="tel" autoComplete="tel" required />
              </div>
              <div>
                <label htmlFor="signupPassword">Password</label>
                <input id="signupPassword" name="password" type="password" autoComplete="new-password" required />
              </div>
              <button type="submit" disabled={isSubmitting}>Create account</button>
            </form>
          </>
        )}

        <p role="status">{message}</p>
      </section>
    </main>
  )
}
