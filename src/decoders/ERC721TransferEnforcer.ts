import { DecodedParam, hexToAddress, hexToUint256, formatUint256 } from "./utils";

export const description = "Restricts execution to the transfer of a specific ERC-721 token.";

/**
 * getTermsInfo returns (address permittedContract_, uint256 permittedTokenId_)
 * Terms: 20 bytes + 32 bytes = 52 bytes
 */
export function decode(terms: string): DecodedParam[] {
  const permittedContract = hexToAddress(terms.slice(0, 40));
  const permittedTokenId = hexToUint256(terms.slice(40, 104));
  return [
    { name: "permittedContract", value: permittedContract },
    { name: "permittedTokenId", value: formatUint256(permittedTokenId) },
  ];
}
