import { DecodedParam, hexToBytes4 } from "./utils";

export const description = "Enforces the allowed methods (function selectors) a delegate may call.";

/**
 * getTermsInfo returns (bytes4[] allowedMethods_)
 * Terms: series of packed 4-byte method selectors
 */
export function decode(terms: string): DecodedParam[] {
  const methods: string[] = [];
  for (let i = 0; i < terms.length; i += 8) {
    methods.push(hexToBytes4(terms.slice(i, i + 8)));
  }
  return [{ name: "allowedMethods", value: methods.join(", ") }];
}
