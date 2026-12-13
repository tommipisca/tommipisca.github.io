export type AlarmState = "alarm" | "handled" | "healthy";

interface Step {
  status: string;
  action: string;
  next: AlarmState;
}

const STEPS: Record<AlarmState, Step> = {
  alarm: { status: "Alarm in Bologna", action: "Take charge", next: "handled" },
  handled: { status: "Being handled", action: "Resolve", next: "healthy" },
  healthy: { status: "All sites healthy", action: "Raise an alarm", next: "alarm" },
};

export function nextState(state: AlarmState): AlarmState {
  return STEPS[state].next;
}

/** What the site is doing, and the label of the button that moves it on. */
export function describeAlarm(state: AlarmState): { status: string; action: string } {
  const { status, action } = STEPS[state];
  return { status, action };
}
