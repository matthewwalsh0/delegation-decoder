import { DecodedParam, hexToAddress, hexToUint256, formatUint256 } from "./utils";

export const description = "Enforces guardrails around ERC-1155 token balance changes by amount and direction.";

/**
 * getTermsInfo returns (bool enforceDecrease_, address token_, address recipient_, uint256 tokenId_, uint256 amount_)
 * Terms: 1 + 20 + 20 + 32 + 32 = 105 bytes
 */
export function decode(terms: string): DecodedParam[] {
  const enforceDecrease = terms.slice(0, 2) !== "00";
  const token = hexToAddress(terms.slice(2, 42));
  const recipient = hexToAddress(terms.slice(42, 82));
  const tokenId = hexToUint256(terms.slice(82, 146));
  const amount = hexToUint256(terms.slice(146, 210));
  return [
    { name: "enforceDecrease", value: enforceDecrease.toString() },
    { name: "token", value: token },
    { name: "recipient", value: recipient },
    { name: "tokenId", value: formatUint256(tokenId) },
    { name: "amount", value: formatUint256(amount) },
  ];
}
