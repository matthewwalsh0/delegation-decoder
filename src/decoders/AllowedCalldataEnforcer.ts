import { DecodedParam, hexToUint256, formatUint256 } from "./utils";

export const description = "Enforces that a subset of the execution calldata matches the allowed calldata.";

/**
 * getTermsInfo returns (uint256 dataStart_, bytes value_)
 * Terms: first 32 bytes = dataStart, rest = expected value
 */
export function decode(terms: string): DecodedParam[] {
  const dataStart = hexToUint256(terms.slice(0, 64));
  const value = "0x" + terms.slice(64);
  return [
    { name: "dataStart", value: formatUint256(dataStart) },
    { name: "value", value },
  ];
}
