import argon2 from "argon2";
import Listing, { publicListingFilter } from "./models/Listing.js";
import User from "./models/User.js";

// Check that the API is running.
export function healthCheck(req, res) {
  res.json({ message: "RentEase API is running" });
}

// Return only public listings.
export async function getAllListings(req, res) {
  try {
    const listings = await Listing.find(publicListingFilter)
      .select("-_id -__v -owner -status -isDeleted -rejectionReason")
      .lean();
    res.status(200).json(listings);
  } catch {
    res.status(500).json({ message: "Could not load listings" });
  }
}

// Find a listing using the listing ID in the URL.
export async function getListingById(req, res) {
  try {
    const listing = await Listing.findOne({ id: req.params.id, ...publicListingFilter })
      .select("-_id -__v -owner -status -isDeleted -rejectionReason")
      .lean();
    if (!listing) {
      return res.status(404).json({ message: "Listing not found" });
    }

    res.status(200).json(listing);
  } catch {
    res.status(500).json({ message: "Could not load listing" });
  }
}

// Validate the signup details and store a hash of the password.
export async function signup(req, res) {
  try {
    const { fullName, email, phone, role, password } = req.body ?? {};
    const fields = [fullName, email, phone, role, password];

    for (const field of fields) {
      if (typeof field !== "string") {
        return res.status(400).json({ message: "All signup fields are required and must be text" });
      }

      if (field.trim() === "") {
        return res.status(400).json({ message: "All signup fields are required and must be text" });
      }
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({ message: "Enter a valid email address" });
    }

    // Admin accounts cannot be created through public signup.
    if (role !== "student" && role !== "owner") {
      return res.status(400).json({ message: "Role must be student or owner" });
    }

    const passwordHash = await argon2.hash(password);

    await User.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      role,
      passwordHash,
    });

    res.status(201).json({ message: "Account created successfully" });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "Email is already registered" });
    }
    res.status(500).json({ message: "Could not create account" });
  }
}

// Verify the password before starting a new session.
export async function login(req, res) {
  try {
    const { email, password } = req.body ?? {};
    const fields = [email, password];

    for (const field of fields) {
      if (typeof field !== "string") {
        return res.status(400).json({ message: "Email and password are required and must be text" });
      }

      if (field.trim() === "") {
        return res.status(400).json({ message: "Email and password are required and must be text" });
      }
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select("+passwordHash");

    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const passwordMatches = await argon2.verify(user.passwordHash, password);
    if (!passwordMatches) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // Replace the old session ID when the user signs in.
    req.session.regenerate((regenerateError) => {
      if (regenerateError) {
        req.session = null;
        return res.status(500).json({ message: "Could not start session" });
      }

      req.session.userId = user.id;

      // Wait for MongoDB to save the session before replying.
      req.session.save((saveError) => {
        if (saveError) {
          // Prevent the middleware from sending a cookie for a failed login.
          req.session = null;
          return res.status(500).json({ message: "Could not start session" });
        }

        res.status(200).json({ message: "Credentials verified" });
      });
    });
  } catch {
    res.status(500).json({ message: "Could not verify credentials" });
  }
}

// Remove this session and clear its cookie in the browser.
export function logout(req, res) {
  const cookie = req.session.cookie;

  req.session.destroy((error) => {
    if (error) {
      return res.status(500).json({ message: "Could not log out" });
    }

    // express-session uses connect.sid by default.
    res.clearCookie("connect.sid", {
      path: cookie.path,
      httpOnly: cookie.httpOnly,
      sameSite: cookie.sameSite,
      secure: cookie.secure,
    });

    res.status(200).json({ message: "Logged out successfully" });
  });
}

// Use the session to look up the signed-in user.
export async function getCurrentUser(req, res) {
  try {
    const userId = req.session.userId;
    if (!userId) {
      return res.status(401).json({ message: "Not signed in" });
    }

    const user = await User.findById(userId).select("fullName email role");
    if (!user) {
      return res.status(401).json({ message: "Not signed in" });
    }

    res.status(200).json({
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
    });
  } catch {
    res.status(500).json({ message: "Could not load user" });
  }
}
