import { useEffect, useState } from "react"
import { Link, useLocation, useSearchParams } from "react-router-dom"
import { getListings } from "../api/listingsApi.js"
import ListingCard from "../components/listings/ListingCard.jsx"
import SearchForm from "../components/search/SearchForm.jsx"
import "../styles/listings.css"

function ListingResults({ location, propertyType, maxRent, availableOnly, sort, favourites }) {
  const { search } = useLocation()
  const [matches, setMatches] = useState(null)
  const [loadFailed, setLoadFailed] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    async function loadListings() {
      try {
        const results = await getListings(
          { location, propertyType, maxRent, availableOnly, sort },
          controller.signal
        )
        if (!controller.signal.aborted) setMatches(results)
      } catch {
        if (!controller.signal.aborted) setLoadFailed(true)
      }
    }

    loadListings()
    return () => controller.abort()
  }, [location, propertyType, maxRent, availableOnly, sort])

  if (loadFailed) return <p role="alert">Could not load listings. Please try again.</p>
  if (!matches) return <p>Loading listings&hellip;</p>
  if (matches.length === 0) return <p>No matching properties</p>

  let resultCount = `${matches.length} properties found`
  if (matches.length === 1) resultCount = "1 property found"

  return (
    <>
      <p>{resultCount}</p>
      <ul className="listing-list">
        {matches.map((listing) => (
          <ListingCard
            key={listing.id}
            listing={listing}
            favourites={favourites}
            detailsLink={{ pathname: `/listings/${encodeURIComponent(listing.id)}`, search }}
          />
        ))}
      </ul>
    </>
  )
}

export default function Listings({ favourites }) {
  const [searchParams] = useSearchParams()
  const location = (searchParams.get("location") || "").trim()
  const propertyType = (searchParams.get("propertyType") || "").trim()
  const maxRent = (searchParams.get("maxRent") || "").trim()
  const availableOnly = searchParams.get("availableOnly") === "true"
  const sort = searchParams.get("sort") || ""

  return (
    <main className="listings-page" key={JSON.stringify([location, propertyType, maxRent, availableOnly, sort])}>
      <h1>Listings</h1>
      <div className="listings-layout">
        <section className="filter-panel">
          <h2>Make it your own</h2>
          <SearchForm
            location={location}
            propertyType={propertyType}
            maxRent={maxRent}
            showAvailability
            showSort
            availableOnly={availableOnly}
            sort={sort}
          />
          <a href="/listings">Clear filters</a>
        </section>
        <section aria-label="Search results">
          <ListingResults
            favourites={favourites}
            location={location}
            propertyType={propertyType}
            maxRent={maxRent}
            availableOnly={availableOnly}
            sort={sort}
          />
        </section>
      </div>
      <Link to="/">Back to Home</Link>
    </main>
  )
}
