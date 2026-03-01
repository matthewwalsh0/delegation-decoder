import { DecodedParam, hexToAddress, hexToUint256, formatTokenAmount } from "./utils";

export const description = "Enforces that the delegator's ERC-20 balance is at least the specified amount.";

/**
 * ERC20BalanceGteEnforcer (v1.0.0/v1.1.0)
 * Terms: address token (20) + address recipient (20) + uint256 amount (32)
 */
export function decode(terms: string): DecodedParam[] {
  const token = hexToAddress(terms.slice(0, 40));
  const recipient = hexToAddress(terms.slice(40, 80));
  const amount = hexToUint256(terms.slice(80, 144));
  return [
    { name: "token", value: token },
    { name: "recipient", value: recipient },
    { name: "amount", value: formatTokenAmount(amount), tokenAmount: { rawAmount: amount, tokenAddress: token } },
  ];
}
