import { DecodedParam, hexToAddress, hexToUint256, formatTokenAmount, formatTimestamp } from "./utils";

export const description = "Enforces periodic transfer limits for ERC-20 token transfers.";

/**
 * getTermsInfo returns (address token_, uint256 periodAmount_, uint256 periodDuration_, uint256 startDate_)
 * Terms: 20 + 32 + 32 + 32 = 116 bytes
 */
export function decode(terms: string): DecodedParam[] {
  const token = hexToAddress(terms.slice(0, 40));
  const periodAmount = hexToUint256(terms.slice(40, 104));
  const periodDuration = hexToUint256(terms.slice(104, 168));
  const startDate = hexToUint256(terms.slice(168, 232));
  return [
    { name: "token", value: token },
    { name: "periodAmount", value: formatTokenAmount(periodAmount), tokenAmount: { rawAmount: periodAmount, tokenAddress: token } },
    { name: "periodDuration", value: `${periodDuration} seconds` },
    { name: "startDate", value: formatTimestamp(startDate) },
  ];
}
