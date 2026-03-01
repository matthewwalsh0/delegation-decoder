import { DecodedParam, formatTimestamp } from "./utils";

export const description = "Enforces a timestamp range within which the delegation is valid.";

/**
 * getTermsInfo returns (uint128 timestampAfterThreshold_, uint128 timestampBeforeThreshold_)
 * Terms: 32 bytes - first 16 bytes = after, last 16 bytes = before
 */
export function decode(terms: string): DecodedParam[] {
  const afterThreshold = BigInt("0x" + terms.slice(0, 32));
  const beforeThreshold = BigInt("0x" + terms.slice(32, 64));
  return [
    { name: "timestampAfterThreshold", value: formatTimestamp(afterThreshold) },
    { name: "timestampBeforeThreshold", value: formatTimestamp(beforeThreshold) },
  ];
}
