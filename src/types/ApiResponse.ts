import { Message } from "@/models/user.model";

export interface ApiResponse {
  isAcceptingMessage?: boolean;
  success?: boolean;
  message?: string;
  messages?: Array<Message>;
}
