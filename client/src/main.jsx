import React from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { Shell, Home, Listings, Details, Missing, LoadError } from './pages.jsx';
import { loadListings } from './catalogue.js';
import './styles.css';

const catalogueLoader = ({ request }) => loadListings(request.signal);
const router = createBrowserRouter([{
  path: '/',
  element: <Shell />,
  children: [
    { index: true, element: <Home /> },
    { path: 'listings', loader: catalogueLoader, element: <Listings />, errorElement: <LoadError /> },
    { path: 'listings/:id', loader: catalogueLoader, element: <Details />, errorElement: <LoadError /> },
    { path: '*', element: <Missing /> },
  ],
}]);

createRoot(document.getElementById('root')).render(<RouterProvider router={router} fallbackElement={<p role="status">Loading RentEase…</p>} />);
