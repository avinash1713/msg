import dbConnect from "@/lib/dbConnect";
import UserModel from "@/models/user.model";
import { usernameValidation } from "@/schemas/signUpSchema";
import { success, z } from "zod";

const usernameQuerySchema = z.object({ username: usernameValidation });
export async function GET(request: Request) {
  await dbConnect();
  try {
    const { searchParams } = new URL(request.url);
    const queryParam = { username: searchParams.get("username") };

    //zod validation
    const result = usernameQuerySchema.safeParse(queryParam);

    if (!result.success) {
      const usernameErrors = result.error.format().username?._errors || [];
      return Response.json(
        {
          success: false,
          message:
            usernameErrors.length > 0
              ? usernameErrors.join(", ")
              : "Invalid query parameters",
        },
        { status: 400 },
      );
    }
    const { username } = result.data;

    const existingVerifiedUsername = await UserModel.findOne({
      username,
      isVerified: true,
    });
    if (existingVerifiedUsername) {
      return Response.json(
        { success: false, message: "username with this name exists" },
        { status: 400 },
      );
    }
    return Response.json(
      { success: true, message: "username available" },
      { status: 200 },
    );
  } catch (error: any) {
    console.error("Error while checking username", error);
    return Response.json(
      { success: false, message: "error checking username" },
      { status: 500 },
    );
  }
}
