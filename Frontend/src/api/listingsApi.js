async function loadListings(signal) {
  const response = await fetch("/api/listings", { signal })
  if (!response.ok) throw new Error("Could not load listings")

  const listings = await response.json()
  if (!Array.isArray(listings)) throw new Error("Expected an array of listings")

  return listings
}

export async function getListingById(id, signal) {
  const response = await fetch(`/api/listings/${encodeURIComponent(id)}`, { signal })
  if (response.status === 404) return null
  if (!response.ok) throw new Error("Could not load listing")

  return response.json()
}

export async function getListings({ location, propertyType, maxRent, availableOnly, sort }, signal) {
  const listings = await loadListings(signal)
  const locationQuery = (location ?? "").trim().toLowerCase()
  const type = (propertyType ?? "").trim()
  const budget = String(maxRent ?? "").trim()
  const rentLimit = budget === "" ? Infinity : Number(budget)

  const filteredListings = listings.filter((listing) => {
    if (availableOnly && listing.available === 0) {
      return false
    }

    const matchesLocation = [listing.city, listing.area, listing.university].some(
      (place) => place.toLowerCase().includes(locationQuery)
    )
    return matchesLocation && (!type || listing.type === type) && listing.rent <= rentLimit
  })

  if (sort === "rent-asc") {
    filteredListings.sort((firstListing, secondListing) => {
      return firstListing.rent - secondListing.rent
    })
  }

  if (sort === "rent-desc") {
    filteredListings.sort((firstListing, secondListing) => {
      return secondListing.rent - firstListing.rent
    })
  }

  return filteredListings
}
