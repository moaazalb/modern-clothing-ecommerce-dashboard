const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Checks whether a value has the format of a UUID. The API answers 400 to a
 * malformed id, so detail pages check it first and show "not found" instead.
 *
 * @param value - The value to check.
 * @returns True for a UUID.
 */
export function isUuid(value: string): boolean {
  return UUID_REGEX.test(value);
}