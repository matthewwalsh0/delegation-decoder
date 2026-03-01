import { DecodedParam, hexToAddress, hexToUint256, formatWei } from "./utils";

export const description = "Enforces guardrails around native token (ETH) balance changes by amount and direction.";

/**
 * getTermsInfo returns (bool enforceDecrease_, address recipient_, uint256 amount_)
 * Terms: 1 byte bool + 20 bytes address + 32 bytes uint256 (53 bytes total)
 */
export function decode(terms: string): DecodedParam[] {
  const enforceDecrease = terms.slice(0, 2) !== "00";
  const recipient = hexToAddress(terms.slice(2, 42));
  const amount = hexToUint256(terms.slice(42, 106));
  return [
    { name: "enforceDecrease", value: enforceDecrease.toString() },
    { name: "recipient", value: recipient },
    { name: "amount", value: formatWei(amount) },
  ];
}
