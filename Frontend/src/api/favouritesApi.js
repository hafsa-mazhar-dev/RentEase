function checkResponse(response) {
  if (!response.ok) {
    const error = new Error("Favourites request failed.")
    error.status = response.status
    throw error
  }
}

export async function getSavedListingIds(signal) {
  const response = await fetch("/api/favourites", {
    credentials: "include",
    signal,
  })
  checkResponse(response)

  const ids = await response.json()
  if (!Array.isArray(ids)) {
    throw new Error("Could not load favourites.")
  }
  return ids
}

export async function addFavourite(id) {
  const response = await fetch("/api/favourites/" + encodeURIComponent(id), {
    method: "POST",
    credentials: "include",
  })
  checkResponse(response)
}

export async function removeFavourite(id) {
  const response = await fetch("/api/favourites/" + encodeURIComponent(id), {
    method: "DELETE",
    credentials: "include",
  })
  checkResponse(response)
}
