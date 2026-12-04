"use client";
import { verifySchema } from "@/schemas/verifySchema";
import { zodResolver } from "@hookform/resolvers/zod";
import axios, { AxiosError } from "axios";

import * as z from "zod";
import { toast } from "@/components/ui/toast";
import { ApiResponse } from "@/types/ApiResponse";

import { useParams } from "next/navigation";
import { useRouter } from "next/navigation";
import React from "react";
import { useForm, Controller } from "react-hook-form";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldLabel,
  FieldDescription,
  FieldError,
  FieldGroup,
} from "@/components/ui/field";

function page() {
  const router = useRouter();
  const params = useParams<{ username: string }>();

  const form = useForm<z.infer<typeof verifySchema>>({
    resolver: zodResolver(verifySchema),
    defaultValues: { code: "" },
  });

  const onSubmit = async (data: z.infer<typeof verifySchema>) => {
    try {
      console.log("Username from URL:", params.username);
      console.log("Verification code:", data.code);

      const response = await axios.post(`/api/verify-code`, {
        username: params.username,
        code: data.code,
      });

      console.log("API response:", response.data);

      toast.add({
        title: "success",
        description: response.data.message,
      });
      router.replace(`/sign-in`);
    } catch (error) {
      console.error("error in user code verification", error);

      const axiosError = error as AxiosError<ApiResponse>;
      const errorMessage = axiosError.response?.data.message;

      toast.add({
        title: "verification failed",
        description: errorMessage,
      });
    }
  };
  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100">
      <div className="w-full max-w-md p-8 space-y-8 bg-white rounded-lg shadow-md">
        <div className="text-center">
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
            Verify your account
          </h1>
          <p className="mb-4">Enter verification code sent to your email</p>
        </div>

        <div>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <FieldGroup>
              {/* verifycode */}
              <Controller
                name="code"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="verification code">
                      Verification Code
                    </FieldLabel>

                    <Input
                      {...field}
                      id="code"
                      placeholder="code"
                      aria-invalid={fieldState.invalid}
                    />

                    <FieldDescription></FieldDescription>

                    {fieldState.invalid && (
                      <FieldError>{fieldState.error?.message}</FieldError>
                    )}
                  </Field>
                )}
              />
            </FieldGroup>

            <Button type="submit">Submit</Button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default page;
