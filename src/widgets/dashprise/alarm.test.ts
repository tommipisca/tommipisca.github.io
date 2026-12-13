import { expect, test } from "vitest";
import { describeAlarm, nextState } from "./alarm";

test("an alarm is taken in charge, resolved and can be raised again", () => {
  expect(nextState("alarm")).toBe("handled");
  expect(nextState("handled")).toBe("healthy");
  expect(nextState("healthy")).toBe("alarm");
});

test("every state says what is happening and what to do", () => {
  expect(describeAlarm("alarm")).toEqual({ status: "Alarm in Bologna", action: "Take charge" });
  expect(describeAlarm("handled")).toEqual({ status: "Being handled", action: "Resolve" });
  expect(describeAlarm("healthy")).toEqual({
    status: "All sites healthy",
    action: "Raise an alarm",
  });
});
