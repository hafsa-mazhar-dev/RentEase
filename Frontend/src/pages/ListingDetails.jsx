import { useEffect, useState } from "react"
import { Link, useLocation, useParams } from "react-router-dom"
import { getListingById, getListings } from "../api/listingsApi.js"
import AvailabilityLabel from "../components/listings/AvailabilityLabel.jsx"
import FavouriteButton from "../components/listings/FavouriteButton.jsx"
import ListingCard from "../components/listings/ListingCard.jsx"
import "../styles/listing-details.css"

function RelatedListings({ listing, favourites }) {
  const { search } = useLocation()
  const [relatedListings, setRelatedListings] = useState([])

  useEffect(() => {
    const controller = new AbortController()

    async function loadRelatedListings() {
      try {
        const listings = await getListings({ location: listing.city }, controller.signal)
        const sameCity = listings.filter((room) =>
          room.id !== listing.id && room.city.trim().toLowerCase() === listing.city.trim().toLowerCase()
        )
        if (!controller.signal.aborted) setRelatedListings(sameCity.slice(0, 2))
      } catch {
        if (!controller.signal.aborted) setRelatedListings([])
      }
    }

    loadRelatedListings()
    return () => controller.abort()
  }, [listing])

  if (relatedListings.length === 0) return null

  return (
    <section className="related-listings">
      <h2>A few more places to call your own</h2>
      <ul>
        {relatedListings.map((room) => (
          <ListingCard
            key={room.id}
            listing={room}
            favourites={favourites}
            detailsLink={{ pathname: `/listings/${encodeURIComponent(room.id)}`, search }}
          />
        ))}
      </ul>
    </section>
  )
}

function ListingInfo({ id, favourites }) {
  const [listing, setListing] = useState(undefined)
  const [loadFailed, setLoadFailed] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    async function loadListing() {
      try {
        const result = await getListingById(id, controller.signal)
        if (!controller.signal.aborted) setListing(result)
      } catch {
        if (!controller.signal.aborted) setLoadFailed(true)
      }
    }

    loadListing()
    return () => controller.abort()
  }, [id])

  if (loadFailed) return <p role="alert">Could not load listing</p>
  if (listing === undefined) return <p>Loading listing&hellip;</p>
  if (listing === null) return <p>Listing not found</p>

  const hasExtraPhotos = listing.topPhoto && listing.bottomPhoto

  return (
    <>
      <h1>{listing.title}</h1>
      <p className="room-location">{listing.area}, {listing.city} · {listing.university}</p>
      {listing.image && (
        <div className={hasExtraPhotos ? "room-gallery with-extra-photos" : "room-gallery"}>
          <img className="room-photo" src={listing.image} alt={listing.title} />
          {hasExtraPhotos && (
            <>
              <img src={listing.topPhoto} alt={`${listing.title}, view 2 of 3`} />
              <img src={listing.bottomPhoto} alt={`${listing.title}, view 3 of 3`} />
            </>
          )}
        </div>
      )}
      <div className="room-summary">
        <div>
          <p>Property type: {listing.type}</p>
          <AvailabilityLabel available={listing.available} />
          {listing.description && (
            <section>
              <h2>A quiet space for your next chapter.</h2>
              <p>{listing.description}</p>
            </section>
          )}
          <h2>The everyday, taken care of</h2>
          <ul>
            {listing.amenities.map((amenity) => (
              <li key={amenity}>{amenity}</li>
            ))}
          </ul>
          {listing.houseRules?.length > 0 && (
            <section>
              <h2>A little consideration goes a long way.</h2>
              <ul>
                {listing.houseRules.map((rule) => (
                  <li key={rule}>{rule}</li>
                ))}
              </ul>
            </section>
          )}
        </div>
        <section className="rent-card">
          <h2>Monthly rent</h2>
          <p>PKR {listing.rent.toLocaleString("en-PK")} / month</p>
          <FavouriteButton listingId={listing.id} favourites={favourites} />
          {listing.available > 0 ? (
            <>
              <p>Sign in to request this room.</p>
              <Link className="booking-link" to="/auth">Request booking</Link>
            </>
          ) : (
            <AvailabilityLabel available={listing.available} />
          )}
        </section>
      </div>
      <RelatedListings listing={listing} favourites={favourites} />
    </>
  )
}

export default function ListingDetails({ favourites }) {
  const { id } = useParams()
  const { search } = useLocation()

  return (
    <main className="listing-details-page">
      <Link to={{ pathname: "/listings", search }}>Back to listings</Link>
      <ListingInfo key={id} id={id} favourites={favourites} />
    </main>
  )
}
