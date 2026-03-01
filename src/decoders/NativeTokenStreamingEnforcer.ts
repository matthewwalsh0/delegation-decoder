import { DecodedParam, hexToUint256, formatWei, formatTimestamp } from "./utils";

export const description = "Enforces a linear streaming limit for native token transfers over time.";

/**
 * NativeTokenStreamingEnforcer
 * Terms: 128 packed bytes (4 × 32):
 *   uint256 initialAmount + uint256 maxAmount + uint256 amountPerSecond + uint256 startTime
 */
export function decode(terms: string): DecodedParam[] {
  const initialAmount = hexToUint256(terms.slice(0, 64));
  const maxAmount = hexToUint256(terms.slice(64, 128));
  const amountPerSecond = hexToUint256(terms.slice(128, 192));
  const startTime = hexToUint256(terms.slice(192, 256));
  return [
    { name: "initialAmount", value: formatWei(initialAmount) },
    { name: "maxAmount", value: formatWei(maxAmount) },
    { name: "amountPerSecond", value: formatWei(amountPerSecond) },
    { name: "startTime", value: formatTimestamp(startTime) },
  ];
}
