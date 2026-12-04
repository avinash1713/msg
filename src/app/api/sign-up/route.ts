import { SendVerificationEmail } from "@/helpers/sendVerificationEmail";
import dbConnect from "@/lib/dbConnect";
import UserModel from "@/models/user.model";
import { signUpSchema } from "@/schemas/signUpSchema";
import bcrypt from "bcryptjs";

export async function POST(request: Request) {
  await dbConnect();
  try {
    const body = await request.json();

    const result = signUpSchema.safeParse(body);
    if (!result.success) {
      return Response.json(
        {
          success: false,
          message: "Validation failed",
        },
        { status: 400 },
      );
    }
    const { username, email, password } = result.data;

    const userexisting = await UserModel.findOne({
      username,
      isVerified: true,
    });
    if (userexisting) {
      return Response.json(
        {
          success: false,
          message: "User already exisits and is verified ",
        },
        { status: 409 },
      );
    }

    const existingByEmail = await UserModel.findOne({ email });
    // Generate new verification code
    const verifyCode = Math.floor(100000 + Math.random() * 900000).toString();

    const expiryDate = new Date(Date.now() + 3600000);

    // Existing unverified user: update verification details
    const hashedPassword = await bcrypt.hash(password, 10);

    if (existingByEmail) {
      if (existingByEmail.isVerified) {
        return Response.json(
          {
            success: false,
            message: "User already exists and is verified",
          },
          { status: 404 },
        );
      } else {
        existingByEmail.password = hashedPassword;
        existingByEmail.verifyCode = verifyCode;
        existingByEmail.verifyCodeExpiry = expiryDate;
        existingByEmail.username = username;

        await existingByEmail.save();
      }
    } else {
      //   const hashedPassword = await bcrypt.hash(password, 10);
      //   const verifyCode = Math.floor(100000 + Math.random() * 900000).toString();

      //   const expiryDate = new Date(Date.now() + 3600000);

      const newUser = new UserModel({
        username: username,
        email: email,
        password: hashedPassword,
        verifyCode: verifyCode,
        verifyCodeExpiry: expiryDate,
        isVerified: false,
        isAcceptingMessage: true,
        messages: [],
      });

      await newUser.save();
    }
    const emailResponse = await SendVerificationEmail(
      email,
      username,
      verifyCode,
    );

    if (!emailResponse.success) {
      return Response.json(
        { success: false, message: "Error sending verification email" },
        { status: 400 },
      );
    }
    return Response.json(
      {
        success: true,
        message:
          "User created successfully,Verification email sent successfully. Please verify your account.",
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error while registering user", error);
    return Response.json(
      { success: false, message: "error registering user" },
      { status: 500 },
    );
  }
}
