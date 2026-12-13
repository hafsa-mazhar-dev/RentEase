export default function LocationField({ defaultValue }) {
  return (
    <div>
      <label htmlFor="location">Location</label>
      <input
        type="text"
        id="location"
        name="location"
        defaultValue={defaultValue}
        placeholder="Enter a city, area, or university"
      />
    </div>
  )
}
