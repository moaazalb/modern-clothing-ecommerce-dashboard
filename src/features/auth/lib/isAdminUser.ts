/**
 * Checks whether a user has the admin role.
 *
 * It accepts any value, so it does not depend on how the user type is
 * declared, and an unknown or missing user is simply not an admin.
 *
 * @param user - The signed-in user (or anything else).
 * @returns True when the role is "admin".
 */
export function isAdminUser(user: unknown): boolean {
  return (
    typeof user === "object" &&
    user !== null &&
    "role" in user &&
    user.role === "admin"
  );
}