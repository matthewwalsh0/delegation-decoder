/**
 * Content script entry point.
 * Pure orchestration: extract hex → parse → resolve calldata → resolve tokens → render → inject.
 */

import {
  collectSelectors,
  decodeCalldata,
  resolveSelectors,
} from "./calldata";
import { extractRawInputHex, injectCards, initPopovers, initTruncatedHexHandlers } from "./page";
import {
  parseRedeemDelegations,
  REDEEM_DELEGATIONS_SELECTOR,
} from "./parser";
import type { DecodedRedeemDelegations } from "./parser";
import { resolveTokenInfo } from "./tokens";
import { renderDecodedCards } from "./ui";

function main(): void {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => void injectDecodedCaveats());
  } else {
    void injectDecodedCaveats();
  }
}

async function injectDecodedCaveats(): Promise<void> {
  const rawHex = extractRawInputHex();
  if (!rawHex) return;

  const cleanHex = rawHex.startsWith("0x") ? rawHex : "0x" + rawHex;
  const parsed = findAndParseRedeemDelegations(cleanHex);

  if (!parsed || parsed.delegations.length === 0) return;

  const tokenInfoMap = resolveTokenInfo(parsed.tokenAddresses);

  // Inject cards immediately with raw calldata
  const cards = renderDecodedCards(parsed, tokenInfoMap);
  injectCards(cards);
  initTruncatedHexHandlers();

  // Then resolve calldata selectors in background and update the cards
  const allCalldata = collectAllCalldata(parsed);
  const selectors = collectSelectors(allCalldata);

  if (selectors.length > 0) {
    try {
      const selectorMap = await resolveSelectors(selectors);

      if (Object.keys(selectorMap).length > 0) {
        attachDecodedCalldata(parsed, selectorMap);
        const updatedCards = renderDecodedCards(parsed, tokenInfoMap);

        cards.forEach((card, i) => {
          if (updatedCards[i]) {
            card.replaceWith(updatedCards[i]);
          }
        });

        initPopovers();
        initTruncatedHexHandlers();
      }
    } catch {
      // Selector resolution failed — cards already show raw calldata
    }
  }
}

function collectAllCalldata(parsed: DecodedRedeemDelegations): string[] {
  const calldataValues: string[] = [];

  for (const chain of parsed.delegations) {
    for (const delegation of chain) {
      for (const caveat of delegation.caveats) {
        for (const p of caveat.params) {
          if (isCalldata(p.value)) {
            calldataValues.push(p.value);
          }
        }
      }
    }
  }

  for (const batch of parsed.executions) {
    for (const exec of batch) {
      if (isCalldata(exec.callData)) {
        calldataValues.push(exec.callData);
      }
    }
  }

  return calldataValues;
}

function findAndParseRedeemDelegations(hex: string): DecodedRedeemDelegations | null {
  const stripped = hex.startsWith("0x") ? hex.slice(2) : hex;
  const lower = stripped.toLowerCase();

  if (lower.startsWith(REDEEM_DELEGATIONS_SELECTOR)) {
    try {
      return parseRedeemDelegations("0x" + stripped);
    } catch (e) {
      console.error("[Delegation Decoder] Parse error:", e);
      return null;
    }
  }

  let searchFrom = 0;

  while (true) {
    const idx = lower.indexOf(REDEEM_DELEGATIONS_SELECTOR, searchFrom);
    if (idx === -1) return null;

    try {
      const result = parseRedeemDelegations("0x" + stripped.slice(idx));

      if (result && result.delegations.length > 0) {
        return result;
      }
    } catch {
      // Not a valid redeemDelegations at this offset — keep scanning
    }

    searchFrom = idx + 1;
  }
}

function isCalldata(value: string): boolean {
  return value.startsWith("0x") && value.length >= 10;
}

function attachDecodedCalldata(
  parsed: DecodedRedeemDelegations,
  selectorMap: Record<string, string>,
): void {
  for (const chain of parsed.delegations) {
    for (const delegation of chain) {
      for (const caveat of delegation.caveats) {
        for (const p of caveat.params) {
          if (isCalldata(p.value) && !p.decodedCalldata) {
            const decoded = decodeCalldata(p.value, selectorMap);

            if (decoded) {
              p.decodedCalldata = decoded;
            }
          }
        }
      }
    }
  }

  for (const batch of parsed.executions) {
    for (const exec of batch) {
      if (isCalldata(exec.callData) && !exec.decodedCalldata) {
        const decoded = decodeCalldata(exec.callData, selectorMap);

        if (decoded) {
          exec.decodedCalldata = decoded;
        }
      }
    }
  }
}

main();
