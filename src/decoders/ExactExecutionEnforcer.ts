import { DecodedParam, hexToAddress, hexToUint256, formatWei } from "./utils";

export const description = "Ensures the execution matches exactly the expected target, value, and calldata.";

/**
 * ExactExecutionEnforcer
 * Terms: packed (address target [20] + uint256 value [32] + bytes callData [rest])
 * — same as ExecutionLib.decodeSingle
 */
export function decode(terms: string): DecodedParam[] {
  const target = hexToAddress(terms.slice(0, 40));
  const value = hexToUint256(terms.slice(40, 104));
  const callData = "0x" + terms.slice(104);
  return [
    { name: "target", value: target },
    { name: "value", value: formatWei(value) },
    { name: "callData", value: callData || "(empty)" },
  ];
}
