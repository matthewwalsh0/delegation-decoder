import { DecodedParam, hexToAddress, hexToUint256, formatWei } from "./utils";

export const description = "Enforces that the delegator's native token balance is at least the specified amount.";

/** NativeBalanceGteEnforcer (v1.1.0) */
export function decode(terms: string): DecodedParam[] {
  const recipient = hexToAddress(terms.slice(0, 40));
  const amount = hexToUint256(terms.slice(40, 104));
  return [
    { name: "recipient", value: recipient },
    { name: "amount", value: formatWei(amount) },
  ];
}
