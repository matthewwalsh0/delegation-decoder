import { DecodedParam, decodeBatchExecutionTerms } from "./utils";

export const description = "Ensures each execution in a batch matches exactly the expected target, value, and calldata.";

/**
 * ExactExecutionBatchEnforcer
 * Terms: same ERC-7579 batch encoding as ExactCalldataBatchEnforcer.
 */
export function decode(terms: string): DecodedParam[] {
  return decodeBatchExecutionTerms(terms, "ExactExecutionBatch");
}
