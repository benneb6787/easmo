export const buttonVariants = ["solid", "soft", "outline"] as const
export const buttonIntents = [
  "primary",
  "secondary",
  "success",
  "info",
  "warning",
  "destructive",
  "ghost",
] as const
export const ButtonSizes = [
  "sm",
  "default",
  "lg",
  "xs",
  "icon",
  "icon-xs",
  "icon-sm",
  "icon-lg",
] as const

export type ButtonVariant = (typeof buttonVariants)[number]
export type ButtonIntent = (typeof buttonIntents)[number]
export type ButtonSize = (typeof ButtonSizes)[number]

export const buttonIconClasses =
  "[&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:text-inherit [&_svg]:stroke-current [&_svg]:fill-none"

export const buttonSizeClasses: Record<ButtonSize, string> = {
  sm: "h-8 gap-1.5 px-3 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 in-data-[slot=button-group]:rounded-lg text-sm [&_svg:not([class*='size-'])]:size-3.5",
  default:
    "h-10 gap-1.5 px-3.5 has-data-[icon=inline-end]:pr-2.5 has-data-[icon=inline-start]:pl-2.5",
  lg: "h-12 gap-2 px-4 has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3 text-base",
  xs: "h-6 gap-1 px-2 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-lg text-xs [&_svg:not([class*='size-'])]:size-3",
  icon: "size-10",
  "icon-xs":
    "size-6 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
  "icon-sm":
    "size-8 rounded-[min(var(--radius-md),12px)] in-data-[slot=button-group]:rounded-lg",
  "icon-lg": "size-12",
}

export const buttonLooks: Record<
  ButtonIntent,
  Record<ButtonVariant, string>
> = {
  primary: {
    solid: [
      "border-transparent bg-primary text-primary-foreground",
      "hover:bg-primary-hover",
      "focus-visible:outline-primary-focus/50",
    ].join(" "),
    soft: [
      "border-transparent bg-accent text-accent-foreground",
      "hover:bg-accent-hover",
      "focus-visible:outline-accent-focus/50",
    ].join(" "),
    outline: [
      "border-primary bg-background text-primary",
      "hover:bg-accent hover:text-accent-foreground",
      "focus-visible:outline-primary-focus/50",
    ].join(" "),
  },
  secondary: {
    solid: [
      "border-transparent bg-secondary text-secondary-foreground",
      "hover:bg-secondary-hover",
      "aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
      "focus-visible:outline-secondary-focus/50",
    ].join(" "),
    soft: [
      "border-transparent bg-muted text-secondary-foreground",
      "hover:bg-secondary-hover",
      "focus-visible:outline-secondary-focus/50",
    ].join(" "),
    outline: [
      "border-border bg-background text-foreground",
      "hover:bg-muted",
      "aria-expanded:bg-muted",
      "dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
      "focus-visible:outline-secondary-focus/50",
    ].join(" "),
  },
  success: {
    solid: [
      "border-transparent bg-success-solid text-success-solid-foreground",
      "hover:bg-success-solid-hover",
      "focus-visible:outline-success-focus/50",
    ].join(" "),
    soft: [
      "border-transparent bg-success text-success-foreground",
      "hover:bg-success-hover",
      "dark:bg-success-soft dark:text-success-soft-foreground dark:hover:bg-success-soft/90",
      "focus-visible:outline-success-focus/50",
    ].join(" "),
    outline: [
      "border-success-foreground bg-background text-success-foreground",
      "hover:bg-success hover:text-success-foreground",
      "dark:hover:bg-success-soft/50 dark:hover:text-success-soft-foreground",
      "focus-visible:outline-success-focus/50",
    ].join(" "),
  },
  info: {
    solid: [
      "border-transparent bg-info-solid text-info-solid-foreground",
      "hover:bg-info-solid-hover",
      "focus-visible:outline-info-focus/50",
    ].join(" "),
    soft: [
      "border-transparent bg-info text-info-foreground",
      "hover:bg-info-hover",
      "dark:bg-info-soft dark:text-info-soft-foreground dark:hover:bg-info-soft/90",
      "focus-visible:outline-info-focus/50",
    ].join(" "),
    outline: [
      "border-info-foreground bg-background text-info-foreground",
      "hover:bg-info hover:text-info-foreground",
      "dark:hover:bg-info-soft/50 dark:hover:text-info-soft-foreground",
      "focus-visible:outline-info-focus/50",
    ].join(" "),
  },
  warning: {
    solid: [
      "border-transparent bg-warning-solid text-warning-solid-foreground",
      "hover:bg-warning-solid-hover",
      "focus-visible:outline-warning-focus/50",
    ].join(" "),
    soft: [
      "border-transparent bg-warning text-warning-foreground",
      "hover:bg-warning-hover",
      "dark:bg-warning-soft dark:text-warning-soft-foreground dark:hover:bg-warning-soft/90",
      "focus-visible:outline-warning-focus/50",
    ].join(" "),
    outline: [
      "border-warning-foreground bg-background text-warning-foreground",
      "hover:bg-warning hover:text-warning-foreground",
      "dark:hover:bg-warning-soft/50 dark:hover:text-warning-soft-foreground",
      "focus-visible:outline-warning-focus/50",
    ].join(" "),
  },
  destructive: {
    solid: [
      "border-transparent bg-destructive text-destructive-foreground",
      "hover:bg-destructive/90",
      "focus-visible:outline-destructive-focus/50",
    ].join(" "),
    soft: [
      "border-transparent bg-error text-error-foreground",
      "hover:bg-error-hover",
      "dark:bg-error-soft dark:text-error-soft-foreground dark:hover:bg-error-soft/90",
      "focus-visible:outline-destructive-focus/50",
    ].join(" "),
    outline: [
      "border-destructive bg-background text-destructive",
      "hover:bg-error hover:text-error-foreground",
      "dark:hover:bg-error-soft/50 dark:hover:text-error-soft-foreground",
      "focus-visible:outline-destructive-focus/50",
    ].join(" "),
  },
  ghost: {
    solid: [
      "border-transparent bg-transparent text-foreground",
      "hover:bg-muted",
      "aria-expanded:bg-muted",
      "dark:hover:bg-muted/50",
      "focus-visible:outline-primary-focus/50",
    ].join(" "),
    soft: [
      "border-transparent bg-muted text-foreground",
      "hover:bg-secondary-hover",
      "aria-expanded:bg-muted",
      "dark:bg-muted/80 dark:hover:bg-muted",
      "focus-visible:outline-primary-focus/50",
    ].join(" "),
    outline: [
      "border-border bg-transparent text-foreground",
      "hover:bg-muted",
      "aria-expanded:bg-muted",
      "dark:border-input dark:hover:bg-muted/50",
      "focus-visible:outline-primary-focus/50",
    ].join(" "),
  },
}