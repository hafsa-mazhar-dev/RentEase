import LocationField from "./LocationField.jsx"
import PropertyTypeField from "./PropertyTypeField.jsx"
import BudgetField from "./BudgetField.jsx"

export default function SearchForm({
  location = "",
  propertyType = "",
  maxRent = "",
  showAvailability = false,
  availableOnly = false,
  showSort = false,
  sort = "",
}) {
  return (
    <form action="/listings" method="get">
      <LocationField defaultValue={location} />
      <PropertyTypeField defaultValue={propertyType} />
      <BudgetField defaultValue={maxRent} />
      {showAvailability && (
        <label>
          <input
            type="checkbox"
            name="availableOnly"
            value="true"
            defaultChecked={availableOnly}
          />
          Available only
        </label>
      )}
      {showSort && (
        <div>
          <label htmlFor="sort">Sort by rent</label>
          <select id="sort" name="sort" defaultValue={sort}>
            <option value="">Default order</option>
            <option value="rent-asc">Lowest rent first</option>
            <option value="rent-desc">Highest rent first</option>
          </select>
        </div>
      )}
      <button type="submit">Search</button>
    </form>
  )
}
