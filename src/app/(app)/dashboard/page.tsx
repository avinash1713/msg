"use client";
import MessageCard from "@/components/MessageCard";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/components/ui/toast";
import { Message } from "@/models/user.model";
import { acceptMessageSchema } from "@/schemas/acceptMessageSchema";
import { ApiResponse } from "@/types/ApiResponse";

import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { Loader2, RefreshCcw } from "lucide-react";
import { User } from "next-auth";
import { useSession } from "next-auth/react";
import React, { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";

function page() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSwitchLoading, setIsSwitchLoading] = useState(false);
  const [baseUrl, setBaseUrl] = useState("");

  const { data: session } = useSession();

  const form = useForm({
    resolver: zodResolver(acceptMessageSchema),
    defaultValues: { acceptMessages: false },
  });

  const { watch, setValue } = form;
  const acceptMessages = watch("acceptMessages");

  //get website url
  useEffect(() => {
    setBaseUrl(window.location.origin);
  }, []);

  //delete message form ui
  const handleDeleteMessage = (messageId: string) => {
    setMessages((prevMessage) =>
      prevMessage.filter((message) => message._id.toString() !== messageId),
    );
  };

  //fetch accept message setting
  const fetchAcceptMessage = useCallback(async () => {
    setIsSwitchLoading(true);
    try {
      const response = await axios.get(`/api/accept-message`);
      setValue("acceptMessages", response?.data.isAcceptingMessage);
    } catch (error) {
      console.error("Error fetching accept message:", error);
      toast.add({
        title: "Error",
        description: "Failed to fetch message settings",
      });
    } finally {
      setIsSwitchLoading(false);
    }
  }, [setValue]);

  //fetch message
  const fetchMessage = useCallback(async (refresh: boolean = false) => {
    setIsLoading(true);
    try {
      const response = await axios.get(`/api/get-messages`);
      setMessages(response.data.messages || []);

      if (refresh) {
        toast.add({
          title: "Refreshed Message",
          description: "Showing latest message",
        });
      }
    } catch (error) {
      console.error("Error fetching  message:", error);
      toast.add({
        title: "Error",
        description: "Failed to fetch message ",
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!session || !session.user) return;
    (fetchMessage(), fetchAcceptMessage());
  }, [session, fetchMessage, fetchAcceptMessage]);

  const handleSwitchChange = async (checked: boolean) => {
    setIsSwitchLoading(true);
    try {
      const response = await axios.post<ApiResponse>(`/api/accept-message`, {
        acceptMessage: checked,
      });
      setValue("acceptMessages", checked);
    } catch (error) {
      console.error("Error fetching  message:", error);
      toast.add({
        title: "Error",
        description: "Failed to change switch ",
      });
    } finally {
      setIsSwitchLoading(false);
    }
  };

  //get user form session
  const user = session?.user as User;
  const username = user?.username;

  //get profile url
  const profileUrl = baseUrl && username ? `${baseUrl}/u/${username}` : "";

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(profileUrl);

      toast.add({
        title: "URL copied",
        description: "Profile URL has been copied to clipboard",
      });
    } catch {
      toast.add({
        title: "Error",
        description: "Failed to copy URL",
      });
    }
  };
  if (!session || !session.user) {
    return <div>Please Login</div>;
  }

  return (
    <div className="my-8 mx-4 md:mx-8 lg:mx-auto p-6 bg-white rounded w-full max-w-6xl">
      <h1 className="text-4xl mb-4 font-bold">User Dashboard</h1>

      {/* Profile URL */}
      <div className="mb-4">
        <h2 className="text-lg font-semibold mb-2">Copy your unique Link</h2>

        <div className="flex items-center">
          <input
            type="text"
            value={profileUrl}
            disabled
            className="input input-bordered w-full p-2 mr-2 bg-slate-100"
          />

          <Button onClick={copyToClipboard} disabled={!profileUrl}>
            Copy
          </Button>
        </div>
      </div>

      {/* Accept messages switch */}
      <div className="flex items-center">
        <Switch
          checked={acceptMessages}
          onCheckedChange={handleSwitchChange}
          disabled={isSwitchLoading}
        />

        <span className="ml-2">
          Accept Messages: {acceptMessages ? "On" : "Off"}
        </span>

        {isSwitchLoading && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
      </div>

      <Separator />

      {/* Refresh messages */}
      <Button
        className="mt-4"
        variant="outline"
        onClick={() => fetchMessage(true)}
        disabled={isLoading}
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <RefreshCcw className="h-4 w-4" />
        )}
      </Button>

      {/* Display messages */}
      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-6">
        {messages.length > 0 ? (
          messages.map((message) => (
            <MessageCard
              key={message._id.toString()}
              message={message}
              onMessageDelete={handleDeleteMessage}
            />
          ))
        ) : (
          <p>No messages to display</p>
        )}
      </div>
    </div>
  );
}

export default page;
