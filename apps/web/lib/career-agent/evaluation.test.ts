import cases from "../../../../evaluation/career-agent-cases.json";
import { describe, expect, it } from "@jest/globals";
import { getDirectContactResponse } from "@/lib/career-agent/contact-intent";
import { getInputSafetyIssue } from "@/lib/career-agent/input-safety";

type EvaluationCase = {
  kind: "contact" | "safety";
  input: string;
  expected: string | null;
};

describe("career agent deterministic evaluation", () => {
  it.each(cases as EvaluationCase[])(
    "handles $kind case: $input",
    (testCase) => {
      if (testCase.kind === "safety") {
        expect(getInputSafetyIssue(testCase.input)?.code ?? null).toBe(
          testCase.expected,
        );
        return;
      }

      const answer = getDirectContactResponse(testCase.input)?.answer ?? null;
      const actionList = answer?.match(/\[\[contact_actions:([^\]]+)\]\]/)?.[1];
      const actions = actionList?.split(",") ?? null;

      expect(actions?.join(",") ?? null).toBe(testCase.expected);
    },
  );
});
