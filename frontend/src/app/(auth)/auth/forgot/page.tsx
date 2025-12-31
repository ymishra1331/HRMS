"use client";

import { useRouter } from "next/navigation";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";

import { api } from "@/lib/api-client";
import { API_ROUTES } from "@/lib/api-routes";

import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

const forgotSchema = z.object({
  email: z.string().email("Enter a valid email address"),
});

type ForgotValues = z.infer<typeof forgotSchema>;

export default function ForgotPage() {
  const router = useRouter();

  const [success, setSuccess] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<ForgotValues>({
    resolver: zodResolver(forgotSchema),
    defaultValues: {
      email: "",
    },
  });

  async function onSubmit(values: ForgotValues) {
    setServerError(null);
    setSuccess(null);

    try {
      await api.post(API_ROUTES.AUTH.FORGOT, {
        email: values.email,
      });

      setSuccess(
        "If an account exists with this email, a reset link has been sent.",
      );
    } catch (err: any) {
      setServerError(
        err?.response?.data?.message ||
          "Something went wrong. Please try again.",
      );
    }
  }

  return (
    <div className="w-full max-w-md bg-white rounded-xl shadow p-6">
      <h1 className="text-xl font-semibold mb-4">Forgot password</h1>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input
                    placeholder="you@example.com"
                    type="email"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {}
          {serverError && (
            <p className="text-sm text-red-600 text-center">{serverError}</p>
          )}

          {}
          {success && (
            <p className="text-sm text-green-600 text-center">{success}</p>
          )}

          <Button
            type="submit"
            className="w-full"
            disabled={form.formState.isSubmitting}
          >
            {form.formState.isSubmitting ? "Sending..." : "Send reset link"}
          </Button>

          <Button
            type="button"
            variant="ghost"
            className="w-full"
            onClick={() => router.push("/auth/login")}
          >
            Back to login
          </Button>
        </form>
      </Form>
    </div>
  );
}
