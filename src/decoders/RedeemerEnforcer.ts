import { DecodedParam, hexToAddress } from "./utils";

export const description = "Restricts which addresses can redeem the delegation.";

/** getTermsInfo returns (address[] allowedRedeemers_) */
export function decode(terms: string): DecodedParam[] {
  const addresses: string[] = [];
  for (let i = 0; i < terms.length; i += 40) {
    addresses.push(hexToAddress(terms.slice(i, i + 40)));
  }
  return [{ name: "allowedRedeemers", value: addresses.join(", ") }];
}
