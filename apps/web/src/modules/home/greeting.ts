export type GreetingVariant = "morning" | "day" | "evening" | "returning";

export function chooseGreetingVariant(hour: number, returning: boolean): GreetingVariant {
  if (!Number.isInteger(hour) || hour < 0 || hour > 23) {
    throw new RangeError("hour must be an integer from 0 to 23");
  }
  if (typeof returning !== "boolean") {
    throw new TypeError("returning must be a boolean");
  }
  if (returning) return "returning";
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 18 || hour < 5) return "evening";
  return "day";
}
