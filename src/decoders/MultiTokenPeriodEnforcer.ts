import { DecodedParam, hexToAddress, hexToUint256, formatWei, formatTokenAmount, formatTimestamp } from "./utils";

export const description = "Enforces periodic transfer limits for multiple tokens per delegation.";

/**
 * MultiTokenPeriodEnforcer
 * Terms: concatenation of 116-byte configs, each:
 *   20 bytes token + 32 bytes periodAmount + 32 bytes periodDuration + 32 bytes startDate
 */
export function decode(terms: string): DecodedParam[] {
  const chunkSize = 232; // 116 bytes = 232 hex chars
  const numConfigs = Math.floor(terms.length / chunkSize);
  const results: DecodedParam[] = [];

  for (let i = 0; i < numConfigs; i++) {
    const base = i * chunkSize;
    const token = hexToAddress(terms.slice(base, base + 40));
    const periodAmount = hexToUint256(terms.slice(base + 40, base + 104));
    const periodDuration = hexToUint256(terms.slice(base + 104, base + 168));
    const startDate = hexToUint256(terms.slice(base + 168, base + 232));
    const prefix = numConfigs > 1 ? `[${i}] ` : "";
    const isNative = token === "0x0000000000000000000000000000000000000000";
    results.push({ name: `${prefix}token`, value: isNative ? "ETH (native)" : token });
    results.push({
      name: `${prefix}periodAmount`,
      value: isNative ? formatWei(periodAmount) : formatTokenAmount(periodAmount),
      ...(isNative ? {} : { tokenAmount: { rawAmount: periodAmount, tokenAddress: token } }),
    });
    results.push({ name: `${prefix}periodDuration`, value: `${periodDuration} seconds` });
    results.push({ name: `${prefix}startDate`, value: formatTimestamp(startDate) });
  }

  return results;
}
