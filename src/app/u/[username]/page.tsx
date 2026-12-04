"use client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import axios from "axios";
import { useParams } from "next/navigation";
import React, { useEffect, useState } from "react";

function page() {
  const params = useParams<{ username: string }>();
  const username = params.username;

  const [isAccepting, setIsAccepting] = useState(false);
  const [isChecking, setIsChecking] = useState(true);
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);

  // Check whether the recipient is accepting messages
  useEffect(() => {
    const checkAcceptance = async () => {
      try {
        const response = await axios.get(
          `/api/accept-message?username=${username}`,
        );

        setIsAccepting(response.data.isAcceptingMessage);
      } catch (error) {
        console.error("Error checking acceptance:", error);
      } finally {
        setIsChecking(false);
      }
    };
    checkAcceptance();
  }, [username]);

  const sendMessageToUser = async () => {
    try {
      const response = await axios.get(
        `/api/accept-message?username=${username}`,
      );

      setIsAccepting(response.data.isAcceptingMessage);

      if (!response.data.isAcceptingMessage) {
        toast.add({
          title: "Messages are disabled",
          description: "This user is not accepting messages right now.",
        });
        return;
      }
      if (!message.trim()) {
        toast.add({
          title: "Empty message",
          description: "Please enter the message",
        });
        return;
      }

      setIsSending(true);

      const result = await axios.post(`/api/send-message`, {
        username: username,
        content: message,
      });

      toast.add({
        title: "Success",
        description: result.data.message,
      });

      setMessage("");
    } catch (error) {
      const errorMessage = axios.isAxiosError(error)
        ? error.response?.data?.message
        : undefined;

      toast.add({
        title: "Error",
        description: errorMessage || "Failed to send message",
      });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white px-6">
      <div className="w-full max-w-2xl text-center">
        <h1 className="mb-6 text-4xl font-bold text-black">Public profile</h1>

        <p className="mb-5 text-lg text-black">
          Send anonymous message to{" "}
          <span className="font-semibold">{username}</span>
        </p>

        {isChecking && (
          <p className="mb-4 text-sm text-gray-500">
            Checking message availability...
          </p>
        )}

        <div className="space-y-5">
          <Input
            type="text"
            placeholder="Write your anonymous message..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="h-14 border-gray-300 bg-gray-100 text-black"
          />

          <div className="flex justify-center">
            <Button
              onClick={sendMessageToUser}
              disabled={isSending}
              className="bg-black px-6 text-white hover:bg-gray-800"
            >
              {isSending ? "Sending..." : "Send Message"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default page;
