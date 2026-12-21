import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { createListing, getMyListings, updateListing } from "../api/ownerListingsApi.js"
import "../styles/listing-form.css"

const unavailableMessage = "Property not found or you don't have access to it."
const optionalText = ["description", "image", "topPhoto", "bottomPhoto"]

function readList(text) {
  const items = []
  for (const part of text.split(",")) {
    const item = part.trim()
    if (item !== "") {
      items.push(item)
    }
  }
  return items
}

// Only include editable property fields.
function readProperty(form) {
  const fields = form.elements
  const listing = {
    title: fields.title.value.trim(),
    type: fields.type.value,
    city: fields.city.value.trim(),
    area: fields.area.value.trim(),
    university: fields.university.value.trim(),
    rent: fields.rent.valueAsNumber,
    available: fields.available.valueAsNumber,
    amenities: readList(fields.amenities.value),
    houseRules: readList(fields.houseRules.value),
  }

  // The API accepts missing optional fields, but rejects blank strings.
  for (const name of optionalText) {
    const value = fields[name].value.trim()
    if (value !== "") {
      listing[name] = value
    }
  }
  return listing
}

export default function ListingForm({ hidden, setUser }) {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEditing = id !== undefined
  const [property, setProperty] = useState({})
  const [loadError, setLoadError] = useState("")
  const [error, setError] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  // The owner's list includes Pending properties that aren't public yet.
  useEffect(() => {
    if (!id || loadError) {
      return
    }

    const controller = new AbortController()

    async function loadProperty() {
      try {
        const listings = await getMyListings(controller.signal)
        if (controller.signal.aborted) {
          return
        }

        const match = listings.find((listing) => listing.id === id)
        if (match) {
          setProperty(match)
        } else {
          setLoadError(unavailableMessage)
        }
      } catch (error) {
        if (controller.signal.aborted) {
          return
        }
        if (error.status === 401 || error.status === 403) {
          setUser(null)
        } else {
          setLoadError("Could not load this property. Please try again.")
        }
      }
    }

    const timer = setTimeout(loadProperty, 0)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [id, loadError, setUser])

  function cancel() {
    navigate("/owner/listings", { replace: true })
    window.scrollTo(0, 0)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const submitButton = form.querySelector('button[type="submit"]')
    if (submitButton.disabled) {
      return
    }

    const listing = readProperty(form)

    for (const field of ["title", "type", "city", "area", "university"]) {
      if (listing[field] === "") {
        setError("Please fill in all required property details.")
        form.elements[field].focus()
        return
      }
    }

    if (!Number.isFinite(listing.rent) || listing.rent < 0) {
      setError("Enter a monthly rent of zero or more.")
      return
    }
    if (!Number.isInteger(listing.available) || listing.available < 0) {
      setError("Available rooms must be a whole number of zero or more.")
      return
    }

    // The API keeps omitted text and does not accept empty replacements.
    for (const name of optionalText) {
      if (property[name] && !listing[name]) {
        setError("Existing descriptions and photo URLs can be replaced but cannot be cleared.")
        form.elements[name].focus()
        return
      }
    }

    // Block a second click immediately, before React renders the saving label.
    submitButton.disabled = true
    setError("")
    setIsSubmitting(true)
    const failureMessage = "Could not save your property. Please try again."

    try {
      let response
      if (isEditing) {
        response = await updateListing(id, listing)
      } else {
        response = await createListing(listing)
      }
      if (!form.isConnected) {
        return
      }

      if (response.status === 401 || response.status === 403) {
        // ProtectedRoute will check the current account again.
        setUser(null)
      } else if (response.status === 400) {
        const result = await response.json()
        setError(result.message || "Please check your property details.")
      } else if (response.status === 404) {
        setError(unavailableMessage)
      } else if (response.ok) {
        let successMessage = "Property added successfully. Pending approval."
        if (isEditing) {
          const result = await response.json()
          successMessage = "Property updated successfully (" + result.status + ")."
        }
        navigate("/owner/listings", {
          replace: true,
          state: { successMessage },
        })
        window.scrollTo(0, 0)
      } else {
        setError(failureMessage)
      }
    } catch {
      setError(failureMessage)
    } finally {
      submitButton.disabled = false
      setIsSubmitting(false)
    }
  }

  if (loadError) {
    return (
      <main hidden={hidden} className="listing-form">
        <p role="alert">{loadError}</p>
        <div className="form-actions">
          <button type="button" onClick={cancel}>Back to My Listings</button>
          {loadError !== unavailableMessage && (
            <button type="button" onClick={() => setLoadError("")}>Retry</button>
          )}
        </div>
      </main>
    )
  }

  if (isEditing && property.id !== id) {
    return <main hidden={hidden} className="listing-form" role="status">Loading property...</main>
  }

  let submitLabel = isEditing ? "Save Changes" : "Add Property"
  if (isSubmitting) {
    submitLabel = isEditing ? "Saving changes..." : "Adding property..."
  }

  return (
    <main hidden={hidden} className="listing-form">
      <h1>{isEditing ? "Edit Property" : "Add Property"}</h1>
      {isEditing ? (
        <p>Changing an approved property sends it back for review.</p>
      ) : (
        <p>New properties are reviewed before they appear in public listings.</p>
      )}

      <form key={id} onSubmit={handleSubmit}>
        <section>
          <h2>Property details <span>Required</span></h2>
          <label>
            Property title
            <input name="title" required defaultValue={property.title} placeholder="Sunny room near campus" />
          </label>
          <label>
            Property type
            <select name="type" required defaultValue={property.type || ""}>
              <option value="">Select a property type</option>
              <option>Hostel</option>
              <option>Private Room</option>
              <option>Shared Room</option>
            </select>
          </label>
          <label>
            City
            <input name="city" required defaultValue={property.city} placeholder="Lahore" />
          </label>
          <label>
            Area
            <input name="area" required defaultValue={property.area} placeholder="Johar Town" />
          </label>
          <label className="full-width">
            Nearby university
            <input name="university" required defaultValue={property.university} placeholder="University of Central Punjab" />
          </label>
          <label>
            Monthly rent (PKR)
            <input name="rent" type="number" min="0" step="any" required defaultValue={property.rent} placeholder="18000" />
          </label>
          <label>
            Available rooms
            <input name="available" type="number" min="0" step="1" required defaultValue={property.available} placeholder="2" />
          </label>
        </section>

        <section>
          <h2>Additional details <span>Optional</span></h2>
          <label className="full-width">
            Description
            <textarea name="description" rows="3" defaultValue={property.description} placeholder="Describe the room and its surroundings" />
          </label>
          <label>
            Amenities
            <input name="amenities" defaultValue={property.amenities?.join(", ")} placeholder="WiFi, laundry, study desk" />
            <small>Separate amenities with commas.</small>
          </label>
          <label>
            House rules
            <input name="houseRules" defaultValue={property.houseRules?.join(", ")} placeholder="No smoking, quiet after 10 pm" />
            <small>Separate rules with commas.</small>
          </label>
        </section>

        <section>
          <h2>Photos <span>Optional</span></h2>
          <label className="full-width">
            Main image URL
            <input name="image" inputMode="url" defaultValue={property.image} placeholder="https://example.com/room.jpg" />
          </label>
          <label>
            Top photo URL
            <input name="topPhoto" inputMode="url" defaultValue={property.topPhoto} placeholder="https://example.com/top.jpg" />
          </label>
          <label>
            Bottom photo URL
            <input name="bottomPhoto" inputMode="url" defaultValue={property.bottomPhoto} placeholder="https://example.com/bottom.jpg" />
          </label>
        </section>

        {error && <p role="alert">{error}</p>}
        <div className="form-actions">
          <button type="button" onClick={cancel} disabled={isSubmitting}>Cancel</button>
          <button type="submit" disabled={isSubmitting}>
            {submitLabel}
          </button>
        </div>
      </form>
    </main>
  )
}
