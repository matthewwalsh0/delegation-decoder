import { DecodedParam, hexToAddress, hexToUint256, formatTokenAmount, formatTimestamp } from "./utils";

export const description = "Enforces a linear streaming transfer limit for ERC-20 tokens over time.";

/**
 * getTermsInfo returns (address token_, uint256 initialAmount_, uint256 maxAmount_, uint256 amountPerSecond_, uint256 startTime_)
 * Terms: 20 + 32 + 32 + 32 + 32 = 148 bytes
 */
export function decode(terms: string): DecodedParam[] {
  const token = hexToAddress(terms.slice(0, 40));
  const initialAmount = hexToUint256(terms.slice(40, 104));
  const maxAmount = hexToUint256(terms.slice(104, 168));
  const amountPerSecond = hexToUint256(terms.slice(168, 232));
  const startTime = hexToUint256(terms.slice(232, 296));
  return [
    { name: "token", value: token },
    { name: "initialAmount", value: formatTokenAmount(initialAmount), tokenAmount: { rawAmount: initialAmount, tokenAddress: token } },
    { name: "maxAmount", value: formatTokenAmount(maxAmount), tokenAmount: { rawAmount: maxAmount, tokenAddress: token } },
    { name: "amountPerSecond", value: formatTokenAmount(amountPerSecond), tokenAmount: { rawAmount: amountPerSecond, tokenAddress: token } },
    { name: "startTime", value: formatTimestamp(startTime) },
  ];
}
