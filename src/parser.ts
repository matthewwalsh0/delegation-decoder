/**
 * Parses redeemDelegations calldata and decodes all delegation data
 * including enforcer names and caveat terms.
 *
 * This module is purely data — no DOM or display logic.
 *
 * redeemDelegations(bytes[] _permissionContexts, bytes32[] _modes, bytes[] _executionCallDatas)
 */
import { decode } from "@metamask/abi-utils";
import {
  decodeDelegations,
  type Delegation,
  type Caveat,
  type Hex,
} from "@metamask/delegation-core";
import { bytesToHex } from "@metamask/utils";

import { ENFORCER_ADDRESSES } from "./addresses";
import { DECODERS, type DecodedParam } from "./decoders";

export type { DecodedParam };

export type CallType = "single" | "batch" | "delegatecall" | "unknown";
export type ExecType = "default" | "try" | "unknown";

export interface ExecutionMode {
  raw: Hex;
  callType: CallType;
  execType: ExecType;
}

export interface Execution {
  target: Hex;
  value: bigint;
  callData: Hex;
  decodedCalldata?: import("./calldata").DecodedCalldata;
}

export interface DecodedCaveat {
  enforcerAddress: string;
  enforcerName: string;
  params: DecodedParam[];
  rawTerms: string;
  error?: string;
}

export interface DecodedDelegation {
  delegate: string;
  delegator: string;
  authority: string;
  salt: bigint;
  caveats: DecodedCaveat[];
}

export interface DecodedRedeemDelegations {
  delegations: DecodedDelegation[][];
  modes: ExecutionMode[];
  executions: Execution[][];
  /** All token addresses found in decoded caveat terms, for token info resolution. */
  tokenAddresses: string[];
}

export const REDEEM_DELEGATIONS_SELECTOR = "cef6d209";

/**
 * Parse and fully decode redeemDelegations calldata.
 * Returns decoded delegations with resolved enforcer names and caveat terms,
 * decoded executions, and a list of token addresses found in the terms.
 */
export function parseRedeemDelegations(
  rawHex: string,
): DecodedRedeemDelegations | null {
  let hex = rawHex.startsWith("0x") ? rawHex.slice(2) : rawHex;

  const selector = hex.slice(0, 8);
  if (selector !== REDEEM_DELEGATIONS_SELECTOR) {
    return null;
  }
  hex = hex.slice(8);

  // Decode the outer tuple: (bytes[], bytes32[], bytes[])
  const outerData = `0x${hex}` as Hex;
  const [permissionContexts, rawModes, rawExecCallDatas] = decode(
    ["bytes[]", "bytes32[]", "bytes[]"] as const,
    outerData,
  );

  // Each permissionContext is abi.encode(Delegation[]) — decode with delegation-core
  const rawDelegations: Delegation<Hex>[][] = (
    permissionContexts as Uint8Array[]
  ).map((ctx) => decodeDelegations(ctx));

  // Decode delegations with caveat resolution
  const delegations = rawDelegations.map(decodeDelegationChain);

  // Parse execution modes
  const modes: ExecutionMode[] = (rawModes as Uint8Array[]).map((m) =>
    parseExecutionMode(bytesToHex(m) as Hex),
  );

  // Decode execution calldata using modes
  const execHexes: Hex[] = (rawExecCallDatas as Uint8Array[]).map(
    (d) => bytesToHex(d) as Hex,
  );

  const executions: Execution[][] = execHexes.map((execHex, i) => {
    const mode = modes[i];
    if (!mode) {
      return [{ target: "0x" as Hex, value: 0n, callData: execHex }];
    }
    return decodeExecution(mode, execHex);
  });

  const tokenAddresses = collectTokenAddresses(delegations);

  return { delegations, modes, executions, tokenAddresses };
}

/**
 * Parse a bytes32 mode into its callType and execType components.
 */
