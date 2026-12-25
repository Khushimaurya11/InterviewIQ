import User from "../models/user.model.js";
import genToken from "../config/token.js";

const isProduction =
  process.env.NODE_ENV === "production" ||
  process.env.RENDER === "true" ||
  (process.env.CLIENT_URL || "").startsWith("https://");

const cookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
};

/**
 * Signs in or registers a user via Google details and issues an HTTP-only JWT cookie.
 */
export const googleAuth = async (req, res) => {
  try {
    const { name, email, profilePicture } = req.body;

    if (!name || !email) {
      return res.status(400).json({
        success: false,
        message: "Name and email are required",
      });
    }

    let user = await User.findOne({ email });

    if (!user) {
      user = await User.create({
        name,
        email,
        profilePicture,
      });
    }

    const token = genToken(user._id);

    res.cookie("token", token, {
      ...cookieOptions,
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
    });

    return res.status(200).json({
      success: true,
      message: "Authentication successful",
      user,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: `Google auth error: ${error.message}`,
    });
  }
};

/**
 * Clears the authentication JWT cookie to log the user out.
 */
export const logout = async (req, res) => {
  try {
    res.clearCookie("token", cookieOptions);

    return res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: `Logout error: ${error.message}`,
    });
  }
};
