# RentEase requirements and interaction map

This working map combines the project PDF with the November 30 booking brief. Routes and actions below are requirements for the completed application. The current React checkpoint covers public search and navigation using fictional records. The Dev Mode link reached the RentEase file, but WebGL prevented inspection of its canvas. The prototype previously stayed on its loading screen. Exact frame names, dimensions, assets, mobile variants, hotspots, overlay dismissal and after-submit destinations await verification against the ten frames and prototype.

## Screen interactions

| Screen | Element and input | Action and expected result | Destination | Required service |
|---|---|---|---|---|
| Home / | Hero search, property type and budget | Submit valid criteria and preserve them in the URL | Listings | Public listing search |
| Home | Featured card, roommate promotion, account links | Open the property, enter the student roommate flow, or sign in | Details, Roommate Finder or Auth | Featured approved listings, session, aggregate counts |
| Listings /listings | Keyword, city, area, price range, type, audience, amenities, available, sorting and pagination | Apply criteria and update count and results together. Reset pagination on a filter change. Back restores the search. | Same route and URL query | Filtered and paginated approved listings |
| Listings | List/map toggle, pins and preview | Toggle presentation of the same filtered records. Select pin to see summary and open details. Keep results lacking coordinates accessible in the list. | Map preview or Details | Coordinates and stable listing identifiers |
| Listings | Card and save control | Open details or change the signed-in student's saved state. Return to intended action after login. | Details, Auth or same results | Listing detail and favourites |
| Listing Details /listings/:id | Gallery, thumbnails, map, similar listings and owner card | Inspect media and location, open a related listing or launch WhatsApp | Gallery overlay, another detail page or external contact | Public details, images, coordinates, owner public contact |
| Listing Details | Save and request booking | Keep saved state consistent across views. Submit unit, dates or duration, occupants and optional note. Show request reference on success. | Booking modal and My Requests | Favourites, eligibility, current availability, create pending booking |
| Listing Details | Reviews, write/edit, report | Show reviews and replies. Eligible student submits rating and text, or edits own review. Server checks booking and duplicate rules. | Review modal or list | Review read/write/report, rating summary |
| Auth /auth | Login/signup toggle, Student/Owner picker, identity fields, submit | Validate input, create permitted role or establish session. Resume authorized destination or open role dashboard. | Requested route or dashboard | Register, login, current session, logout |
| Auth | Forgot password and emailed link | Give a generic acknowledgment, validate a short-lived single-use token, match password confirmation, allow fresh login. Handle used/expired links. | Reset form and Login | Reset request and completion, email delivery |
| Student /student | My Requests, status, cancel, booking details | Inspect reference, unit, stay dates, status and terms. Cancel eligible request. Review versioned terms and explicitly accept. | Booking details in dashboard | Own bookings, cancellation, term acceptance |
| Student | Financial breakdown and payment reference | Display amounts due, paid and outstanding. Record evidence where a manual process is approved. Show verification and refund separately. | Selected booking | Booking financial records |
| Student | Saved, My Reviews, Profile Settings | Open or remove saved properties, identify unavailable items, view/edit eligible reviews, update profile and password | Details, review form or settings | Account favourites, own reviews and profile |
| Roommates /roommates | My Profile, optional linked property and visibility | Validate city, gender, budget and lifestyle, save and toggle discoverability | Profile or Matches tab | Read/update own profile |
| Roommates | Filters, match cards, profile drawer, Connect | Filter and rank active eligible profiles, inspect score factors, request connection | Drawer and Connections | Ranked matches, redacted profile, request |
| Roommates | Incoming/outgoing connections | Recipient accepts or declines. Reveal contact details to the two parties after acceptance | Connections | Authorized connection transitions |
| Owner /owner | Stats, incoming requests and status filter | Read records for owned properties, review, accept for discussion, request information or reject with note | Selected request | Owner statistics and booking management |
| Owner | WhatsApp, propose terms, verify payment, confirm | Record negotiated terms, observe user acceptance, then verify payment if required and confirm subject to inventory | Booking details | Terms versioning, verification and atomic confirmation |
| Owner | Reviews, settings and Add listing | Reply once per review, edit owner details or start a property submission | Reviews, Settings or Add Listing | Received reviews, reply, profile |
| My Listings /owner/listings | Search, status, Add, Edit, pause, full/available and delete | Filter owner's listings, open shared form, update availability or confirm soft deletion. Preserve booking history. | My Listings or listing form | Owned listing queries and writes |
| Add/Edit /owner/listings/new and /owner/listings/:id/edit | Property type, audience, location pin, rent, deposit, units, rules, photos, draft and submit | Show relevant fields by property type, validate prices/capacity and 3–10 images on submission. Save draft or send for approval. | Form or My Listings | Owner-only drafts, listing writes, image upload/delete |
| Admin /admin | Approvals, preview and approve/reject | Review photos and details, record decision and rejection reason, refresh queue and counts | Approval queue | Admin listing moderation |
| Admin | Users, reported content, reference data and stats | Block/unblock, review reports, moderate content, manage city/university options and inspect totals | Admin tabs | Admin-only users, reports, reference data and aggregation |

