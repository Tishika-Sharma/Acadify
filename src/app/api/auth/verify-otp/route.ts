import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { signToken } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const { email, otp } = await req.json();

    if (!email || !otp) {
      return NextResponse.json(
        { error: "Email and OTP code are required." },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();
    await connectDB();

    const user = await User.findOne({ email: cleanEmail });

    if (!user || !user.otp || user.otp !== otp.trim()) {
      return NextResponse.json(
        { error: "Invalid verification code. Please check and try again." },
        { status: 400 }
      );
    }

    if (user.otpExpires && new Date() > new Date(user.otpExpires)) {
      return NextResponse.json(
        { error: "Verification code has expired. Please request a new code." },
        { status: 400 }
      );
    }

    // Mark verified & clear OTP
    user.isVerified = true;
    user.otp = undefined;
    user.otpExpires = undefined;
    await user.save();

    // Create session token
    const token = signToken({
      userId: user._id.toString(),
      email: user.email,
      userType: user.userType,
    });

    const response = NextResponse.json({
      success: true,
      message: "Verified successfully",
      user: {
        id: user._id.toString(),
        email: user.email,
        userType: user.userType,
      },
    });

    // Set HTTP-Only Cookie
    response.cookies.set({
      name: "acadify_session",
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 30 * 24 * 60 * 60, // 30 days
      path: "/",
    });

    return response;
  } catch (err: any) {
    console.error("Error verifying OTP:", err);
    return NextResponse.json(
      { error: err.message || "Failed to verify OTP code" },
      { status: 500 }
    );
  }
}
