import { DecodedParam, hexToAddress, hexToUint256, formatWei } from "./utils";

export const description = "Enforces payment in native token (ETH) for the right to use a delegation.";

/**
 * getTermsInfo returns (address recipient_, uint256 amount_)
 * Terms: 20 bytes address + 32 bytes uint256 (52 bytes total)
 */
export function decode(terms: string): DecodedParam[] {
  const recipient = hexToAddress(terms.slice(0, 40));
  const amount = hexToUint256(terms.slice(40, 104));
  return [
    { name: "recipient", value: recipient },
    { name: "amount", value: formatWei(amount) },
  ];
}
