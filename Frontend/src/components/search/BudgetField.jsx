export default function BudgetField({ defaultValue }) {
  return (
    <div>
      <label htmlFor="maxRent">Maximum monthly rent</label>
      <input
        type="number"
        id="maxRent"
        name="maxRent"
        defaultValue={defaultValue}
        min="0"
        placeholder="e.g. 15000"
      />
    </div>
  )
}
