type ClassValue = string | number | false | null | undefined

/** Joins truthy class names – a tiny `clsx` replacement. */
export function cn(...classes: ClassValue[]): string {
  return classes.filter(Boolean).join(' ')
}
