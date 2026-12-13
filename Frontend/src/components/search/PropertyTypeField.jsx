export default function PropertyTypeField({ defaultValue }) {
  return (
    <div>
      <label htmlFor="propertyType">Property type</label>
      <select id="propertyType" name="propertyType" defaultValue={defaultValue}>
        <option value="">Any property type</option>
        <option value="Hostel">Hostel</option>
        <option value="Private Room">Private Room</option>
        <option value="Shared Room">Shared Room</option>
      </select>
    </div>
  )
}
