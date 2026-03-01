import { DecodedParam, decodeBatchExecutionTerms } from "./utils";

export const description = "Ensures that each execution's calldata in a batch matches exactly the expected calldata.";

/**
 * ExactCalldataBatchEnforcer
 * Terms: ERC-7579 batch-encoded Execution[] (packed: per-entry [target|value|calldataLen|calldata])
 */
export function decode(terms: string): DecodedParam[] {
  return decodeBatchExecutionTerms(terms, "ExactCalldataBatch");
}
