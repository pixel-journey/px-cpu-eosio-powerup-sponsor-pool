import { describe, expect, it } from "vitest";
import {
  buildClaimRewardsAction,
  buildVoteProducerAction,
  MAX_PRODUCERS,
  voteIsNotPowerup,
} from "./voteClaim";

describe("voteClaim", () => {
  it("sorts producers, refuses proxy+list and over-max", () => {
    const vote = buildVoteProducerAction({
      voter: "alice",
      producers: ["bpz", "bpa"],
    });
    expect(vote.ok).toBe(true);
    if (vote.ok) {
      expect(vote.executed).toBe(false);
      expect(vote.action.data.producers).toEqual(["bpa", "bpz"]);
    }

    expect(
      buildVoteProducerAction({
        voter: "alice",
        proxy: "proxyacc",
        producers: ["bpa"],
      }).ok
    ).toBe(false);

    const many = Array.from({ length: MAX_PRODUCERS + 1 }, (_, i) => {
      const n = `bp${i.toString().padStart(4, "1")}`;
      return n.slice(0, 12);
    });
    expect(buildVoteProducerAction({ voter: "alice", producers: many }).ok).toBe(
      false
    );

    const claim = buildClaimRewardsAction({ owner: "producer1" });
    expect(claim.ok).toBe(true);
    if (claim.ok) expect(claim.action.name).toBe("claimrewards");

    expect(voteIsNotPowerup()).toBe(true);
  });
});
