import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { validatePassword, hashPassword } from "@/lib/password";
import { signToken } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const { email, otp, newPassword } = await req.json();

    if (!email || !otp || !newPassword) {
      return NextResponse.json(
        { error: "Email, verification code, and new password are required." },
        { status: 400 }
      );
    }

    // Validate strong password rules for new password
    const validation = validatePassword(newPassword);
    if (!validation.isValid) {
      return NextResponse.json(
        { error: validation.errors[0], details: validation.errors },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();
    await connectDB();

    const user = await User.findOne({ email: cleanEmail });

    if (!user || !user.otp || user.otp !== otp.trim()) {
      return NextResponse.json(
        { error: "Invalid verification code. Please check your email and try again." },
        { status: 400 }
      );
    }

    if (user.otpExpires && new Date() > new Date(user.otpExpires)) {
      return NextResponse.json(
        { error: "Verification code has expired. Please request a new code." },
        { status: 400 }
      );
    }

    // Hash new password with bcrypt
    const passwordHash = await hashPassword(newPassword);

    user.passwordHash = passwordHash;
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
      message: "Password reset successfully!",
      user: {
        id: user._id.toString(),
        email: user.email,
        userType: user.userType,
      },
    });

    // Set HTTP-Only Session Cookie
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
    console.error("Error resetting password:", err);
    return NextResponse.json(
      { error: err.message || "Failed to reset password" },
      { status: 500 }
    );
  }
}
