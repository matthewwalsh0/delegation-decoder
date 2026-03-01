import { DecodedParam, hexToAddress } from "./utils";

export const description = "Enforces the allowed target addresses for a delegate.";

/**
 * getTermsInfo returns (address[] allowedTargets_)
 * Terms: series of packed 20-byte addresses
 */
export function decode(terms: string): DecodedParam[] {
  const addresses: string[] = [];
  for (let i = 0; i < terms.length; i += 40) {
    addresses.push(hexToAddress(terms.slice(i, i + 40)));
  }
  return [{ name: "allowedTargets", value: addresses.join(", ") }];
}
