/** Sample data: no real grades appear on the site. */
export const SAMPLE = { average: 27, credits: 72, nextExamCredits: 9 } as const;

/** The mark out of 110, before the final project, if the next exam gets this grade. */
export function projectedMark(grade: number): string {
  const { average, credits, nextExamCredits } = SAMPLE;
  const newAverage = (average * credits + grade * nextExamCredits) / (credits + nextExamCredits);
  return ((newAverage * 110) / 30).toFixed(1);
}
