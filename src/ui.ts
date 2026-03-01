/**
 * UI rendering module.
 * Builds the decoded caveats card as a DOM element using Etherscan's
 * native Bootstrap classes and styling conventions.
 *
 * This module handles all DOM construction and HTML formatting.
 * It receives fully decoded data and token info, and returns an HTMLElement.
 */

import type {
  DecodedRedeemDelegations,
  DecodedDelegation,
  DecodedCaveat,
  Execution,
  ExecutionMode,
  DecodedParam,
} from "./parser";
import type { TokenInfo } from "./tokens";
import { formatTokenAmount } from "./tokens";
import type { DecodedCalldata } from "./calldata";
import { ENFORCER_DESCRIPTIONS } from "./decoders";
/** Root authority constant (all 0xff). */
const ROOT_AUTHORITY = "0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff";

const ANYONE_ADDRESS = "0x0000000000000000000000000000000000000a11";

/**
 * Build one card per permission context.
 * Each card contains its delegation chain and its execution batch.
 */
export function renderDecodedCards(
  parsed: DecodedRedeemDelegations,
  tokenInfoMap: Record<string, TokenInfo>,
): HTMLDivElement[] {
  const numContexts = parsed.delegations.length;

  return parsed.delegations.map(
    (delegationChain: DecodedDelegation[], pcIdx: number) => {
      const card = document.createElement("div");
      card.className = "card p-5 mb-1";
      card.id = numContexts === 1 ? "cd-decoded-card" : `cd-decoded-card-${pcIdx}`;
      card.classList.add("cd-decoded-card");

      const container = document.createElement("div");
      card.appendChild(container);

      delegationChain.forEach(
        (delegation: DecodedDelegation, delIdx: number) => {
          renderDelegationRows(container, delegation, tokenInfoMap);

          // Separator between delegations within the chain
          if (delIdx < delegationChain.length - 1) {
            const delSep = document.createElement("hr");
            delSep.className = "cd-separator";
            container.appendChild(delSep);
          }
        },
      );

      const executionBatch = parsed.executions[pcIdx] ?? [];
      const mode = parsed.modes[pcIdx];

      if (executionBatch.length > 0) {
        const execSep = document.createElement("hr");
        execSep.className = "cd-separator";
        container.appendChild(execSep);

        const modeLabel = mode ? formatExecutionMode(mode) : "Unknown";

        executionBatch.forEach((exec: Execution, execIdx: number) => {
          // Separator between executions within the batch
          if (execIdx > 0) {
            const sep = document.createElement("hr");
            sep.className = "cd-separator";
            container.appendChild(sep);
          }

          const execTooltip = makeTooltip("An ERC-7579 execution that will be performed by the delegator account.");
          const execLabel = `${execTooltip}Execution:`;

          let modeValue: string;
          const modeBadge = `<span class="${BADGE_CLASSES}">${escapeHtml(modeLabel)}</span>`;
          if (executionBatch.length > 1) {
            modeValue = `${modeBadge} <span class="${BADGE_CLASSES}">Call ${execIdx + 1}</span>`;
          } else {
            modeValue = modeBadge;
          }

          // Execution heading row with mode on the right
          container.appendChild(makeRow(execLabel, modeValue, true));

          // Individual field rows
          appendExecutionRows(container, exec, tokenInfoMap);
        });
      }

      return card;
    },
  );
}

