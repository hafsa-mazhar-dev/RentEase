import Listing, { publicListingFilter } from "./models/Listing.js";
import User from "./models/User.js";

// Use the session for the account ID and MongoDB for the current role.
export async function requireStudent(req, res, next) {
  try {
    const userId = req.session.userId;
    if (!userId) {
      return res.status(401).json({ message: "Not signed in" });
    }

    const user = await User.findById(userId).select("role favourites");
    if (!user) {
      return res.status(401).json({ message: "Not signed in" });
    }

    if (user.role !== "student") {
      return res.status(403).json({ message: "Only students can manage favourites" });
    }

    req.student = user;
    next();
  } catch {
    res.status(500).json({ message: "Could not check account" });
  }
}

// Skip deleted properties while keeping the student's original save order.
export async function getFavourites(req, res) {
  try {
    const savedIds = req.student.favourites;
    if (savedIds.length === 0) {
      return res.status(200).json([]);
    }

    const deletedIds = await Listing.distinct("id", {
      id: { $in: savedIds },
      isDeleted: true,
    });

    const favourites = [];
    for (const id of savedIds) {
      if (!deletedIds.includes(id)) {
        favourites.push(id);
      }
    }

    res.status(200).json(favourites);
  } catch {
    res.status(500).json({ message: "Could not load favourites" });
  }
}

export async function addFavourite(req, res) {
  try {
    const listingId = req.params.id;
    const listing = await Listing.exists({ id: listingId, ...publicListingFilter });
    if (!listing) {
      return res.status(404).json({ message: "Listing not found" });
    }

    // Add the ID only if it is not already in the array.
    const result = await User.updateOne(
      { _id: req.student._id, role: "student" },
      { $addToSet: { favourites: listingId } }
    );

    if (result.matchedCount === 0) {
      return res.status(401).json({ message: "Not signed in" });
    }

    res.status(200).json({ message: "Favourite added successfully" });
  } catch {
    res.status(500).json({ message: "Could not add favourite" });
  }
}

export async function removeFavourite(req, res) {
  try {
    const listingId = req.params.id;

    // Students can remove an ID even after the listing has been deleted.
    const result = await User.updateOne(
      { _id: req.student._id, role: "student" },
      { $pull: { favourites: listingId } }
    );

    if (result.matchedCount === 0) {
      return res.status(401).json({ message: "Not signed in" });
    }

    res.status(200).json({ message: "Favourite removed successfully" });
  } catch {
    res.status(500).json({ message: "Could not remove favourite" });
  }
}
