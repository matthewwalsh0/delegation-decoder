
export const description = "Enforces a maximum cumulative native token (ETH) transfer amount.";
import { DecodedParam, hexToUint256, formatWei } from "./utils";

/**
 * getTermsInfo returns (uint256 allowance_)
 * Terms: abi.encode(uint256) = 32 bytes
 */
export function decode(terms: string): DecodedParam[] {
  const allowance = hexToUint256(terms.slice(0, 64));
  return [{ name: "allowance", value: formatWei(allowance) }];
}
