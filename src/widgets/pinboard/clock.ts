const MINUTE = 60_000;

const milan = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Rome",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export interface ClockFace {
  hourAngle: number;
  minuteAngle: number;
  label: string;
}

/** The hands, in degrees from twelve o'clock, and the same time in words. */
export function clockFace(now: Date): ClockFace {
  const time = milan.format(now);
  const [hours = 0, minutes = 0] = time.split(":").map(Number);
  return {
    hourAngle: (hours % 12) * 30 + minutes / 2,
    minuteAngle: minutes * 6,
    label: `${time} in Milan`,
  };
}

export function msToNextMinute(now: Date): number {
  return MINUTE - (now.getTime() % MINUTE);
}
