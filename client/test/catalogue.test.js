import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { filterListings, formatRent } from '../src/catalogue.js';

const listings = JSON.parse(await readFile(new URL('../public/sample-listings.json', import.meta.url)));
const search = query => filterListings(listings, new URLSearchParams(query));

test('combines location, type and an inclusive rent ceiling', () => {
  assert.deepEqual(search('q=LAHORE&type=Hostel&maxRent=18000').map(x => x.id), ['garden-town']);
  assert.equal(search('q=Lahore&type=Hostel&maxRent=17999').length, 0);
});
test('finds a university and can exclude full properties', () => {
  assert.equal(search('q=nust')[0].city, 'Islamabad');
  assert.equal(search('q=Karachi&available=1').length, 0);
});
test('sorts results and leaves the fixture order intact', () => {
  assert.equal(search('sort=rent_asc')[0].rent, 15000);
  assert.equal(search('sort=rent_desc')[0].rent, 24000);
  assert.equal(listings[0].id, 'garden-town');
});
test('formats a monthly rent in Pakistani rupees', () => {
  assert.equal(formatRent(18000), 'Rs. 18,000 / month');
});
