import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import connectDB from "./config/connectDb.js";
import authRouter from "./routes/auth.route.js";
import userRouter from "./routes/user.route.js";
import interviewRouter from "./routes/interview.route.js";
import paymentRouter from "./routes/payment.route.js";

// Load environment variables from server/.env before reading process.env
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Allow requests from the React frontend and permit cookies/credentials
app.use(cors({
    origin: [
        "http://localhost:5173",
        "https://interviewiq-client-qg6e.onrender.com"
    ],
    credentials: true
}));

// Parse incoming JSON request bodies and cookies
app.use(express.json());
app.use(cookieParser());

// Health check route to verify the API server is running
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "InterviewIQ server is running",
    timestamp: new Date().toISOString(),
  });
});

// API routes
app.use("/api/auth", authRouter);
app.use("/api/user", userRouter);
app.use("/api/interview", interviewRouter);
app.use("/api/payment", paymentRouter);

// Connect to MongoDB Atlas first, then start listening for requests
const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
};

startServer();
