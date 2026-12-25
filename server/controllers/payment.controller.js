import crypto from "crypto";
import Payment from "../models/payment.model.js";
import User from "../models/user.model.js";
import getRazorpayInstance from "../services/razorpay.service.js";

const PLANS = {
  basic: {
    name: "Starter Pack",
    amount: 199,
    credits: 200,
  },
  pro: {
    name: "Pro Pack",
    amount: 499,
    credits: 600,
  },
};

export const createOrder = async (req, res) => {
  try {
    const { planId } = req.body;
    const plan = PLANS[planId];

    if (!plan) {
      return res.status(400).json({ message: "Invalid plan selected." });
    }

    const razorpay = getRazorpayInstance();

    const options = {
      amount: plan.amount * 100, // Razorpay accepts amount in paise
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    };

    const order = await razorpay.orders.create(options);

    await Payment.create({
      userId: req.userId,
      planId,
      amount: plan.amount,
      credits: plan.credits,
      razorpayOrderId: order.id,
      status: "created",
    });

    return res.status(200).json({
      order,
      keyId: process.env.RAZORPAY_KEY_ID,
      planName: plan.name,
    });
  } catch (error) {
    console.error("Create Razorpay order error:", error.message);
    return res.status(500).json({
      message: `Failed to create payment order: ${error.message}`,
    });
  }
};

export const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ message: "Missing payment details." });
    }

    const body = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ message: "Invalid payment signature." });
    }

    const payment = await Payment.findOne({
      razorpayOrderId: razorpay_order_id,
    });

    if (!payment) {
      return res.status(404).json({ message: "Payment record not found." });
    }

    if (payment.userId.toString() !== req.userId.toString()) {
      return res.status(403).json({ message: "Unauthorized payment." });
    }

    if (payment.status === "paid") {
      const existingUser = await User.findById(req.userId);
      return res.status(200).json({
        success: true,
        message: "Payment already verified.",
        user: existingUser,
      });
    }

    payment.status = "paid";
    payment.razorpayPaymentId = razorpay_payment_id;
    await payment.save();

    const updatedUser = await User.findByIdAndUpdate(
      req.userId,
      { $inc: { credits: payment.credits } },
      { new: true }
    );

    return res.status(200).json({
      success: true,
      message: "Payment verified and credits added.",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Verify Razorpay payment error:", error.message);
    return res.status(500).json({
      message: `Failed to verify payment: ${error.message}`,
    });
  }
};
