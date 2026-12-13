export const propertyTypes = ['Hostel', 'Private Room', 'Shared Room', 'Apartment or Portion', 'Paying Guest'];

export async function loadListings(signal) {
  const response = await fetch('/sample-listings.json', { signal });
  if (!response.ok) throw new Error('Listings could not be loaded.');
  return response.json();
}

export function filterListings(listings, params) {
  const query = (params.get('q') || '').trim().toLowerCase();
  const type = params.get('type');
  const max = params.get('maxRent');
  const results = listings.filter(listing => {
    const fields = [listing.title, listing.city, listing.area, listing.university];
    return fields.some(value => value.toLowerCase().includes(query)) &&
      (!type || listing.type === type) &&
      (!max || listing.rent <= Number(max)) &&
      (params.get('available') !== '1' || listing.available > 0);
  });
  if (params.get('sort') === 'rent_asc') results.sort((a, b) => a.rent - b.rent);
  if (params.get('sort') === 'rent_desc') results.sort((a, b) => b.rent - a.rent);
  return results;
}

export function formatRent(rent) {
  return 'Rs. ' + new Intl.NumberFormat('en-PK').format(rent) + ' / month';
}
