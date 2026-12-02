import serviceResponse from "../../../packages/matcher-contracts/fixtures/service-response.json";
import { describe, expect, it } from "@jest/globals";
import { matcherServiceResponseSchema } from "@portfolio/matcher-contracts";

describe("matcher service contract", () => {
  it("accepts the response fixture produced by the Python service", () => {
    expect(matcherServiceResponseSchema.parse(serviceResponse)).toEqual(
      serviceResponse,
    );
  });
});
