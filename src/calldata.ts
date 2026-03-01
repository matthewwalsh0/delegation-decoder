/**
 * Calldata decoding module.
 *
 * Resolves 4-byte function selectors via the Openchain signature database,
 * then ABI-decodes the arguments using the resolved signature.
 */

import { decode } from "@metamask/abi-utils";
import { bytesToHex } from "@metamask/utils";

export interface DecodedCalldata {
  /** The 4-byte selector, e.g. "0xa9059cbb". */
  selector: string;
  /** The resolved function name with params, e.g. "transfer(address,uint256)". */
  functionSignature: string;
  /** Just the function name, e.g. "transfer". */
  functionName: string;
  /** The decoded arguments. */
  args: DecodedCalldataArg[];
}

export interface DecodedCalldataArg {
  /** Solidity type, e.g. "address", "uint256". */
  type: string;
  /** The parameter name from the signature (positional fallback: "arg0", "arg1"...). */
  name: string;
  /** Human-readable formatted value. */
  value: string;
}

const OPENCHAIN_API = "https://api.openchain.xyz/signature-database/v1/lookup";

/**
 * Batch-resolve a set of 4-byte selectors to their most likely function signatures.
 * Returns a map of selector → text signature (e.g. "0xa9059cbb" → "transfer(address,uint256)").
 * Selectors that cannot be resolved are omitted from the map.
 */
export async function resolveSelectors(
  selectors: string[],
): Promise<Record<string, string>> {
  if (selectors.length === 0) return {};

  const unique = [...new Set(selectors)];
  const result: Record<string, string> = {};

  // Openchain supports comma-separated selectors in a single request
  // but let's batch in groups of 20 to avoid URL length issues
  const batchSize = 20;

  for (let i = 0; i < unique.length; i += batchSize) {
    const batch = unique.slice(i, i + batchSize);
    const param = batch.join(",");

    try {
      const url = `${OPENCHAIN_API}?function=${encodeURIComponent(param)}&filter=true`;
      const resp = await fetch(url);

      if (!resp.ok) continue;

      const data = await resp.json();

      if (data.ok && data.result?.function) {
        for (const [sel, matches] of Object.entries(data.result.function)) {
          const arr = matches as Array<{ name: string }> | null;

          if (arr && arr.length > 0) {
            result[sel.toLowerCase()] = arr[0].name;
          }
        }
      }
    } catch {
      // Network error — skip this batch silently
    }
  }

  return result;
}

/**
 * Decode calldata hex using a pre-resolved selector→signature map.
 * Returns null if the selector is not in the map or decoding fails.
 *
 * @param calldata Full calldata hex string (0x + selector + encoded args)
 * @param selectorMap Pre-resolved map from resolveSelectors()
 */
export function decodeCalldata(
  calldata: string,
  selectorMap: Record<string, string>,
): DecodedCalldata | null {
  if (!calldata || calldata.length < 10) return null;

  const selector = calldata.slice(0, 10).toLowerCase();
  const signature = selectorMap[selector];

  if (!signature) return null;

  const { name, paramTypes } = parseSignature(signature);

  if (paramTypes.length === 0) {
    return {
      selector,
      functionSignature: signature,
      functionName: name,
      args: [],
    };
  }

  // The encoded args start after the 4-byte selector
  const argsHex = `0x${calldata.slice(10)}` as `0x${string}`;

  try {
    const decoded = decode(paramTypes, argsHex);

    const args: DecodedCalldataArg[] = paramTypes.map((type, i) => ({
      type,
      name: `arg${i}`,
      value: formatDecodedValue(decoded[i], type),
    }));

    return {
      selector,
      functionSignature: signature,
      functionName: name,
      args,
    };
  } catch {
    // ABI decode failed — return just the function name without args
    return {
      selector,
      functionSignature: signature,
      functionName: name,
      args: [],
    };
  }
}

/**
 * Collect all unique 4-byte selectors from a list of calldata hex strings.
 * Only includes entries that have at least a 4-byte selector (10 hex chars with 0x).
 */
export function collectSelectors(calldataList: string[]): string[] {
  const selectors = new Set<string>();

  for (const cd of calldataList) {
    if (cd && cd.length >= 10) {
      selectors.add(cd.slice(0, 10).toLowerCase());
    }
  }

  return [...selectors];
}



/**
 * Parse a text signature like "transfer(address,uint256)" into
 * the function name and an array of parameter types.
 *
 * Handles nested tuples like "(address,uint256)[]" but keeps them as opaque type strings.
 */
function parseSignature(sig: string): { name: string; paramTypes: string[] } {
  const parenIdx = sig.indexOf("(");

  if (parenIdx === -1) {
    return { name: sig, paramTypes: [] };
  }

  const name = sig.slice(0, parenIdx);
  const paramsStr = sig.slice(parenIdx + 1, sig.lastIndexOf(")"));

  if (!paramsStr) {
    return { name, paramTypes: [] };
  }

  // Split on commas that are not inside parentheses
  const paramTypes: string[] = [];
  let depth = 0;
  let current = "";

  for (const ch of paramsStr) {
    if (ch === "(") depth++;
    else if (ch === ")") depth--;

    if (ch === "," && depth === 0) {
      paramTypes.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }

  if (current.trim()) {
    paramTypes.push(current.trim());
  }

  return { name, paramTypes };
}

function formatDecodedValue(value: unknown, type: string): string {
  if (value instanceof Uint8Array) {
    return bytesToHex(value);
  }

  if (typeof value === "bigint") {
    return value.toString();
  }

  if (Array.isArray(value)) {
    const formatted = value.map((v) => formatDecodedValue(v, type));
    return `[${formatted.join(", ")}]`;
  }

  if (typeof value === "boolean") {
    return value.toString();
  }

  if (typeof value === "string") {
    // Addresses: ensure lowercase 0x-prefixed
    if (type.startsWith("address")) {
      return value.toLowerCase().startsWith("0x") ? value.toLowerCase() : "0x" + value.toLowerCase();
    }

    return value;
  }

  return String(value);
}
