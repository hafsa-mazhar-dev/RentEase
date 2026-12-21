// The server uses the session cookie to find this owner's properties.
export async function getMyListings(signal) {
  const response = await fetch("/api/listings/mine", {
    credentials: "include",
    cache: "no-store",
    signal,
  })

  if (!response.ok) {
    const error = new Error("Could not load your listings.")
    error.status = response.status
    throw error
  }

  const listings = await response.json()
  if (!Array.isArray(listings)) {
    throw new Error("Expected a list of properties.")
  }

  return listings
}

export async function createListing(listing) {
  const response = await fetch("/api/listings", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(listing),
  })

  return response
}

export async function updateListing(id, listing) {
  const response = await fetch("/api/listings/" + encodeURIComponent(id), {
    method: "PUT",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(listing),
  })

  return response
}

export async function deleteListing(id) {
  const response = await fetch("/api/listings/" + encodeURIComponent(id), {
    method: "DELETE",
    credentials: "include",
  })

  return response
}
