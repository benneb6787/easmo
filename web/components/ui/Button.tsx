import * as React from "react"

import { focusVisibleOutlineBase } from "@/components/constants/focus-styles"
import {
  buttonIconClasses,
  buttonLooks,
  buttonSizeClasses,
  type ButtonIntent,
  type ButtonVariant,
  type ButtonSize
} from "./button-style"

const buttonBase = [
  "group/button inline-flex items-center justify-center shrink-0 rounded-lg border bg-clip-padding text-sm font-medium whitespace-nowrap select-none",
  focusVisibleOutlineBase,
  "active:not-aria-[haspopup]:translate-y-px",
  "disabled:pointer-events-none disabled:opacity-50",
  "aria-invalid:border-destructive aria-invalid:ring-0",
  "dark:aria-invalid:border-destructive/50",
  "transition-all",
  buttonIconClasses,
].join(" ")

export function buttonClassName({
  variant = "solid",
  intent = "primary",
  size = "default",
}: {
  variant?: ButtonVariant
  intent?: ButtonIntent
  size?: ButtonSize
} = {}) {
  return `${buttonBase} ${buttonLooks[intent][variant]} ${buttonSizeClasses[size]}`
}

export default function Button({
  className,
  variant = "solid",
  intent = "primary",
  size = "default",
  align = "center",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> & {
  variant?: ButtonVariant
  intent?: ButtonIntent
  size?: ButtonSize,
  align?: "left" | "center" | "right",
  asChild?: boolean
}) {

  return (
    <button
      data-slot="button"
      data-variant={variant}
      data-intent={intent}
      data-size={size}
      className={[
        buttonClassName({ variant, intent, size }),
        "cursor-pointer",
        align === "left" ? "justify-start" : align === "right" ? "justify-end" : "justify-center",
        className,
      ].filter(Boolean).join(" ")}
      {...props}
    />
  )
}

