import { describe, expect, it } from "vitest";
import { ALARM_EFFECTS } from "@/lib/places/sos";

describe("SOS alarm effects", () => {
  it("are the four a parent can choose", () => {
    expect([...ALARM_EFFECTS]).toEqual(["siren", "strobe", "flash", "vibrate"]);
  });
});
