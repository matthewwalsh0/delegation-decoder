/**
 * Shared types and utility functions for enforcer term decoders.
 */

export interface DecodedParam {
  name: string;
  value: string;
  /** If present, this param is a token amount that can be formatted with token metadata. */
  tokenAmount?: {
    rawAmount: bigint;
    /** The token contract address (lowercase, 0x-prefixed) associated with this amount. */
    tokenAddress: string;
  };
  /** If present, the value is calldata that has been decoded via 4byte lookup. */
  decodedCalldata?: import("../calldata").DecodedCalldata;
}

export type TermsDecoder = (terms: string) => DecodedParam[];

export function hexToAddress(hex: string): string {
  return "0x" + hex.slice(0, 40);
}

export function hexToUint256(hex: string): bigint {
  if (!hex) return 0n;
  return BigInt("0x" + hex);
}

export function hexToBytes4(hex: string): string {
  return "0x" + hex.slice(0, 8);
}

export function formatTimestamp(ts: bigint): string {
  if (ts === 0n) return "0 (no limit)";
  const date = new Date(Number(ts) * 1000);
  return `${ts} (${date.toISOString()})`;
}

export function formatUint256(val: bigint): string {
  return val.toString();
}

export function formatWei(val: bigint): string {
  if (val === 0n) return "0";
  const eth = Number(val) / 1e18;
  if (eth >= 0.000001) return `${val} wei (${eth.toFixed(8)} ETH)`;
  return `${val} wei`;
}

export function formatTokenAmount(val: bigint): string {
  if (val === 0n) return "0";
  // Show raw value since we can't know token decimals from terms alone
  return `${val} (raw)`;
}

/**
 * Decode ERC-7579 batch-encoded execution terms.
 * Layout: each entry is packed as [target:20][value:32][calldataLen:32][calldata:N].
 */
export function decodeBatchExecutionTerms(terms: string, _label: string): DecodedParam[] {
  // ERC-7579 batch: no length prefix — entries are packed end-to-end:
  // [target:20][value:32][calldataLen:32][calldata:N]
  const results: DecodedParam[] = [];
  let offset = 0;
  let idx = 0;

  while (offset < terms.length) {
    if (offset + 168 > terms.length) break; // minimum: 20+32+32 = 84 bytes = 168 hex
    const target = hexToAddress(terms.slice(offset, offset + 40));
    offset += 40;
    const value = hexToUint256(terms.slice(offset, offset + 64));
    offset += 64;
    const calldataLen = Number(hexToUint256(terms.slice(offset, offset + 64)));
    offset += 64;
    const calldataHexLen = calldataLen * 2;
    const callData = "0x" + terms.slice(offset, offset + calldataHexLen);
    offset += calldataHexLen;

    const prefix = `[${idx}] `;
    results.push({ name: `${prefix}target`, value: target });
    results.push({ name: `${prefix}value`, value: formatWei(value) });
    results.push({ name: `${prefix}callData`, value: callData || "(empty)" });
    idx++;
  }

  if (results.length === 0) {
    return [{ name: "terms", value: "0x" + terms }];
  }

  return results;
}
