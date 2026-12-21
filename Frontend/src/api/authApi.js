export async function loginUser(email, password) {
  const response = await fetch("/api/auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify({ email, password }),
  })

  return response
}

export async function logoutUser() {
  const response = await fetch("/api/auth/logout", {
    method: "POST",
    credentials: "include",
  })

  if (!response.ok) {
    throw new Error("Could not log out.")
  }
}

export async function getCurrentUser(signal) {
  const response = await fetch("/api/auth/me", {
    method: "GET",
    credentials: "include",
    signal,
  })

  // Only a 401 means the session is missing or expired.
  if (response.status === 401) {
    return null
  }

  if (!response.ok) {
    throw new Error("Could not load the signed-in user.")
  }

  const user = await response.json()
  return user
}
