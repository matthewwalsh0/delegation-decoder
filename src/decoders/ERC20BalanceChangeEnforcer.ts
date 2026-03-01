import { DecodedParam, hexToAddress, hexToUint256, formatTokenAmount } from "./utils";

export const description = "Enforces guardrails around ERC-20 token balance changes by amount and direction.";

/**
 * getTermsInfo returns (bool enforceDecrease_, address token_, address recipient_, uint256 amount_)
 * Terms: 1 + 20 + 20 + 32 = 73 bytes
 */
export function decode(terms: string): DecodedParam[] {
  const enforceDecrease = terms.slice(0, 2) !== "00";
  const token = hexToAddress(terms.slice(2, 42));
  const recipient = hexToAddress(terms.slice(42, 82));
  const amount = hexToUint256(terms.slice(82, 146));
  return [
    { name: "enforceDecrease", value: enforceDecrease.toString() },
    { name: "token", value: token },
    { name: "recipient", value: recipient },
    { name: "amount", value: formatTokenAmount(amount), tokenAmount: { rawAmount: amount, tokenAddress: token } },
  ];
}
