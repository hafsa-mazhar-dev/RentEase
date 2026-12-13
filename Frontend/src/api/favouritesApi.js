const storageKey = "rentease-saved-listings"

export function getSavedListingIds() {
  try {
    const storedList = localStorage.getItem(storageKey)
    if (storedList === null) return []

    const savedIds = JSON.parse(storedList)
    if (Array.isArray(savedIds)) return savedIds
  } catch {
    return []
  }

  return []
}

export function toggleSavedListing(id) {
  const savedIds = getSavedListingIds()
  let updatedIds

  if (savedIds.includes(id)) {
    updatedIds = savedIds.filter((savedId) => savedId !== id)
  } else {
    updatedIds = [...savedIds, id]
  }

  localStorage.setItem(storageKey, JSON.stringify(updatedIds))
  return updatedIds
}
