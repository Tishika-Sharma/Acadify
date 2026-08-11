import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { validatePassword, hashPassword } from "@/lib/password";
import { sendOTPEmail } from "@/lib/email";

export async function POST(req: Request) {
  try {
    const { name, email, password, userType = "school" } = await req.json();

    if (!email || typeof email !== "string" || !email.includes("@")) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    // Validate strong password requirements
    const passwordValidation = validatePassword(password || "");
    if (!passwordValidation.isValid) {
      return NextResponse.json(
        {
          error: passwordValidation.errors[0],
          details: passwordValidation.errors,
        },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();
    await connectDB();

    const existingUser = await User.findOne({ email: cleanEmail });
    if (existingUser && existingUser.isVerified) {
      return NextResponse.json(
        { error: "An account with this email already exists. Please sign in." },
        { status: 400 }
      );
    }

    // Hash password with bcrypt
    const passwordHash = await hashPassword(password);

    // Generate 6-digit random OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    let user = existingUser;
    if (!user) {
      user = await User.create({
        email: cleanEmail,
        passwordHash,
        name: name ? name.trim() : "",
        userType: ["school", "college", "certification"].includes(userType) ? userType : "school",
        otp,
        otpExpires,
        isVerified: false,
      });
    } else {
      user.passwordHash = passwordHash;
      user.name = name ? name.trim() : user.name;
      user.userType = ["school", "college", "certification"].includes(userType) ? userType : user.userType;
      user.otp = otp;
      user.otpExpires = otpExpires;
      await user.save();
    }

    await sendOTPEmail(cleanEmail, otp);

    return NextResponse.json({
      success: true,
      message: `Verification code sent to ${cleanEmail}`,
    });
  } catch (err: any) {
    console.error("Error in signup API:", err);
    return NextResponse.json(
      { error: err.message || "Failed to process sign up" },
      { status: 500 }
    );
  }
}