export function parseExecutionMode(modeHex: Hex): ExecutionMode {
  const callTypeByte = parseInt(modeHex.slice(2, 4), 16);
  const execTypeByte = parseInt(modeHex.slice(4, 6), 16);

  const callType: CallType =
    callTypeByte === 0x00
      ? "single"
      : callTypeByte === 0x01
        ? "batch"
        : callTypeByte === 0xff
          ? "delegatecall"
          : "unknown";

  const execType: ExecType =
    execTypeByte === 0x00
      ? "default"
      : execTypeByte === 0x01
        ? "try"
        : "unknown";

  return { raw: modeHex, callType, execType };
}

/**
 * Decode a single execution from packed encoding.
 * Format: encodePacked(address target, uint256 value, bytes callData)
 * = 20 bytes target + 32 bytes value + remaining bytes callData
 */
export function decodeSingleExecution(hex: Hex): Execution {
  const raw = hex.slice(2);

  const target = `0x${raw.slice(0, 40)}` as Hex;
  const value = BigInt(`0x${raw.slice(40, 104)}`);
  const callData = `0x${raw.slice(104)}` as Hex;

  return { target, value, callData };
}

/**
 * Decode a batch of executions from ABI-encoded encoding.
 * Format: abi.encode(Execution[]) where Execution = (address target, uint256 value, bytes callData)
 */
export function decodeBatchExecution(data: Hex): Execution[] {
  const decoded = decode(
    ["(address,uint256,bytes)[]"] as const,
    data,
  ) as unknown as [unknown[]];

  const tuples = decoded[0] as Array<[string, bigint, Uint8Array]>;

  return tuples.map(([target, value, callData]) => ({
    target: (target as string).toLowerCase() as Hex,
    value: value as bigint,
    callData: bytesToHex(callData as Uint8Array) as Hex,
  }));
}

/**
 * Decode execution calldata based on the execution mode.
 */
export function decodeExecution(
  mode: ExecutionMode,
  callData: Hex,
): Execution[] {
  if (mode.callType === "single" || mode.callType === "delegatecall") {
    return [decodeSingleExecution(callData)];
  }

  if (mode.callType === "batch") {
    return decodeBatchExecution(callData);
  }

  // Unknown mode — return as a single opaque execution
  return [{ target: "0x" as Hex, value: 0n, callData }];
}



/**
 * Decode a single caveat into its enforcer name and decoded parameters.
 */
function decodeCaveat(caveat: Caveat<Hex>): DecodedCaveat {
  const enforcerAddress = caveat.enforcer.toLowerCase();
  const enforcerName = ENFORCER_ADDRESSES[enforcerAddress] || "Unknown Enforcer";
  const rawTerms = caveat.terms.slice(2); // strip 0x

  const decoder = DECODERS[enforcerName];

  if (!decoder || !rawTerms) {
    return { enforcerAddress, enforcerName, params: [], rawTerms, error: rawTerms ? undefined : "empty terms" };
  }

  try {
    const params = decoder(rawTerms);
    return { enforcerAddress, enforcerName, params, rawTerms };
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return { enforcerAddress, enforcerName, params: [], rawTerms, error: message };
  }
}

/**
 * Decode a delegation chain into decoded delegations with resolved caveats.
 */
function decodeDelegationChain(delegations: Delegation<Hex>[]): DecodedDelegation[] {
  return delegations.map((delegation) => ({
    delegate: delegation.delegate,
    delegator: delegation.delegator,
    authority: delegation.authority,
    salt: delegation.salt,
    caveats: delegation.caveats.map(decodeCaveat),
  }));
}

/**
 * Collect all token addresses from decoded caveat params.
 */
function collectTokenAddresses(delegations: DecodedDelegation[][]): string[] {
  const addresses = new Set<string>();

  for (const chain of delegations) {
    for (const delegation of chain) {
      for (const caveat of delegation.caveats) {
        for (const p of caveat.params) {
          if (p.tokenAmount) {
            addresses.add(p.tokenAmount.tokenAddress.toLowerCase());
          }
        }
      }
    }
  }

  return Array.from(addresses);
}
