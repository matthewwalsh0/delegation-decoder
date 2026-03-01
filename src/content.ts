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

  if (
    !cleanHex
      .slice(2, 10)
      .toLowerCase()
      .startsWith(REDEEM_DELEGATIONS_SELECTOR)
  ) {
    return;
  }

  let parsed;

  try {
    parsed = parseRedeemDelegations(cleanHex);
  } catch (e) {
    console.error("[Caveat Decoder] Parse error:", e);
    return;
  }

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
