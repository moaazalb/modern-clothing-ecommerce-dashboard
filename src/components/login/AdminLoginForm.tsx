"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import type { ReactElement } from "react";
import { useForm } from "react-hook-form";

import { FormField } from "@/components/forms/FormField";
import { Button } from "@/components/ui/button";
import {
  useLoginMutation,
  useLogoutMutation,
} from "@/features/auth/api/authApi";
import { isAdminUser } from "@/features/auth/lib/isAdminUser";
import { getApiErrorMessage } from "@/lib/api/getApiErrorMessage";
import { loginFormSchema } from "@/lib/validations/auth.schema";
import type { LoginFormValues } from "@/lib/validations/auth.schema";
import { useAppSelector } from "@/store/hooks";

/**
 * Sign-in form of the dashboard. Only administrators can enter: any other
 * account is signed out again right away.
 *
 * @returns {JSX.Element} The sign-in form.
 */
export function AdminLoginForm(): ReactElement {
  const router = useRouter();
  const [login] = useLoginMutation();
  const [logout] = useLogoutMutation();
  const status = useAppSelector((state) => state.auth.status);
  const user = useAppSelector((state) => state.auth.user);

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isValid, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { email: "", password: "" },
    mode: "onChange",
  });

  // An administrator who is already signed in has nothing to do here.
  useEffect(() => {
    if (status === "authenticated" && isAdminUser(user)) {
      router.replace("/");
    }
  }, [status, user, router]);

  /**
   * Signs in and checks the role.
   *
   * @param {LoginFormValues} values - Validated credentials.
   * @returns {Promise<void>}
   */
  const onSubmit = async (values: LoginFormValues): Promise<void> => {
    clearErrors("root");

    try {
      const result = await login({
        email: values.email,
        password: values.password,
      }).unwrap();

      if (!isAdminUser(result.user)) {
        await logout().unwrap().catch(() => undefined);

        setError("root", {
          type: "server",
          message: "This account is not an administrator.",
        });

        return;
      }

      router.replace("/");
    } catch (error: unknown) {
      setError("root", {
        type: "server",
        message: getApiErrorMessage(
          error,
          "Unable to sign in. Check your credentials and try again.",
        ),
      });
    }
  };

  return (
    <main className="grid min-h-screen place-items-center bg-[#F8F4ED] px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <span className="rounded bg-[#4B3621] px-2 py-0.5 text-xs font-semibold text-[#F8F4ED]">
            Admin
          </span>

          <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#4B3621]">
            Dashboard sign in
          </h1>

          <p className="mt-1 text-sm text-[#806B56]">
            For store administrators only.
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="flex flex-col gap-5 rounded-2xl border border-[#E8D8C3] bg-white p-6 shadow-sm"
        >
          <FormField
            id="email"
            label="Email"
            type="email"
            autoComplete="email"
            registration={register("email")}
            error={errors.email?.message}
          />

          <FormField
            id="password"
            label="Password"
            type="password"
            autoComplete="current-password"
            registration={register("password")}
            error={errors.password?.message}
          />

          {errors.root?.message && (
            <p role="alert" className="text-sm text-red-600">
              {errors.root.message}
            </p>
          )}

          <Button
            type="submit"
            disabled={!isValid || isSubmitting}
            className="w-full bg-[#A87945] py-5 font-semibold text-white hover:bg-[#4B3621] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? "Signing in..." : "Sign in"}
          </Button>
        </form>
      </div>
    </main>
  );
}