function escapeHtml(str: string): string {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

function makeAddressLink(address: string): string {
  const clean = address.toLowerCase();
  if (clean === ANYONE_ADDRESS) return "Any";
  return `<a href="/address/${clean}" target="_blank" title="${clean}">${clean}</a>`;
}

/**
 * Render an address as a token link with icon and symbol if token info is available,
 * otherwise fall back to a plain address link.
 */
function makeTokenOrAddressLink(
  address: string,
  tokenInfoMap: Record<string, TokenInfo>,
): string {
  const clean = address.toLowerCase();
  const info = tokenInfoMap[clean];

  if (clean === ANYONE_ADDRESS) return "Any";

  if (info?.symbol) {
    const iconHtml = info.iconUrl
      ? `<img class="cd-token-icon" src="${escapeHtml(info.iconUrl)}">`
      : "";
    return `<a class="cd-token-link" href="/token/${clean}" target="_blank" title="${clean}">${iconHtml}${escapeHtml(info.symbol)}</a>`;
  }

  return makeAddressLink(address);
}

/**
 * Build an Etherscan-style popover tooltip using the same markup as Etherscan:
 * <i class="far fa-question-circle me-1" data-bs-toggle="popover" ...>
 * Content can include HTML (links, line breaks, etc.).
 */
function makeTooltip(bodyHtml: string): string {
  const escaped = bodyHtml.replace(/"/g, "&quot;");
  return `<i class="far fa-question-circle me-1" data-bs-container="body" data-bs-toggle="popover" data-bs-trigger="hover" data-bs-placement="top" data-bs-html="true" data-bs-content="${escaped}"></i>`;
}

/**
 * Create an Etherscan-style row using the exact same Bootstrap classes:
 *   row: <div class="row mb-4">
 *   label: <div class="col-md-3 text-dt mb-2 mb-md-0">
 *   value: <div class="col-md-9">
 */
function makeRow(label: string, value: string, rawLabel = false): HTMLDivElement {
  const row = document.createElement("div");
  row.className = "row mb-4";

  const labelDiv = document.createElement("div");
  labelDiv.className = "col-md-3 text-dt mb-2 mb-md-0";

  if (rawLabel) {
    labelDiv.innerHTML = label;
  } else {
    labelDiv.textContent = label;
  }

  const valueDiv = document.createElement("div");
  valueDiv.className = "col-md-9";
  valueDiv.innerHTML = value;

  row.appendChild(labelDiv);
  row.appendChild(valueDiv);
  return row;
}

function formatWeiValue(wei: bigint): string {
  if (wei === 0n) return "0";
  const eth = Number(wei) / 1e18;
  if (eth >= 0.000001) return `${wei} wei (${eth.toFixed(8)} ETH)`;
  return `${wei} wei`;
}

function formatExecutionMode(mode: ExecutionMode): string {
  const callLabel =
    mode.callType === "single"
      ? "Single"
      : mode.callType === "batch"
        ? "Batch"
        : mode.callType === "delegatecall"
          ? "DelegateCall"
          : "Unknown";

  const execLabel = mode.execType === "try" ? " (Try)" : "";
  return `${callLabel}${execLabel}`;
}

const BADGE_CLASSES = "badge bg-secondary bg-opacity-10 border border-secondary border-opacity-25 text-dark fw-medium text-start text-wrap py-1.5 px-2";

/** Threshold (chars) above which hex values get truncated with click-to-expand. */
const HEX_TRUNCATE_LEN = 66;

/**
 * If value is a long hex/bytes string, return HTML with a
 * truncated preview and a click handler to expand. Otherwise return null.
 * Handles: "0x1234...", "[0x1234..., 0x5678...]"
 */
function maybeTruncateHex(escapedValue: string, rawValue: string, type?: string): string | null {
  const isHex = rawValue.startsWith("0x");
  const isHexArray = rawValue.startsWith("[0x");
  if (!isHex && !isHexArray) return null;
  if (rawValue.length <= HEX_TRUNCATE_LEN) return null;
  // Don't truncate addresses (exactly 42 chars)
  if (isHex && rawValue.length === 42) return null;
  // Don't truncate bytes32 (exactly 66 chars) — now redundant with threshold but keep for clarity
  if (type === "bytes32" || (isHex && rawValue.length === 66)) return null;
  let byteCount: number | null = null;
  if (isHex) {
    const hexChars = rawValue.length - 2;
    byteCount = Math.floor(hexChars / 2);
  }
  const byteSuffix = byteCount !== null ? ` (${byteCount} bytes)` : "";
  const preview = escapeHtml(rawValue.slice(0, HEX_TRUNCATE_LEN)) + "\u2026" + escapeHtml(byteSuffix);
  return `<span class="cd-truncated-hex" title="Click to expand">`
    + `<span class="cd-hex-preview">${preview}</span>`
    + `<span class="cd-hex-full" style="display:none">${escapedValue}</span>`
    + `</span>`;
}

function makeBadge(labelHtml: string, valueHtml: string): string {
  return `<span class="${BADGE_CLASSES}"><span class="text-muted">${labelHtml}:</span> ${valueHtml}</span>`;
}

function makeFunctionBadge(functionName: string): string {
  return `<span class="${BADGE_CLASSES}"><span class="text-muted">function:</span> ${escapeHtml(functionName)}</span>`;
}

function renderDecodedCalldataBadges(
  paramName: string,
  decoded: DecodedCalldata,
  tokenInfoMap: Record<string, TokenInfo>,
  omitParamPrefix = false,
): string[] {
  const badges: string[] = [];

  const funcLabel = omitParamPrefix
    ? decoded.functionName
    : `${paramName} \u2192 ${decoded.functionName}`;
  badges.push(makeFunctionBadge(funcLabel));

  for (const arg of decoded.args) {
    const label = `${arg.name} (${arg.type})`;
    let valueDisplay: string;

    if (arg.type === "address") {
      valueDisplay = makeTokenOrAddressLink(arg.value, tokenInfoMap);
    } else {
      const escaped = escapeHtml(arg.value);
      valueDisplay = maybeTruncateHex(escaped, arg.value, arg.type) ?? escaped;
    }

    badges.push(makeBadge(escapeHtml(label), valueDisplay));
  }

  return badges;
}

/**
 * Render decoded caveat params as badge boxes.
 */
function renderCaveatParams(
  params: DecodedParam[],
  tokenInfoMap: Record<string, TokenInfo>,
): string {
  const badges: string[] = [];

  for (const p of params) {
    if (p.decodedCalldata) {
      badges.push(...renderDecodedCalldataBadges(p.name, p.decodedCalldata, tokenInfoMap));
      continue;
    }

    let displayValue: string;

    if (p.tokenAmount) {
      const info = tokenInfoMap[p.tokenAmount.tokenAddress.toLowerCase()];
      displayValue = escapeHtml(formatTokenAmount(p.tokenAmount.rawAmount, info));
    } else if (p.value.startsWith("0x") && p.value.length === 42) {
      displayValue = makeTokenOrAddressLink(p.value, tokenInfoMap);
    } else {
      const escaped = escapeHtml(p.value);
      displayValue = maybeTruncateHex(escaped, p.value) ?? escaped;
    }

    badges.push(makeBadge(escapeHtml(p.name), displayValue));
  }

  return `<div class="d-flex flex-wrap gap-2">${badges.join("")}</div>`;
}

/**
 * Render a single caveat row (enforcer name + decoded params).
 */
function renderCaveatRow(
  caveat: DecodedCaveat,
  tokenInfoMap: Record<string, TokenInfo>,
): HTMLDivElement {
  let termsHtml: string;

  if (caveat.error && caveat.params.length === 0) {
    if (caveat.error === "empty terms") {
      termsHtml = `<span class="cd-unknown-terms">(empty terms)</span>`;
    } else {
      termsHtml = `<span class="cd-unknown-terms">Decode error: ${escapeHtml(caveat.error)}</span>`;
    }
  } else if (caveat.params.length > 0) {
    termsHtml = renderCaveatParams(caveat.params, tokenInfoMap);
  } else {
    termsHtml = `<span class="cd-unknown-terms">0x${escapeHtml(caveat.rawTerms)}</span>`;
  }

  const valueHtml = termsHtml;

  // Tooltip now shows description instead of links
  const description = ENFORCER_DESCRIPTIONS[caveat.enforcerName] ?? "";
  const enforcerTooltip = description ? makeTooltip(description) : "";
  const enforcerLabel = `${enforcerTooltip}${escapeHtml(caveat.enforcerName)}:`;

  return makeRow(enforcerLabel, valueHtml, true);
}

/**
 * Append execution field rows into the container.
 */
function appendExecutionRows(
  container: HTMLElement,
  exec: Execution,
  tokenInfoMap: Record<string, TokenInfo>,
): void {
  // Target row
  const targetTooltip = makeTooltip("The contract or account address this execution is sent to.");
  container.appendChild(makeRow(`${targetTooltip}Target:`, makeTokenOrAddressLink(exec.target, tokenInfoMap), true));

  // Value row (hide if zero)
  if (exec.value !== 0n) {
    const valueTooltip = makeTooltip("The amount of native ETH sent with this execution.");
    container.appendChild(makeRow(`${valueTooltip}Value:`, escapeHtml(formatWeiValue(exec.value)), true));
  }

  const hasCalldata = exec.callData !== "0x" && exec.callData.length > 2;

  if (hasCalldata) {
    const calldataTooltip = makeTooltip("The encoded function call data for this execution.");

    if (exec.decodedCalldata) {
      const badges = renderDecodedCalldataBadges("callData", exec.decodedCalldata, tokenInfoMap, true);
      const badgeHtml = `<div class="d-flex flex-wrap gap-2">${badges.join("")}</div>`;
      container.appendChild(makeRow(`${calldataTooltip}CallData:`, badgeHtml, true));
    } else {
      const selectorHex = exec.callData.length >= 10 ? exec.callData.slice(0, 10) : "";
      const calldataHtml = `<span class="cd-calldata-block">${selectorHex ? `<span class="cd-execution-selector">${escapeHtml(selectorHex)}</span>` : ""}${exec.callData.length > 10 ? `<span class="cd-execution-rest">${escapeHtml(exec.callData.slice(10))}</span>` : ""}</span>`;
      container.appendChild(makeRow(`${calldataTooltip}CallData:`, calldataHtml, true));
    }
  }
}

/**
 * Render a single delegation's rows into the container.
 */
function renderDelegationRows(
  container: HTMLElement,
  delegation: DecodedDelegation,
  tokenInfoMap: Record<string, TokenInfo>,
): void {
  // Delegate row
  const delegateTooltip = makeTooltip("The account that received the delegation and can redeem it.");
  container.appendChild(makeRow(
    `${delegateTooltip}Delegate:`,
    makeAddressLink(delegation.delegate),
    true,
  ));

  // Delegator row
  const delegatorTooltip = makeTooltip("The account that granted the delegation.");
  container.appendChild(makeRow(
    `${delegatorTooltip}Delegator:`,
    makeAddressLink(delegation.delegator),
    true,
  ));

  // Authority row
  const authorityTooltip = makeTooltip("The parent delegation hash. 0xfff...f means this is a root delegation.");
  const authorityDisplay = delegation.authority === ROOT_AUTHORITY
    ? "Root"
    : `<span class="cd-field-value">${delegation.authority}</span>`;
  container.appendChild(makeRow(
    `${authorityTooltip}Authority:`,
    authorityDisplay,
    true,
  ));

  // Salt row
  const saltTooltip = makeTooltip("Unique nonce to prevent replay of this delegation.");
  container.appendChild(makeRow(
    `${saltTooltip}Salt:`,
    escapeHtml(delegation.salt.toString()),
    true,
  ));

  // Caveats
  for (const caveat of delegation.caveats) {
    container.appendChild(renderCaveatRow(caveat, tokenInfoMap));
  }
}
