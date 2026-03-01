import { DecodedParam, hexToAddress, hexToUint256, formatTokenAmount } from "./utils";

export const description = "Enforces a maximum cumulative ERC-20 token transfer amount.";

/**
 * getTermsInfo returns (address allowedContract_, uint256 maxTokens_)
 * Terms: 20 bytes address + 32 bytes uint256
 */
export function decode(terms: string): DecodedParam[] {
  const allowedContract = hexToAddress(terms.slice(0, 40));
  const maxTokens = hexToUint256(terms.slice(40, 104));
  return [
    { name: "allowedContract", value: allowedContract },
    { name: "maxTokens", value: formatTokenAmount(maxTokens), tokenAmount: { rawAmount: maxTokens, tokenAddress: allowedContract } },
  ];
}
