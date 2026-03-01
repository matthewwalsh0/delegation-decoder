import { DecodedParam, formatUint256 } from "./utils";

export const description = "Enforces a block number range within which the delegation is valid.";

/**
 * getTermsInfo returns (uint128 blockAfterThreshold_, uint128 blockBeforeThreshold_)
 * Terms: 32 bytes - first 16 bytes = after, last 16 bytes = before
 */
export function decode(terms: string): DecodedParam[] {
  const afterThreshold = BigInt("0x" + terms.slice(0, 32));
  const beforeThreshold = BigInt("0x" + terms.slice(32, 64));
  return [
    { name: "blockAfterThreshold", value: formatUint256(afterThreshold) },
    { name: "blockBeforeThreshold", value: formatUint256(beforeThreshold) },
  ];
}
