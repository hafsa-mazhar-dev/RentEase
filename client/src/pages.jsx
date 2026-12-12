import React from 'react';
import { Form, Link, Outlet, useLoaderData, useLocation, useNavigation, useParams, useRevalidator, useSearchParams } from 'react-router-dom';
import { filterListings, formatRent, propertyTypes } from './catalogue.js';

import Footer from './components/layout/Footer.jsx';

export function Shell() {
  const navigation = useNavigation();
  return <>
    <header><nav aria-label="Main navigation">
      <Link className="brand" to="/">RentEase</Link><Link to="/listings">Browse listings</Link>
    </nav></header>
    <main><Outlet /></main>
    <Footer locationParam="q" typeParam="type" />
    <div role="status" className="visually-hidden">{navigation.state === 'loading' ? 'Loading listings…' : ''}</div>
  </>;
}

function SearchForm({ expanded = false }) {
  const [params] = useSearchParams();
  return <Form method="get" action="/listings" key={params.toString()} className="search">
    <label>City, area or university<input name="q" type="search" defaultValue={params.get('q') || ''} placeholder="e.g. Lahore or NUST" /></label>
    <label>Property type<select name="type" defaultValue={params.get('type') || ''}>
      <option value="">All types</option>{propertyTypes.map(type => <option key={type}>{type}</option>)}
    </select></label>
    <label>Max monthly rent (PKR)<input name="maxRent" type="number" min="0" step="1" defaultValue={params.get('maxRent') || ''} placeholder="Any budget" /></label>
    {expanded && <>
      <label>Sort by<select name="sort" defaultValue={params.get('sort') || ''}>
        <option value="">Default order</option><option value="rent_asc">Lowest rent first</option><option value="rent_desc">Highest rent first</option>
      </select></label>
      <label className="checkbox"><input type="checkbox" name="available" value="1" defaultChecked={params.get('available') === '1'} />Available only</label>
    </>}
    <button type="submit">{expanded ? 'Apply filters' : 'Search listings'}</button>
  </Form>;
}

export function Home() {
  return <section className="home"><h1>Find student accommodation</h1><SearchForm /></section>;
}

export function Listings() {
  const listings = useLoaderData();
  const [params] = useSearchParams();
  const { search } = useLocation();
  const matches = filterListings(listings, params);
  return <>
    <h1>Accommodation listings</h1><SearchForm expanded />
    <p role="status">{matches.length} {matches.length === 1 ? 'property' : 'properties'} found</p>
    <div className="results">{matches.map(item => <article key={item.id}>
      <p className="location">{item.city} · {item.area}</p>
      <h2><Link to={'/listings/' + item.id + search}>{item.title}</Link></h2>
      <p>{item.type} · {item.university}</p><p><strong>{formatRent(item.rent)}</strong></p>
      <small>{item.available ? 'Available' : 'Full'}</small>
    </article>)}</div>
    {!matches.length && <section><h2>No matching properties</h2><p>Try a different area or a higher budget.</p><Link to="/listings">Clear filters</Link></section>}
  </>;
}

export function Details() {
  const { id } = useParams();
  const { search } = useLocation();
  const item = useLoaderData().find(property => property.id === id);
  if (!item) return <Missing />;
  return <section><Link to={'/listings' + search}>Back to listings</Link>
    <h1>{item.title}</h1><p>{item.city} · {item.area}</p>
    <article><h2>{formatRent(item.rent)}</h2><dl>
      <dt>Property type</dt><dd>{item.type}</dd><dt>Nearby university</dt><dd>{item.university}</dd>
      <dt>Availability</dt><dd>{item.available ? 'Available' : 'Full'}</dd><dt>Amenities</dt><dd>{item.amenities.join(', ')}</dd>
    </dl></article>
  </section>;
}

export function Missing() {
  return <section><h1>Page unavailable</h1><Link to="/listings">Browse listings</Link></section>;
}

export function LoadError() {
  const { revalidate, state } = useRevalidator();
  return <section role="alert"><h1>Listings could not be loaded</h1><button disabled={state === 'loading'} onClick={revalidate}>Try again</button></section>;
}
