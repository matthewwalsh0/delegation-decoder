import { DecodedParam, hexToAddress, hexToUint256, formatTokenAmount, formatWei } from "./utils";

export const description = "Validates a batch of exactly 2 transactions: one specific action and one ERC-20 transfer.";

/**
 * SpecificActionERC20TransferBatchEnforcer
 * Terms: packed encoding of TermsData struct:
 *   address tokenAddress    (20 bytes) — ERC-20 token for the second (transfer) tx
 *   address recipient        (20 bytes) — transfer recipient
 *   uint256 amount           (32 bytes) — transfer amount
 *   address firstTarget      (20 bytes) — target of the first tx
 *   uint256 firstValue       (32 bytes) — value of the first tx
 *   bytes   firstCalldata    (remaining) — calldata of the first tx
 */
export function decode(terms: string): DecodedParam[] {
  // Packed layout: 20 + 20 + 32 + 20 + 32 + rest = min 124 bytes (248 hex chars)
  const tokenAddress = hexToAddress(terms.slice(0, 40));
  const recipient = hexToAddress(terms.slice(40, 80));
  const amount = hexToUint256(terms.slice(80, 144));
  const firstTarget = hexToAddress(terms.slice(144, 184));
  const firstValue = hexToUint256(terms.slice(184, 248));
  const firstCalldata = terms.length > 248 ? "0x" + terms.slice(248) : "(empty)";

  return [
    { name: "tokenAddress", value: tokenAddress },
    { name: "recipient", value: recipient },
    {
      name: "amount",
      value: formatTokenAmount(amount),
      tokenAmount: { rawAmount: amount, tokenAddress },
    },
    { name: "firstTarget", value: firstTarget },
    { name: "firstValue", value: formatWei(firstValue) },
    { name: "firstCalldata", value: firstCalldata },
  ];
}
