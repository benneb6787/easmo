/**
 * 키보드 포커스 (`:focus-visible`) — DS-07 §11
 * 바깥 outline (2px, offset) — border 두께 변경 없음. 클릭 시 transparent 유지.
 */
export const focusVisibleOutlineBase = [
  "outline-2 outline-offset-2 outline-transparent",
  "focus:ring-0",
  "focus-visible:outline-solid focus-visible:ring-0",
].join(" ")

export const focusVisibleOutlinePrimary = [
  focusVisibleOutlineBase,
  "focus-visible:outline-primary-focus/50",
].join(" ")

export const focusVisibleOutlineAccent = [
  focusVisibleOutlineBase,
  "focus-visible:outline-accent-focus/50",
].join(" ")

export const focusVisibleOutlineSecondary = [
  focusVisibleOutlineBase,
  "focus-visible:outline-secondary-focus/50",
].join(" ")

export const focusVisibleOutlineSidebar = [
  focusVisibleOutlineBase,
  "focus-visible:outline-sidebar-focus/50",
].join(" ")

export const focusVisibleOutlineDestructive = [
  focusVisibleOutlineBase,
  "focus-visible:outline-destructive-focus/50",
].join(" ")

/** 입력 필드 — 1px border 색만 변경 */
export const focusVisibleInputBorder = [
  "outline-none",
  "focus:ring-0",
  "focus-visible:ring-0 focus-visible:border-input-focus",
].join(" ")