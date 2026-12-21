import { useEffect, useState } from "react"
import { getPendingListings, reviewListing } from "../api/adminApi.js"
import "../styles/admin-dashboard.css"

const fallbackImage = "/quiet-room.jpg"

function ReviewCard({ listing, onReviewed, setUser }) {
  const [showReason, setShowReason] = useState(false)
  const [reason, setReason] = useState("")
  const [error, setError] = useState("")
  const [isSaving, setIsSaving] = useState(false)

  function cancelRejection() {
    setShowReason(false)
    setReason("")
    setError("")
  }

  async function handleReview(event, status) {
    const button = event.currentTarget
    if (button.disabled) {
      return
    }

    const decision = { status }
    if (status === "Approved") {
      if (!window.confirm("Are you sure you want to approve this property?")) {
        return
      }
    } else {
      if (reason.trim() === "") {
        setError("Please enter a reason for rejection.")
        return
      }
      decision.rejectionReason = reason.trim()
    }

    button.disabled = true
    setIsSaving(true)
    setError("")

    try {
      const response = await reviewListing(listing.id, decision)
      if (!button.isConnected) {
        return
      }

      if (response.status === 401 || response.status === 403) {
        setUser(null)
      } else if (response.status === 404) {
        setError("This property is no longer pending. Refresh the page to update the list.")
      } else if (!response.ok) {
        setError("Could not save this review. Please try again.")
      } else {
        onReviewed(listing, status)
      }
    } catch {
      setError("Could not save this review. Please try again.")
    } finally {
      button.disabled = false
      setIsSaving(false)
    }
  }

  function showFallback(event) {
    const image = event.currentTarget
    if (image.getAttribute("src") !== fallbackImage) {
      image.src = fallbackImage
    }
  }

  return (
    <li className="review-card">
      <div className="review-photo">
        <img src={listing.image || fallbackImage} alt={listing.title} onError={showFallback} />
        <span>{listing.status}</span>
      </div>
      <div className="review-details">
        <p className="review-type">{listing.type}</p>
        <h2>{listing.title}</h2>
        <p>{listing.area}, {listing.city} · Near {listing.university}</p>
        <div className="review-rent">
          <p><strong>PKR {listing.rent.toLocaleString("en-PK")}</strong> / month</p>
          <p>{listing.available} {listing.available === 1 ? "room" : "rooms"} available</p>
        </div>
        {listing.description && <p>{listing.description}</p>}
        {listing.amenities?.length > 0 && (
          <p><strong>Amenities</strong> {listing.amenities.join(", ")}</p>
        )}
        {listing.houseRules?.length > 0 && (
          <p><strong>House rules</strong> {listing.houseRules.join(", ")}</p>
        )}

        {error && <p role="alert">{error}</p>}
        {showReason ? (
          <div className="review-reason">
            <label>
              Reason for rejection
              <textarea
                rows="3"
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                disabled={isSaving}
              />
            </label>
            <button type="button" className="reject" disabled={isSaving} onClick={(event) => handleReview(event, "Rejected")}>
              Submit
            </button>
            <button type="button" disabled={isSaving} onClick={cancelRejection}>Cancel</button>
          </div>
        ) : (
          <div className="review-actions">
            <button type="button" className="approve" disabled={isSaving} onClick={(event) => handleReview(event, "Approved")}>
              Approve
            </button>
            <button type="button" className="reject" disabled={isSaving} onClick={() => setShowReason(true)}>
              Reject
            </button>
          </div>
        )}
        {isSaving && <p role="status">Saving review...</p>}
      </div>
    </li>
  )
}

export default function AdminDashboard({ setUser }) {
  const [listings, setListings] = useState([])
  const [status, setStatus] = useState("loading")
  const [message, setMessage] = useState("")

  useEffect(() => {
    if (status !== "loading") {
      return
    }

    const controller = new AbortController()

    async function loadListings() {
      try {
        const properties = await getPendingListings(controller.signal)
        if (!controller.signal.aborted) {
          setListings(properties)
          setStatus("ready")
        }
      } catch (error) {
        if (controller.signal.aborted) {
          return
        }
        if (error.status === 401 || error.status === 403) {
          // ProtectedRoute will check the account again.
          setUser(null)
        } else {
          setStatus("error")
        }
      }
    }

    const timer = setTimeout(loadListings, 0)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [status, setUser])

  // Remove the card only after the server accepts the review.
  function handleReviewed(property, decision) {
    setListings((current) => current.filter((listing) => listing.id !== property.id))
    setMessage(property.title + " was " + decision.toLowerCase() + " successfully.")
  }

  return (
    <main className="admin-dashboard">
      <h1>Pending Listings</h1>
      {message && <p role="status">{message}</p>}
      {status === "loading" && <p role="status">Loading pending listings...</p>}
      {status === "error" && (
        <div role="alert">
          <p>Could not load pending listings. Please try again.</p>
          <button type="button" onClick={() => setStatus("loading")}>Retry</button>
        </div>
      )}
      {status === "ready" && listings.length === 0 && (
        <p>No properties are awaiting approval.</p>
      )}
      {listings.length > 0 && (
        <ul>
          {listings.map((listing) => (
            <ReviewCard key={listing.id} listing={listing} onReviewed={handleReviewed} setUser={setUser} />
          ))}
        </ul>
      )}
    </main>
  )
}
