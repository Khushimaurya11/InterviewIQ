import jwt from "jsonwebtoken";

/**
 * Generates a signed JWT token containing the user's MongoDB _id.
 */
const genToken = (userId) => {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not defined in .env");
    }

    const token = jwt.sign({ userId }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    return token;
  } catch (error) {
    console.error("Token generation error:", error.message);
    throw error;
  }
};

export default genToken;
