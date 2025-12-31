"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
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

const passwordSchema = z
  .string()
  .min(6, "Password must be at least 6 characters")
  .regex(/[A-Z]/, "Must include one uppercase letter")
  .regex(/[a-z]/, "Must include one lowercase letter")
  .regex(/[0-9]/, "Must include one number")
  .regex(/[\W_]/, "Must include one special character");

const resetSchema = z
  .object({
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type ResetValues = z.infer<typeof resetSchema>;

export default function ResetPage() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("token");

  const [success, setSuccess] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      router.replace("/auth/forgot");
    }
  }, [token, router]);

  const form = useForm<ResetValues>({
    resolver: zodResolver(resetSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  async function onSubmit(values: ResetValues) {
    setServerError(null);
    setSuccess(null);

    if (!token) return;

    try {
      await api.post(API_ROUTES.AUTH.RESET, {
        token,
        newPassword: values.password,
      });

      setSuccess("Password updated successfully. Redirecting to login…");

      setTimeout(() => {
        router.replace("/auth/login");
      }, 1500);
    } catch (err: any) {
      setServerError(
        err?.response?.data?.message || "Reset link is invalid or has expired.",
      );
    }
  }

  if (!token) return null;

  return (
    <div className="w-full max-w-md bg-white rounded-xl shadow p-6">
      <h1 className="text-xl font-semibold mb-4">Reset password</h1>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>New password</FormLabel>
                <FormControl>
                  <Input type="password" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="confirmPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Confirm new password</FormLabel>
                <FormControl>
                  <Input type="password" {...field} />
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
            {form.formState.isSubmitting ? "Updating..." : "Update password"}
          </Button>
        </form>
      </Form>
    </div>
  );
}
