export async function getPendingListings(signal) {
  const response = await fetch("/api/admin/listings?status=pending", {
    credentials: "include",
    cache: "no-store",
    signal,
  })

  if (!response.ok) {
    const error = new Error("Could not load pending listings.")
    error.status = response.status
    throw error
  }

  const listings = await response.json()
  if (!Array.isArray(listings)) {
    throw new Error("Expected a list of properties.")
  }
  return listings
}

export async function reviewListing(id, decision) {
  const url = "/api/admin/listings/" + encodeURIComponent(id) + "/review"
  return fetch(url, {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(decision),
  })
}
