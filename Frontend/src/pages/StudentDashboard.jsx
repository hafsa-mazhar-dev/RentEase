import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { getSavedListingIds } from "../api/favouritesApi.js"
import { getListings } from "../api/listingsApi.js"
import "../styles/student-dashboard.css"

function SavedPlaces() {
  const [savedListings, setSavedListings] = useState(null)
  const [loadFailed, setLoadFailed] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    async function loadSavedPlaces() {
      try {
        const listings = await getListings({}, controller.signal)
        const savedIds = getSavedListingIds()
        if (!controller.signal.aborted) {
          setSavedListings(listings.filter((listing) => savedIds.includes(listing.id)))
        }
      } catch {
        if (!controller.signal.aborted) setLoadFailed(true)
      }
    }

    loadSavedPlaces()
    return () => controller.abort()
  }, [])

  if (loadFailed) return <p role="alert">Could not load saved places.</p>
  if (savedListings === null) return <p>Loading saved places…</p>
  if (savedListings.length === 0) return <p>No saved places yet.</p>

  return (
    <ul className="saved-list">
      {savedListings.map((listing) => (
        <li key={listing.id} className="saved-card">
          {listing.image && <img src={listing.image} alt={listing.title} />}
          <div>
            <h3>
              <Link to={`/listings/${encodeURIComponent(listing.id)}`}>{listing.title}</Link>
            </h3>
            <p>{listing.area}, {listing.city}</p>
            <p className="saved-rent">PKR {listing.rent.toLocaleString("en-PK")} / month</p>
          </div>
        </li>
      ))}
    </ul>
  )
}

export default function StudentDashboard() {
  return (
    <main className="student-dashboard">
      <h1>Good morning, Ayesha</h1>
      <section className="search-card">
        <div>
          <h2>Continue your search</h2>
          <p>Near NUST · Up to PKR 15,000 per month</p>
        </div>
        <Link to="/listings?location=NUST&maxRent=15000">View places</Link>
      </section>
      <section className="saved-places">
        <h2>Saved places</h2>
        <SavedPlaces />
      </section>
    </main>
  )
}
