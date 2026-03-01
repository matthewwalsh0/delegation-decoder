import { DecodedParam, hexToAddress } from "./utils";

export const description = "Enforces that a contract is deployed (via create2) before execution.";

/**
 * getTermsInfo returns (address expectedAddress_, bytes32 salt_, bytes bytecode_)
 * Terms: 20 + 32 + remaining bytes
 */
export function decode(terms: string): DecodedParam[] {
  const expectedAddress = hexToAddress(terms.slice(0, 40));
  const salt = "0x" + terms.slice(40, 104);
  const bytecode = "0x" + terms.slice(104);
  return [
    { name: "expectedAddress", value: expectedAddress },
    { name: "salt", value: salt },
    { name: "bytecode", value: bytecode.length > 66 ? bytecode.slice(0, 66) + "..." : bytecode },
  ];
}
