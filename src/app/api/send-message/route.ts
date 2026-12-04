import dbConnect from "@/lib/dbConnect";
import UserModel, { Message } from "@/models/user.model";

export async function POST(request: Request) {
  try {
    await dbConnect();
    const { username, content } = await request.json();

    const user = await UserModel.findOne({ username });
    if (!user) {
      return Response.json(
        {
          success: false,
          mesaage: "user not found",
        },
        { status: 400 },
      );
    }
    if (!user.isAcceptingMessage) {
      return Response.json(
        {
          success: false,
          message: "user in not currently accepting message",
        },
        { status: 400 },
      );
    }

    const newMessage = { content, createdAt: new Date() };
    user.messages.push(newMessage as Message);
    await user.save();

    return Response.json(
      {
        success: true,
        message: "message sent successfully",
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error while sending user", error);
    return Response.json(
      { success: false, message: "error sending message" },
      { status: 500 },
    );
  }
}
