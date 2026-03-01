import { DecodedParam, hexToUint256, formatUint256 } from "./utils";

export const description = "Adds a nonce to a delegation, enabling invalidation by incrementing the nonce.";

/** getTermsInfo returns (uint256 nonce_) */
export function decode(terms: string): DecodedParam[] {
  const nonce = hexToUint256(terms.slice(0, 64));
  return [{ name: "nonce", value: formatUint256(nonce) }];
}
