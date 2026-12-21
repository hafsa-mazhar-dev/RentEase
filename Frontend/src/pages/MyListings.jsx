import { useEffect, useState } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { deleteListing, getMyListings } from "../api/ownerListingsApi.js"
import "../styles/my-listings.css"

const fallbackImage = "/quiet-room.jpg"

function PropertyCard({ listing, onDelete, deletingId }) {
  let availability = listing.available + " rooms available"
  if (listing.available === 1) {
    availability = "1 room available"
  }

  function showFallback(event) {
    const image = event.currentTarget
    if (image.getAttribute("src") !== fallbackImage) {
      image.src = fallbackImage
    }
  }

  return (
    <li className="owner-card">
      <img src={listing.image || fallbackImage} alt={listing.title} onError={showFallback} />
      <span className="approval-status" data-status={listing.status}>{listing.status}</span>
      <div className="owner-details">
        <p className="property-type">{listing.type}</p>
        <h2>{listing.title}</h2>
        <p>{listing.area}, {listing.city}</p>
        {listing.status === "Rejected" && listing.rejectionReason && (
          <p className="rejection-reason">
            <strong>Reason for rejection</strong> {listing.rejectionReason}
          </p>
        )}
        <div className="owner-rent">
          <p><strong>PKR {listing.rent.toLocaleString("en-PK")}</strong> / month</p>
          <p>{availability}</p>
        </div>
        <div className="property-actions">
          <Link className="edit-property" to={"/owner/listings/" + encodeURIComponent(listing.id) + "/edit"}>
            Edit
          </Link>
          <button
            type="button"
            className="delete-property"
            disabled={deletingId !== null}
            onClick={(event) => onDelete(event, listing.id)}
          >
            {deletingId === listing.id ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </li>
  )
}

export default function MyListings({ setUser }) {
  const location = useLocation()
  const navigate = useNavigate()
  const [successMessage, setSuccessMessage] = useState(location.state?.successMessage)
  const [deleteError, setDeleteError] = useState("")
  const [deletingId, setDeletingId] = useState(null)
  const [listings, setListings] = useState([])
  const [status, setStatus] = useState("loading")

  // Clear the navigation message so it doesn't return on refresh.
  useEffect(() => {
    if (location.state?.successMessage) {
      navigate("/owner/listings", { replace: true })
    }
  }, [location.state, navigate])

  useEffect(() => {
    if (status !== "loading") {
      return
    }

    const controller = new AbortController()

    async function loadListings() {
      try {
        const properties = await getMyListings(controller.signal)
        if (!controller.signal.aborted) {
          setListings(properties)
          setStatus("ready")
        }
      } catch (error) {
        if (controller.signal.aborted) {
          return
        }

        // Let ProtectedRoute check whether the account changed or signed out.
        if (error.status === 401 || error.status === 403) {
          setUser(null)
          return
        }

        setStatus("error")
      }
    }

    // Cancel duplicate development requests and ignore old account results.
    const timer = setTimeout(loadListings, 0)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [status, setUser])

  async function handleDelete(event, id) {
    const button = event.currentTarget
    if (button.disabled) {
      return
    }

    if (!window.confirm("Are you sure you want to delete this property?")) {
      return
    }

    // Block a second click before React updates the buttons.
    button.disabled = true
    setDeletingId(id)
    setSuccessMessage("")
    setDeleteError("")
    const failureMessage = "Could not delete this property. Please try again."

    try {
      const response = await deleteListing(id)
      if (!button.isConnected) {
        return
      }

      if (response.status === 401 || response.status === 403) {
        setUser(null)
      } else if (response.status === 404) {
        setDeleteError("This property is no longer available. Please refresh your listings.")
      } else if (response.ok) {
        const remainingListings = listings.filter((listing) => listing.id !== id)
        setListings(remainingListings)
        setSuccessMessage("Property deleted successfully.")
      } else {
        setDeleteError(failureMessage)
      }
    } catch {
      setDeleteError(failureMessage)
    } finally {
      button.disabled = false
      setDeletingId(null)
    }
  }

  return (
    <main className="my-listings">
      <div className="owner-heading">
        <h1>My Listings</h1>
        <Link to="/owner/listings/new">Add Property</Link>
      </div>
      {successMessage && (
        <p className="creation-message" role="status">{successMessage}</p>
      )}
      {deleteError && <p className="delete-error" role="alert">{deleteError}</p>}
      {status === "loading" && <p role="status">Loading your listings...</p>}
      {status === "error" && (
        <div role="alert">
          <p>Could not load your listings. Please try again.</p>
          <button type="button" onClick={() => setStatus("loading")}>Retry</button>
        </div>
      )}
      {status === "ready" && listings.length === 0 && (
        <p>You haven't added any properties yet.</p>
      )}
      {status === "ready" && listings.length > 0 && (
        <ul className="owner-list">
          {listings.map((listing) => (
            <PropertyCard key={listing.id} listing={listing} onDelete={handleDelete} deletingId={deletingId} />
          ))}
        </ul>
      )}
    </main>
  )
}
