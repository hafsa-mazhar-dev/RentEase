import React from 'react';
import '../../styles/footer.css';

const cities = ['Lahore', 'Islamabad', 'Karachi'];
const roomTypes = [
  { label: 'Student hostels', value: 'Hostel' },
  { label: 'Private rooms', value: 'Private Room' },
  { label: 'Shared rooms', value: 'Shared Room' },
];

export default function Footer({ locationParam = 'location', typeParam = 'propertyType' }) {
  return (
    <footer className="rental-footer">
      <div className="rental-footer-inner">
        <div className="rental-footer-columns">
          <section className="rental-footer-about">
            <h2>Student accommodation in Pakistan</h2>
            <p>RentEase helps students compare places near campus by monthly rent, amenities and availability.</p>
          </section>

          <nav className="rental-footer-nav" aria-label="Rentals by city">
            <h3>Browse by city</h3>
            <ul>
              {cities.map(city => (
                <li key={city}><a href={'/listings?' + new URLSearchParams({ [locationParam]: city })}>{city}</a></li>
              ))}
            </ul>
          </nav>

          <nav className="rental-footer-nav" aria-label="Rentals by property type">
            <h3>Property types</h3>
            <ul>
              {roomTypes.map(type => (
                <li key={type.value}><a href={'/listings?' + new URLSearchParams({ [typeParam]: type.value })}>{type.label}</a></li>
              ))}
            </ul>
          </nav>

          <section className="rental-footer-help">
            <h3>Renter help</h3>
            <details>
              <summary>How to narrow a search</summary>
              <p>Enter a city, area or university on the listings page. Choose a room type or set a maximum monthly rent, then submit your search.</p>
            </details>
            <details>
              <summary>Sharing a search</summary>
              <p>Copy the address from your results page to share a search. The link includes the location and filters you entered.</p>
            </details>
          </section>
        </div>

        <div className="rental-footer-bottom">
          <small>© {new Date().getFullYear()} RentEase</small>
          <small>Development preview · Sample properties</small>
        </div>
      </div>
    </footer>
  );
}
