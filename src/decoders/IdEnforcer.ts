import { DecodedParam, hexToUint256, formatUint256 } from "./utils";

export const description = "Enforces a unique ID for the delegation that can only be redeemed once.";

/** getTermsInfo returns (uint256 id_) */
export function decode(terms: string): DecodedParam[] {
  const id = hexToUint256(terms.slice(0, 64));
  return [{ name: "id", value: formatUint256(id) }];
}
