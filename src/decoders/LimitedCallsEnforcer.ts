import { DecodedParam, hexToUint256, formatUint256 } from "./utils";

export const description = "Enforces a maximum number of times the delegation may be redeemed.";

/** getTermsInfo returns (uint256 limit_) */
export function decode(terms: string): DecodedParam[] {
  const limit = hexToUint256(terms.slice(0, 64));
  return [{ name: "limit", value: formatUint256(limit) }];
}
