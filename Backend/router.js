import express from "express";
import { requireAdmin, getPendingListings, reviewListing } from "./adminController.js";
import { requireOwner, addListing, getMyListings, updateListing, deleteListing } from "./listingController.js";
import {
  healthCheck,
  getAllListings,
  getListingById,
  signup,
  login,
  logout,
  getCurrentUser,
} from "./controller.js";
import {
  requireStudent,
  getFavourites,
  addFavourite,
  removeFavourite,
} from "./favouriteController.js";

export const publicRouter = express.Router();
export const authRouter = express.Router();
export const favouritesRouter = express.Router();
export const adminRouter = express.Router();

// Apply sessions only to owner routes so public listings stay accessible.
export function createOwnerListingsRouter(sessionMiddleware) {
  const router = express.Router();
  router.get("/mine", sessionMiddleware, requireOwner, getMyListings);
  router.post("/", sessionMiddleware, requireOwner, express.json(), addListing);
  router.put("/:id", sessionMiddleware, requireOwner, express.json(), updateListing);
  router.delete("/:id", sessionMiddleware, requireOwner, deleteListing);
  return router;
}

// server.js adds /api to these paths.
publicRouter.get("/health", healthCheck);
publicRouter.get("/listings", getAllListings);
publicRouter.get("/listings/:id", getListingById);

// server.js adds /api/auth and runs the session middleware first.
authRouter.post("/signup", express.json(), signup);
authRouter.post("/login", express.json(), login);
authRouter.post("/logout", logout);
authRouter.get("/me", getCurrentUser);

// All routes under /api/favourites require a signed-in student.
favouritesRouter.use(requireStudent);
favouritesRouter.get("/", getFavourites);
favouritesRouter.post("/:id", addFavourite);
favouritesRouter.delete("/:id", removeFavourite);

adminRouter.use(requireAdmin);
adminRouter.get("/listings", getPendingListings);
adminRouter.patch("/listings/:id/review", express.json(), reviewListing);
