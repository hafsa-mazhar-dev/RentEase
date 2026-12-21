import { Link } from "react-router-dom"
import AvailabilityLabel from "./AvailabilityLabel.jsx"
import FavouriteButton from "./FavouriteButton.jsx"

export default function ListingCard({ listing, detailsLink, favourites }) {
  return (
    <li className="listing-card">
      {listing.image && (
        <img className="listing-photo" src={listing.image} alt={listing.title} />
      )}
      <div className="listing-details">
        <h2>
          <Link to={detailsLink}>{listing.title}</Link>
        </h2>
        <p>Property type: {listing.type}</p>
        <p>{listing.area}, {listing.city}</p>
        <AvailabilityLabel available={listing.available} />
        <div className="listing-footer">
          <p className="listing-rent">PKR {listing.rent.toLocaleString("en-PK")} / month</p>
          <div className="listing-actions">
            <FavouriteButton listingId={listing.id} favourites={favourites} />
            <Link className="view-room-link" to={detailsLink}>View room →</Link>
          </div>
        </div>
      </div>
    </li>
  )
}
