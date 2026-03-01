import { DecodedParam, hexToUint256, formatWei } from "./utils";

export const description = "Enforces a maximum value of native tokens the delegate can spend per execution.";

/** getTermsInfo returns (uint256 value_) */
export function decode(terms: string): DecodedParam[] {
  const value = hexToUint256(terms.slice(0, 64));
  return [{ name: "maxValue", value: formatWei(value) }];
}
