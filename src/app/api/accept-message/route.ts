// import dbConnect from "@/lib/dbConnect";
// import { getServerSession, User } from "next-auth";
// import { authOptions } from "../auth/[...nextauth]/options";

// import UserModel from "@/models/user.model";

// export async function POST(request: Request) {
//   try {
//     await dbConnect();

//     const session = await getServerSession(authOptions);
//     const user: User = session?.user as User;

//     if (!session || !session.user) {
//       return Response.json(
//         {
//           success: false,
//           message: "User do not exist",
//         },
//         { status: 400 },
//       );
//     }

//     const userId = user._id;

//     const { acceptMessage } = await request.json();

//     if (typeof acceptMessage !== "boolean") {
//       return Response.json(
//         {
//           success: false,
//           message: "Invalid acceptance status",
//         },
//         { status: 400 },
//       );
//     }

//     const updatedUser = await UserModel.findByIdAndUpdate(
//       userId,
//       { isAcceptingMessage: acceptMessage },
//       { new: true },
//     );

//     if (!updatedUser) {
//       return Response.json(
//         {
//           success: false,
//           message: "User do not exist can change acceptMessage status",
//         },
//         { status: 400 },
//       );
//     }
//     return Response.json(
//       {
//         success: true,
//         message: "User acceptance status updated successfully",
//       },
//       { status: 200 },
//     );
//   } catch (error) {
//     console.error("Error while updating acceptance status", error);
//     return Response.json(
//       { success: false, message: "error updating acceptance status of user" },
//       { status: 500 },
//     );
//   }
// }

// export async function GET(request: Request) {
//   try {
//     await dbConnect();

//     const session = await getServerSession(authOptions);
//     const user: User = session?.user as User;

//     if (!session || !session.user) {
//       return Response.json(
//         {
//           success: false,
//           message: "User do not exist",
//         },
//         { status: 400 },
//       );
//     }

//     const userId = user._id;

//     const foundUser = await UserModel.findById(userId);
//     if (!foundUser) {
//       return Response.json(
//         {
//           success: false,
//           message: "User do not exist",
//         },
//         { status: 400 },
//       );
//     }
//     return Response.json(
//       {
//         success: true,
//         isAcceptingMessage: foundUser.isAcceptingMessage,
//       },
//       { status: 200 },
//     );
//   } catch (error) {
//     console.error("Error while getting user acceptance status", error);
//     return Response.json(
//       { success: false, message: "Error while getting user acceptance status" },
//       { status: 500 },
//     );
//   }
// }

import dbConnect from "@/lib/dbConnect";
import { getServerSession, User } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/options";
import UserModel from "@/models/user.model";

// Update acceptance status (LOGIN REQUIRED)
export async function POST(request: Request) {
  try {
    await dbConnect();

    const session = await getServerSession(authOptions);
    const user = session?.user as User | undefined;

    if (!user) {
      return Response.json(
        { success: false, message: "Unauthorized" },
        { status: 401 },
      );
    }

    const { acceptMessage } = await request.json();

    if (typeof acceptMessage !== "boolean") {
      return Response.json(
        { success: false, message: "Invalid acceptance status" },
        { status: 400 },
      );
    }

    const updatedUser = await UserModel.findByIdAndUpdate(
      user._id,
      { isAcceptingMessage: acceptMessage },
      { new: true },
    );

    if (!updatedUser) {
      return Response.json(
        { success: false, message: "User not found" },
        { status: 404 },
      );
    }

    return Response.json({
      success: true,
      message: "Acceptance status updated successfully",
    });
  } catch (error) {
    console.error("Error updating acceptance status:", error);

    return Response.json(
      { success: false, message: "Error updating acceptance status" },
      { status: 500 },
    );
  }
}

// Check acceptance status
export async function GET(request: Request) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const username = searchParams.get("username");

    // PUBLIC REQUEST: Anyone can check another user's status
    if (username) {
      const foundUser = await UserModel.findOne({ username }).select(
        "isAcceptingMessage",
      );

      if (!foundUser) {
        return Response.json(
          { success: false, message: "User not found" },
          { status: 404 },
        );
      }

      return Response.json({
        success: true,
        isAcceptingMessage: foundUser.isAcceptingMessage,
      });
    }

    // PRIVATE REQUEST: Logged-in user checks their own status
    const session = await getServerSession(authOptions);
    const user = session?.user as User | undefined;

    if (!user) {
      return Response.json(
        { success: false, message: "Unauthorized" },
        { status: 401 },
      );
    }

    const foundUser = await UserModel.findById(user._id);

    if (!foundUser) {
      return Response.json(
        { success: false, message: "User not found" },
        { status: 404 },
      );
    }

    return Response.json({
      success: true,
      isAcceptingMessage: foundUser.isAcceptingMessage,
    });
  } catch (error) {
    console.error("Error getting acceptance status:", error);

    return Response.json(
      { success: false, message: "Error getting acceptance status" },
      { status: 500 },
    );
  }
}
