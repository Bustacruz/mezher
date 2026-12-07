import { describe, expect, it } from "vitest";
import { createMissingPictures, matchesRhythm, MINI_ROUNDS, RHYTHMS, trafficTap } from "./focus-mini-rules";

describe("Korta hjärngymparundor", () => {
  it("har tre rundor", () => { expect(MINI_ROUNDS).toBe(3); });
  it("räknar gröna tryck men inte röda", () => {
    expect(trafficTap("green", 0)).toBe(1);
    expect(trafficTap("green", 2)).toBe(3);
    expect(trafficTap("green", 3)).toBe(3);
    expect(trafficTap("red", 2)).toBe(0);
  });
  it("visar 3, 4 och 5 olika bilder med en saknad bild", () => {
    for (const round of [1, 2, 3]) {
      const mission = createMissingPictures(round, () => 0.5);
      expect(mission.pictures).toHaveLength(round + 2);
      expect(new Set(mission.pictures.map(item => item.name)).size).toBe(round + 2);
      expect(mission.pictures[mission.missing]).toBeDefined();
    }
  });
  it("ökar rytmen från två till fyra klappar", () => {
    expect(RHYTHMS.map(beats => beats.length)).toEqual([2, 3, 4]);
  });
  it("godtar ungefär rätt takt oavsett starttid", () => {
    expect(matchesRhythm([10000, 10850, 11600], [0, 800, 1600])).toBe(true);
  });
  it("avvisar fel antal och snabba dubbeltryck", () => {
    expect(matchesRhythm([0], [0, 800])).toBe(false);
    expect(matchesRhythm([0, 20], [0, 800])).toBe(false);
    expect(matchesRhythm([0, 2100], [0, 800])).toBe(false);
  });
});