import type { ComponentProps } from "react";

type ButtonProps = ComponentProps<"button"> & { variant?: "primary" | "secondary" | "quiet" };

export function Button({ type = "button", variant = "primary", ...props }: ButtonProps) {
  return <button type={type} data-variant={variant} {...props} />;
}