Public navigation uses a shared header and footer. Dashboards share a role-aware sidebar, tabs, stat cards, tables and status chips. Reuse listing cards, filters, maps, review cards, forms and accessible dialogs across their documented screens. Each async form needs pending feedback, field errors, recoverable request errors and a verified success state. Each collection needs loading, empty and error states. Preserve form input on validation or network errors. Modal focus, browser Back, sign-in return paths and exact mobile navigation need testing against the prototype.

## Booking policy for Version 1

| Event | Actor and precondition | Result and inventory |
|---|---|---|
| Submit | Student selects an available property/unit and valid dates with an allowed occupancy. Check duplicate pending requests. | Pending. Inventory is unchanged. |
| Review | Listing owner opens request and can ask for information | Under Review. No reservation. |
| Accept or decline | Owner decides whether to negotiate | Accepted for discussion, or Rejected. WhatsApp communication has no automatic status effect. |
| Offer terms | Owner records dates, unit, capacity, conditions, due dates and itemized amounts | Terms Pending. Store version and author. |
| Agree | Student explicitly accepts the current version | Confirmation Pending. A change to offered terms requires fresh acceptance. |
| Confirm | Owner verifies any required payment and the accepted version. Server rechecks inventory for the same stay. | Confirmed. Reserve the selected unit and dates atomically. Attach reference and notify both parties of the result. |
| Start and end stay | Confirmed stay reaches move-in, then its agreed end | Active then Completed. Retain status history and financial records. |
| Cancel or expire | Authorized cancellation or expiry under disclosed terms | Cancelled or Expired. Release any affected future reserved inventory in the same operation. Calculate a potential refund from the agreed terms. |

Store rent and its period, credited advance rent, refundable security, utilities, and each disclosed additional charge separately. Show refund conditions per item, due dates, initial total, recurring amounts and special conditions before acceptance. Count an advance credited against rent only once. A platform fee requires explicit approval. The property type determines which fields apply. Preserve accepted policy and price snapshots when an owner changes a listing.

Track expected amount, received amount, method, date, reference, verification, outstanding balance, refund amount/status and a reason for deductions. Proposed payment verification states are unsubmitted, submitted, verified and declined. Compute settlement separately as unpaid, partly paid or paid from verified entries. Track refunds separately as requested, approved, issued or declined, retaining reasons and timestamps. Record adjustments as linked entries. A student-submitted transaction reference never settles a charge. No payment gateway is specified. Manual verification and post-confirmation cancellation/dispute authority need explicit operating procedures before enabling financial writes.

Review eligibility requires an authenticated booking holder, genuine confirmation, the move-in date in the past, an eligible current status and no prior review for that booking. The PDF also limits reviews to one editable review per student per listing. Preserve both constraints pending a decision about repeat stays. Owner acceptance for discussion provides no eligibility.

## Pakistan-specific research

