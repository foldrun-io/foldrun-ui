/** Keep the active descendant on an enabled option when the list changes. */
export function activeChoice(choices: readonly number[], target: number): number | undefined {
  return choices.find(index => index >= target) ?? choices.at(-1);
}

/** Arrow keys step over disabled choices and stop at the ends of the list. */
export function moveChoice(choices: readonly number[], current: number, offset: -1 | 1): number {
  const next = choices.indexOf(current) + offset;
  return choices[Math.max(0, Math.min(choices.length - 1, next))] ?? current;
}
export function selectionOptions(
  options: readonly string[],
  query: string,
  matches: (option: string, query: string) => boolean,
  max?: number,
  custom?: string,
): string[] {
  const shown = options.filter(option => matches(option, query)).slice(0, max);
  if (custom !== undefined && !shown.includes(custom)) shown.push(custom);
  return shown;
}

