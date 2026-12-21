export default function FavouriteButton({ listingId, favourites }) {
  if (favourites.status === "error") {
    return null
  }

  if (favourites.status === "loading") {
    return <button className="save-button" type="button" disabled>Loading...</button>
  }

  const isSaved = favourites.savedIds.includes(listingId)
  const isRestricted = favourites.status === "restricted"

  let label = "Save"
  let heart = "♡"
  if (isSaved) {
    label = "Saved"
    heart = "♥"
  }

  return (
    <>
      <button
        type="button"
        className="save-button"
        aria-pressed={isSaved}
        disabled={isRestricted || favourites.isSaving}
        title={isRestricted ? "Only students can save rooms." : label}
        onClick={() => favourites.toggleFavourite(listingId)}
      >
        <span aria-hidden="true">{heart}</span> {label}
      </button>
      {favourites.error && favourites.error.id === listingId && (
        <p role="alert">{favourites.error.message}</p>
      )}
    </>
  )
}
