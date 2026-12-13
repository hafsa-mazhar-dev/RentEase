import { useState } from "react"
import "../styles/auth.css"

export default function Auth() {
  const [activeForm, setActiveForm] = useState("signIn")
  const [message, setMessage] = useState("")

  function switchForm(nextForm) {
    if (activeForm !== nextForm) {
      setActiveForm(nextForm)
      setMessage("")
    }
  }

  function handleSubmit(event) {
    event.preventDefault()

    if (activeForm === "signIn") {
      setMessage("Login preview only. No sign-in request has been sent.")
    } else {
      setMessage("Signup preview only. No account has been created.")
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
            <form onSubmit={handleSubmit}>
              <div>
                <label htmlFor="email">Email</label>
                <input id="email" name="email" type="email" autoComplete="username" required />
              </div>
              <div>
                <label htmlFor="password">Password</label>
                <input id="password" name="password" type="password" autoComplete="current-password" required />
              </div>
              <button type="submit">Login</button>
            </form>
          </>
        )}

        {activeForm === "signUp" && (
          <>
            <h2 className="signup-heading">Make yourself at home.</h2>
            <form onSubmit={handleSubmit}>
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
              <button type="submit">Create account</button>
            </form>
          </>
        )}

        <p role="status">{message}</p>
      </section>
    </main>
  )
}
