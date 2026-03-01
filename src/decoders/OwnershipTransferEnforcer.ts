import { DecodedParam, hexToAddress } from "./utils";

export const description = "Enforces the ownership transfer of ERC-173 compliant contracts.";

/** getTermsInfo returns (address targetContract_) */
export function decode(terms: string): DecodedParam[] {
  const targetContract = hexToAddress(terms.slice(0, 40));
  return [{ name: "targetContract", value: targetContract }];
}
