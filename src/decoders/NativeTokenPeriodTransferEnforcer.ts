import { DecodedParam, hexToUint256, formatWei, formatTimestamp } from "./utils";

export const description = "Enforces periodic transfer limits for native token (ETH) transfers.";

/**
 * NativeTokenPeriodTransferEnforcer
 * Terms: 96 packed bytes (3 × 32):
 *   uint256 periodAmount + uint256 periodDuration + uint256 startDate
 */
export function decode(terms: string): DecodedParam[] {
  const periodAmount = hexToUint256(terms.slice(0, 64));
  const periodDuration = hexToUint256(terms.slice(64, 128));
  const startDate = hexToUint256(terms.slice(128, 192));
  return [
    { name: "periodAmount", value: formatWei(periodAmount) },
    { name: "periodDuration", value: `${periodDuration} seconds` },
    { name: "startDate", value: formatTimestamp(startDate) },
  ];
}
