import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { getSavedListingIds, addFavourite, removeFavourite } from "../api/favouritesApi.js"
import Listings from "./Listings.jsx"
import ListingDetails from "./ListingDetails.jsx"

// The results, room details and related rooms share the same saved IDs.
export default function ListingPages({ setUserRole }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [savedIds, setSavedIds] = useState([])
  const [status, setStatus] = useState("loading")
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState(null)

  // The user may sign in or log out in another tab.
  useEffect(() => {
    function refreshFavourites() {
      if (document.visibilityState === "visible") {
        setSavedIds([])
        setError(null)
        setStatus("loading")
      }
    }

    document.addEventListener("visibilitychange", refreshFavourites)
    return () => document.removeEventListener("visibilitychange", refreshFavourites)
  }, [])

  useEffect(() => {
    if (status !== "loading" || isSaving) {
      return
    }

    const controller = new AbortController()

    async function loadFavourites() {
      try {
        const ids = await getSavedListingIds(controller.signal)
        if (!controller.signal.aborted) {
          setUserRole("student")
          setSavedIds(ids)
          setStatus("ready")
        }
      } catch (error) {
        if (controller.signal.aborted) {
          return
        }

        if (error.status === 401) {
          setUserRole("guest")
          setStatus("guest")
        } else if (error.status === 403) {
          // Both owners and admins get 403. Let App check the actual role.
          setUserRole(null)
          setStatus("restricted")
        } else {
          setStatus("error")
        }
      }
    }

    // Cancel the extra development render before it sends a second request.
    const timer = setTimeout(loadFavourites, 0)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [status, isSaving, setUserRole])

  async function toggleFavourite(listingId) {
    if (status === "guest") {
      navigate("/auth")
      return
    }

    if (status !== "ready" || isSaving) {
      return
    }

    setIsSaving(true)
    setError(null)

    try {
      // Change the heart only after the save or removal succeeds.
      if (savedIds.includes(listingId)) {
        await removeFavourite(listingId)
        setSavedIds(savedIds.filter((savedId) => savedId !== listingId))
      } else {
        await addFavourite(listingId)
        setSavedIds([...savedIds, listingId])
      }
    } catch (error) {
      if (error.status === 401) {
        setSavedIds([])
        setUserRole("guest")
        navigate("/auth", { state: { sessionExpired: true } })
      } else if (error.status === 403) {
        setSavedIds([])
        setUserRole(null)
        setStatus("restricted")
      } else if (error.status === 404) {
        setError({ id: listingId, message: "This room is no longer available." })
      } else {
        setError({ id: listingId, message: "Could not update favourites. Please try again." })
      }
    } finally {
      setIsSaving(false)
    }
  }

  const favourites = { savedIds, status, isSaving, error, toggleFavourite }

  let page = <Listings favourites={favourites} />
  if (id) {
    page = <ListingDetails favourites={favourites} />
  }

  return (
    <>
      {status === "error" && (
        <p role="alert" className="favourites-error">
          Could not load favourites.{" "}
          <button type="button" onClick={() => setStatus("loading")}>Retry</button>
        </p>
      )}
      {page}
    </>
  )
}
