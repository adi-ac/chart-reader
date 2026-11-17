// Joins class names, dropping falsy ones. Components use it to combine their own variant
// classes; they never take a className from outside.
export function cx(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}