The Punjab provisions on covered tenancies address tenancy agreements and the terms they should record, including rent, the rental period and separately agreed sums such as advance rent and security. Section 2(a) of the Punjab Rented Premises Act 2009 excludes rooms in hotels, hostels, boarding houses and guest houses from its definition of a building. Distinguish the actual accommodation arrangement before applying a tenancy workflow. [Act, sections 2, 5 and 6](https://citylaws.pk/wp-content/uploads/2022/03/Punjab-Rented-Premises-Act-2009.pdf) · [NDMA-hosted Land and Property Rights training manual, chapter 12](https://www.ndma.gov.pk/public/storage/publications/July2024/TwkByEeXdr6bUVVLmqEj.pdf)

Punjab Police operates a separate tenant registration process. RentEase booking confirmation does not establish that parties registered a tenancy with the authorities. [Punjab Police tenant registration](https://punjabpolice.gov.pk/node/23371)

Sindh's published 1979 Ordinance excludes a hotel from its definition of premises. The Islamabad Rent Restriction Ordinance refers to notified urban areas, buildings and lands. Coverage, amendments, local notifications and applicability for each launch locality require further verification before building jurisdiction-specific enforcement. [Sindh Code, section 2(h)](https://www.sindhlaws.gov.pk/setup/publications_SindhCode/PUB-15-000484.pdf) · [Pakistan Code, Islamabad Ordinance, section 1(2)](https://pakistancode.gov.pk/pdffiles/administratorf1b125f14a9e5a6bdd4ea885926304c4.pdf)

NUST and UMT publish hostel-specific schedules distinguishing accommodation charges and refundable security. These are examples of institutional practice. Owner-defined periods, charges and refund conditions must be disclosed and checked for applicable legal limits. No nationwide deposit percentage, penalty, platform fee or payment deadline has been established for this project. [NUST housing and dining](https://campuslife.nust.edu.pk/facility-and-amenity/housing-and-dining/) · [UMT hostel fees](https://www.umt.edu.pk/UHS/Fees-and-Charges.aspx)

## Architecture and integration order

1. React client with React Router DOM. Public screens share a layout. Student, Owner and Admin routes will use the authenticated session. Use native Fetch through feature-specific service functions. This first build uses a static catalogue fixture in place of a remote listing service.
2. Express under /api/v1. Route handlers validate input, authenticate and authorize resource ownership. Services own booking transitions, inventory, price calculations, roommate scoring and review eligibility. Return structured validation, conflict, authorization and missing-record responses.
3. MongoDB with Mongoose. Model users with unique normalized email, listings linked to owners, inventory units with property/room/bed granularity, bookings with immutable accepted terms, history, and payment/refund entries with verifier and audit timestamps. Model reviews, account favourites, roommate profiles and connection requests. Index searchable approved listings, geospatial coordinates, student requests and owner queues.
4. Reservation concurrency. Map room and whole-property exclusivity to the same physical inventory used by bed-level offers. One proposal for nightly stays is a unique inventory-unit and local-night key for each occupied night in a half-open arrival/departure interval. An Express service would transactionally write all affected keys, conditionally transition a booking and record history. An overlapping write must abort the entire operation. Repeated confirmation returns the existing result. Confirm supported time granularity for same-day stays before choosing the final scheme.
5. Authentication. Hash passwords with bcrypt, store session JWT in an HTTP-only cookie, restrict cross-origin access and protect state-changing requests. Recheck blocked status and role on the server. Password reset needs a configured email provider, hashed single-use expiring tokens, rate limits and session invalidation.
6. Integrate public reads first, then accounts and favourites, owner listings and moderation, booking lifecycle, reviews, and roommates. Run frontend tests against service fixtures until each endpoint is ready, then exercise the same flows against a seeded test database.

| API group | Planned operations |
|---|---|
| /auth, /users | Register, login, logout, current session, request/complete password reset, read/update profile and change password |
| /listings | Public list/detail with query filters, sort, coordinates and pagination. Owner list/create/edit/draft/soft-delete, image management, availability and policy updates |
| /favourites | List account's saved properties with availability, idempotently save and remove |
| /bookings | Create request, student/owner lists and details, review, accept/reject, versioned terms, explicit user acceptance, conditional owner confirmation, cancellation and stay history |
| /bookings/:id/payments and refunds | Submit reference, verify or decline, record linked refund or adjustment. Require role, ownership, validation and audit trail |
| /reviews | Public listing reviews, eligible creation, own edits, owner reply and report |
| /roommates | Own profile/visibility, eligible same-city/gender active profiles with overlapping budget, ranked matches and score factors, connections and consent-based contact reveal |
| /owner, /admin | Role-scoped statistics and queues, approval/rejection, block/unblock, reported-content moderation and reference data |

Validation for later phases includes last-unit concurrency, repeated confirmation, revised terms, cancellations, payment claims without verification, conflicting property/room/bed bookings and past-date review gates. The first-release scope includes account-persistent saved listings, a filter-aware results map, an individual location map and password reset. Their implementation follows screen verification and the appropriate service phase.
