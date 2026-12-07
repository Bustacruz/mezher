import { describe, expect, it } from "vitest";
import { applyFocusStars, applyFocusTaskDone, applyFocusTaskDoneForAll, sharedFocusTasks } from "./family-store";
import {
  createDetectiveMission,
  createMemorySequence,
  earnsTimeBonus,
  FOCUS_RULES,
  memorySequenceLength,
  QUIET_OPTIONS,
} from "./focus-rules";

function testState() {
  return {
    familyName: "Testfamiljen",
    children: [
      {
        id: "barn-1",
        name: "Elsa",
        emoji: "👧",
        color: "pink",
        points: 10,
        streaks: {},
        history: [],
        badges: [],
      },
    ],
    tasks: [],
    rewards: [],
    goals: [{ id: "mal-1", title: "Biokväll", emoji: "🍿", target: 30, progress: 28 }],
    familyPoints: 20,
    challenges: [],
    lifetimeStars: 40,
    seenHouseLevel: 0,
    parentPin: "1234",
    timeBlocks: [],
  };
}

describe("Fokusregler", () => {
  it("erbjuder 5, 10 och 15 minuter för fokuskortet", () => {
    expect(FOCUS_RULES.timerOptionsMinutes).toEqual([5, 10, 15]);
  });

  it("ger tidsbonus bara innan tiden går ut", () => {
    expect(FOCUS_RULES.timeBonusStars).toBe(5);
    expect(earnsTimeBonus(999, 1000)).toBe(true);
    expect(earnsTimeBonus(1000, 1000)).toBe(false);
  });

  it("ger +2 stjärnor efter fem tysta minuter och startar tre minuters pratpaus", () => {
    expect(FOCUS_RULES.quietStars).toBe(2);
    expect(FOCUS_RULES.quietMinutes).toBe(5);
    expect(FOCUS_RULES.talkMinutes).toBe(3);
  });

  it("erbjuder rundor 1 till 5 i Tysta tuggor", () => {
    expect(QUIET_OPTIONS.rounds).toEqual([1, 2, 3, 4, 5]);
  });

  it("ger +5 stjärnor för två minuter som staty", () => {
    expect(FOCUS_RULES.statueMinutes).toBe(2);
    expect(FOCUS_RULES.statueStars).toBe(5);
  });

  it("ger +10 stjärnor efter tre minnesnivåer med sekvenserna 3, 4 och 5", () => {
    expect(FOCUS_RULES.memoryLevels).toBe(3);
    expect(FOCUS_RULES.memoryStars).toBe(10);
    expect([1, 2, 3].map(memorySequenceLength)).toEqual([3, 4, 5]);
    expect(createMemorySequence(3, () => 0)).toHaveLength(5);
  });

  it("slumpar tre olika detektivsaker och ger +5 stjärnor", () => {
    const mission = createDetectiveMission(() => 0);
    expect(FOCUS_RULES.detectiveStars).toBe(5);
    expect(mission).toHaveLength(3);
    expect(new Set(mission.map((item) => item.label)).size).toBe(3);
    expect(mission.map((item) => item.label)).toEqual(["En strumpa", "En sked", "En bok"]);
  });

  it("lägger fokusstjärnor i familjens gemensamma pott, inte på barnet", () => {
    const next = applyFocusStars(testState(), "tidsbonus", 5);
    expect(next.children[0]?.points).toBe(10);
    expect(next.familyPoints).toBe(25);
    expect(next.lifetimeStars).toBe(45);
    expect(next.goals[0]?.progress).toBe(30);
  });

  it("ger uppgiftens stjärnor till potten en gång per dag för gemensam fokusuppgift", () => {
    const state = {
      ...testState(),
      tasks: [
        { id: "u1", childId: "barn-1", title: "Borsta tänder", emoji: "🦷", points: 3,
          slot: "morgon", frequency: "daglig", requiresApproval: false,
          completedDates: [], pendingApproval: [] },
      ],
    };
    const once = applyFocusTaskDone(state, "u1", "2026-12-01");
    expect(once.familyPoints).toBe(23);
    expect(once.children[0]?.points).toBe(10);
    expect(applyFocusTaskDone(once, "u1", "2026-12-01")).toBe(once);
  });

  it("delar uppgifter med samma namn mellan barnen", () => {
    const base = { childId: "x", emoji: "🦷", title: "Borsta tänder", points: 1, slot: "morgon",
      frequency: "daglig", requiresApproval: false, completedDates: [], pendingApproval: [] };
    const state = { ...testState(), tasks: [{ ...base, id: "a" }, { ...base, id: "b", childId: "y" }] };
    expect(sharedFocusTasks(state).map((t) => t.id)).toEqual(["a"]);
  });

  it("bockar av uppgiften för alla barn och lägger bonus i potten en gång", () => {
    const base = { emoji: "🦷", title: "Borsta tänder", points: 1, slot: "morgon",
      frequency: "daglig", requiresApproval: false, completedDates: [], pendingApproval: [] };
    const st = { ...testState(),
      children: [...testState().children, { ...testState().children[0], id: "barn-2" }],
      tasks: [{ ...base, id: "a", childId: "barn-1" }, { ...base, id: "b", childId: "barn-2" }] };
    const next = applyFocusTaskDoneForAll(st, "a", 5, "2026-12-03");
    expect(next.tasks[0].completedDates).toEqual(["a:barn-1:2026-12-03"]);
    expect(next.tasks[1].completedDates).toEqual(["b:barn-2:2026-12-03"]);
    expect(next.familyPoints).toBe(25);
    expect(next.children[0].points).toBe(10);
    expect(applyFocusTaskDoneForAll(next, "a", 5, "2026-12-03")).toBe(next);
  });
});
