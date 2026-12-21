import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { getSavedListingIds, removeFavourite } from "../api/favouritesApi.js"
import { getListings } from "../api/listingsApi.js"
import AvailabilityLabel from "../components/listings/AvailabilityLabel.jsx"
import "../styles/student-dashboard.css"

function SavedPlaces({ setStudent }) {
  const [savedListings, setSavedListings] = useState([])
  const [status, setStatus] = useState("loading")
  const [removingId, setRemovingId] = useState(null)
  const [removeFailedId, setRemoveFailedId] = useState(null)

  useEffect(() => {
    if (status !== "loading") {
      return
    }

    const controller = new AbortController()

    async function loadSavedPlaces() {
      try {
        const savedIds = await getSavedListingIds(controller.signal)
        if (controller.signal.aborted) {
          return
        }

        // Skip the listings request when the student has no favourites.
        if (savedIds.length === 0) {
          setStatus("ready")
          return
        }

        const listings = await getListings({}, controller.signal)
        if (controller.signal.aborted) {
          return
        }

        // Only show saved rooms that still exist.
        const rooms = listings.filter((listing) => savedIds.includes(listing.id))
        setSavedListings(rooms)
        setStatus("ready")
      } catch (error) {
        if (controller.signal.aborted) {
          return
        }

        // Hide the dashboard while ProtectedRoute checks the current account.
        if (error.status === 401 || error.status === 403) {
          setStudent(null)
          return
        }

        setStatus("error")
      }
    }

    const timer = setTimeout(loadSavedPlaces, 0)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [status, setStudent])

  async function handleRemove(listingId, button) {
    if (removingId !== null) {
      return
    }

    setRemovingId(listingId)
    setRemoveFailedId(null)

    try {
      await removeFavourite(listingId)
      const remainingRooms = savedListings.filter((listing) => listing.id !== listingId)
      setSavedListings(remainingRooms)
    } catch (error) {
      // Ignore a late response if this student's dashboard has closed.
      if (!button.isConnected) {
        return
      }

      if (error.status === 401 || error.status === 403) {
        setStudent(null)
        return
      }

      setRemoveFailedId(listingId)
    } finally {
      setRemovingId(null)
    }
  }

  if (status === "loading") {
    return <p role="status">Loading saved places...</p>
  }

  if (status === "error") {
    return (
      <p role="alert">
        Could not load saved places.{" "}
        <button type="button" onClick={() => setStatus("loading")}>Retry</button>
      </p>
    )
  }

  if (savedListings.length === 0) {
    return <p>You haven't saved any places yet.</p>
  }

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
            <AvailabilityLabel available={listing.available} />
            <p className="saved-rent">PKR {listing.rent.toLocaleString("en-PK")} / month</p>
            <button
              type="button"
              className="save-button"
              aria-label={"Remove " + listing.title + " from saved places"}
              disabled={removingId !== null}
              onClick={(event) => handleRemove(listing.id, event.currentTarget)}
            >
              {removingId === listing.id ? "Removing..." : "Remove"}
            </button>
            {removeFailedId === listing.id && (
              <p role="alert">Could not remove this room. Please try again.</p>
            )}
          </div>
        </li>
      ))}
    </ul>
  )
}

export default function StudentDashboard({ student, setStudent }) {
  const firstName = student.fullName.trim().split(/\s+/)[0]

  return (
    <main className="student-dashboard">
      <h1>Good morning, {firstName}</h1>
      <section className="search-card">
        <div>
          <h2>Continue your search</h2>
          <p>Near NUST · Up to PKR 15,000 per month</p>
        </div>
        <Link to="/listings?location=NUST&maxRent=15000">View places</Link>
      </section>
      <section className="saved-places">
        <h2>Saved places</h2>
        <SavedPlaces key={student?.id} setStudent={setStudent} />
      </section>
    </main>
  )
}
