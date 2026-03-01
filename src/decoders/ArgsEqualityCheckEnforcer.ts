import { DecodedParam } from "./utils";

export const description = "Ensures that the provided arguments during delegation match the expected terms.";

/** ArgsEqualityCheckEnforcer — terms are raw bytes compared to args */
export function decode(terms: string): DecodedParam[] {
  return [{ name: "expectedArgs", value: "0x" + terms }];
}
