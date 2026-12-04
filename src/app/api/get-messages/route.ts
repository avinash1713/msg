import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/options";
import UserModel from "@/models/user.model";
import { User } from "next-auth";
import connectDB from "@/lib/dbConnect";
import mongoose from "mongoose";

export async function GET(request: Request) {
  await connectDB();

  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    return Response.json(
      { success: false, message: "Not Authenticated User" },
      { status: 401 },
    );
  }

  const user = session.user as User & { _id: string };

  try {
    if (!user._id || !mongoose.Types.ObjectId.isValid(user._id)) {
      return Response.json(
        { success: false, message: "Invalid user ID" },
        { status: 400 },
      );
    }

    const userId = new mongoose.Types.ObjectId(user._id);

    const messages = await UserModel.aggregate([
      { $match: { _id: userId } },
      { $unwind: "$messages" },
      { $sort: { "messages.createdAt": -1 } },
      {
        $group: {
          _id: "$_id",
          messages: { $push: "$messages" },
        },
      },
    ]);

    if (messages.length === 0) {
      const foundUser = await UserModel.exists({ _id: userId });

      if (!foundUser) {
        return Response.json(
          { success: false, message: "User not found" },
          { status: 404 },
        );
      }

      return Response.json({ success: true, messages: [] }, { status: 200 });
    }

    return Response.json(
      {
        success: true,
        messages: messages[0].messages,
      },
      { status: 200 },
    );
  } catch (error) {
    console.log("Unexpected error:", error);

    return Response.json(
      { success: false, message: "Error in getting messages" },
      { status: 500 },
    );
  }
}
