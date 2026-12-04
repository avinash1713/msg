import { resend } from "@/lib/resend";
import { ApiResponse } from "@/types/ApiResponse";

import VerificationEmail from "../../emails/verificationEmail";

export async function SendVerificationEmail(
  email: string,
  username: string,
  verifycode: string,
): Promise<ApiResponse> {
  try {
    const { data, error } = await resend.emails.send({
      from: "Acme <onboarding@resend.dev>",
      to: email,
      subject: "Mystry Message | Verification Code",
      react: VerificationEmail({ username: username, otp: verifycode }),
    });
    return {
      success: true,
      message: "verification email sent successfully",
    };
  } catch (error) {
    return { success: false, message: "Error sending email" };
  }
}
