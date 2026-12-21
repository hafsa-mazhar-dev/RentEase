import { randomUUID } from "node:crypto";
import Listing from "./models/Listing.js";
import User from "./models/User.js";

// Check the account's current role using the ID from the session.
export async function requireOwner(req, res, next) {
  try {
    const userId = req.session.userId;
    if (!userId) {
      return res.status(401).json({ message: "Not signed in" });
    }

    const user = await User.findById(userId).select("role");
    if (!user) {
      return res.status(401).json({ message: "Not signed in" });
    }

    if (user.role !== "owner") {
      return res.status(403).json({ message: "Only owners can manage properties" });
    }

    req.owner = user;
    next();
  } catch {
    res.status(500).json({ message: "Could not check account" });
  }
}

// Owners can see all their own listings, including pending ones.
export async function getMyListings(req, res) {
  try {
    const listings = await Listing.find({
      owner: req.owner._id,
      isDeleted: { $ne: true },
    })
      .select("-_id -__v -owner -isDeleted")
      .lean();

    res.status(200).json(listings);
  } catch {
    res.status(500).json({ message: "Could not load your listings" });
  }
}

function isValidText(value) {
  return typeof value === "string" && value.trim() !== "";
}

// Amenities and house rules must be lists of nonblank strings.
function isTextList(values) {
  if (!Array.isArray(values)) {
    return false;
  }

  for (const value of values) {
    if (!isValidText(value)) {
      return false;
    }
  }
  return true;
}

// CREATE and UPDATE use the same checks. Only copy fields the owner can edit.
function setListingFields(listing, data) {
  if (!data || Array.isArray(data)) {
    return "Invalid listing information";
  }

  const requiredText = ["title", "type", "city", "area", "university"];
  const optionalText = ["image", "description", "topPhoto", "bottomPhoto"];
  const listFields = ["amenities", "houseRules"];
  const allowedFields = requiredText.concat(optionalText, listFields, ["rent", "available"]);

  // Reject extra fields, including client-supplied IDs and approval status.
  for (const field of Object.keys(data)) {
    if (!allowedFields.includes(field)) {
      return "Unexpected listing field";
    }
  }

  for (const field of requiredText) {
    if (!isValidText(data[field])) {
      return field + " is required and must be text";
    }
    listing[field] = data[field].trim();
  }

  const propertyTypes = ["Hostel", "Private Room", "Shared Room"];
  if (!propertyTypes.includes(listing.type)) {
    return "Invalid property type";
  }

  if (!Number.isFinite(data.rent) || data.rent < 0) {
    return "Rent must be a non-negative number";
  }

  if (!Number.isInteger(data.available) || data.available < 0) {
    return "Available rooms must be a non-negative whole number";
  }

  listing.rent = data.rent;
  listing.available = data.available;

  // Keep any optional fields that were left out of the request.
  for (const field of optionalText) {
    if (data[field] !== undefined) {
      if (!isValidText(data[field])) {
        return field + " must be nonblank text";
      }
      listing[field] = data[field].trim();
    }
  }

  for (const field of listFields) {
    if (data[field] !== undefined) {
      if (!isTextList(data[field])) {
        return field + " must be a list of nonblank text";
      }
      listing[field] = data[field];
    }
  }

  return null;
}

export async function addListing(req, res) {
  const listing = {};
  const errorMessage = setListingFields(listing, req.body);
  if (errorMessage) {
    return res.status(400).json({ message: errorMessage });
  }

  try {
    listing.id = randomUUID();
    listing.owner = req.owner._id;
    listing.status = "Pending";

    const savedListing = await Listing.create(listing);
    res.status(201).json({
      message: "Listing created successfully",
      id: savedListing.id,
      status: savedListing.status,
    });
  } catch {
    res.status(500).json({ message: "Could not create listing" });
  }
}

// Only the owner of this listing can edit it.
export async function updateListing(req, res) {
  try {
    const listing = await Listing.findOne({
      id: req.params.id,
      owner: req.owner._id,
      isDeleted: { $ne: true },
    });

    if (!listing) {
      return res.status(404).json({ message: "Listing not found" });
    }

    const errorMessage = setListingFields(listing, req.body);
    if (errorMessage) {
      return res.status(400).json({ message: errorMessage });
    }

    // Keep the review decision if the owner submits the same details.
    const reviewed = listing.status === "Approved" || listing.status === "Rejected";
    if (reviewed && listing.isModified()) {
      listing.status = "Pending";
      listing.rejectionReason = undefined;
    }

    await listing.save();
    res.status(200).json({
      message: "Listing updated successfully",
      id: listing.id,
      status: listing.status,
    });
  } catch {
    res.status(500).json({ message: "Could not update listing" });
  }
}

// Hide the owner's listing but keep its document in MongoDB.
export async function deleteListing(req, res) {
  try {
    const listing = await Listing.findOne({
      id: req.params.id,
      owner: req.owner._id,
      isDeleted: { $ne: true },
    });

    if (!listing) {
      return res.status(404).json({ message: "Listing not found" });
    }

    listing.isDeleted = true;
    await listing.save();

    res.status(200).json({ message: "Listing deleted successfully" });
  } catch {
    res.status(500).json({ message: "Could not delete listing" });
  }
}
