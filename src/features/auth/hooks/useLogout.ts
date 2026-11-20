"use client";

import { useRouter } from "next/navigation";

import { useLogoutMutation } from "@/features/auth/api/authApi";
import { baseApi } from "@/lib/api/baseApi";
import { useAppDispatch } from "@/store/hooks";

/**
 * Returns a function that signs the user out, clears every cached API
 * result and goes to the login page.
 *
 * @returns The logout function.
 */
export function useLogout(): () => Promise<void> {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const [logout] = useLogoutMutation();

  return async (): Promise<void> => {
    try {
      await logout().unwrap();
    } catch {
      // Local credentials are cleared by the logout mutation.
    } finally {
      dispatch(baseApi.util.resetApiState());
      router.replace("/login");
    }
  };
}