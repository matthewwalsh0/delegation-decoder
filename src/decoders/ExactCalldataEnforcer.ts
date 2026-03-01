import { DecodedParam } from "./utils";

export const description = "Ensures that the execution calldata matches exactly the expected calldata.";

/** getTermsInfo returns (bytes callData_) */
export function decode(terms: string): DecodedParam[] {
  const callData = "0x" + terms;
  return [{ name: "callData", value: callData.length > 66 ? callData.slice(0, 66) + "..." : callData }];
}
