import Listing from "./models/Listing.js";
import User from "./models/User.js";

// Check the current database role for the signed-in account.
export async function requireAdmin(req, res, next) {
  try {
    const userId = req.session.userId;
    if (!userId) {
      return res.status(401).json({ message: "Not signed in" });
    }

    const user = await User.findById(userId).select("role");
    if (!user) {
      return res.status(401).json({ message: "Not signed in" });
    }

    if (user.role !== "admin") {
      return res.status(403).json({ message: "Only admins can review listings" });
    }

    next();
  } catch {
    res.status(500).json({ message: "Could not check account" });
  }
}

// Show only properties waiting for review.
export async function getPendingListings(req, res) {
  if (req.query.status !== "pending") {
    return res.status(400).json({ message: "Use status=pending" });
  }

  try {
    const listings = await Listing.find({
      status: "Pending",
      isDeleted: { $ne: true },
    })
      .select("-_id -__v -owner -isDeleted -rejectionReason")
      .lean();

    res.status(200).json(listings);
  } catch {
    res.status(500).json({ message: "Could not load pending listings" });
  }
}

// Apply a decision only to a property that is still pending.
export async function reviewListing(req, res) {
  const { status, rejectionReason } = req.body ?? {};
  if (status !== "Approved" && status !== "Rejected") {
    return res.status(400).json({ message: "Status must be Approved or Rejected" });
  }

  if (status === "Rejected") {
    if (typeof rejectionReason !== "string" || rejectionReason.trim() === "") {
      return res.status(400).json({ message: "A rejection reason is required" });
    }
  }

  try {
    const pendingListing = {
      id: req.params.id,
      status: "Pending",
      isDeleted: { $ne: true },
    };
    const listing = await Listing.findOne(pendingListing);
    if (!listing) {
      return res.status(404).json({ message: "Pending listing not found" });
    }

    listing.status = status;
    if (status === "Rejected") {
      listing.rejectionReason = rejectionReason.trim();
    } else {
      listing.rejectionReason = undefined;
    }

    // Check again on save in case someone just reviewed or deleted it.
    listing.$where = pendingListing;
    await listing.save();
    res.status(200).json({ message: "Listing reviewed successfully", status: listing.status });
  } catch (error) {
    if (error.name === "DocumentNotFoundError") {
      return res.status(404).json({ message: "Pending listing not found" });
    }
    res.status(500).json({ message: "Could not review listing" });
  }
}
