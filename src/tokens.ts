/**
 * Token metadata resolution.
 *
 * Scrapes token symbols from the Etherscan transaction page DOM
 * (from ERC-20 token transfer links) and uses a well-known decimals
 * map for formatting raw amounts.
 */

export interface TokenInfo {
  symbol: string | null;
  decimals: number | null;
  iconUrl: string | null;
}

/**
 * Well-known ERC-20 token decimals on Ethereum mainnet.
 * Used when decimals cannot be determined from the page.
 */
const WELL_KNOWN_DECIMALS: Record<string, number> = {
  // Stablecoins
  "0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48": 6, // USDC
  "0xdac17f958d2ee523a2206206994597c13d831ec7": 6, // USDT
  "0x6b175474e89094c44da98b954eedeac495271d0f": 18, // DAI
  "0x4fabb145d64652a948d72533023f6e7a623c7c53": 18, // BUSD
  "0x8e870d67f660d95d5be530380d0ec0bd388289e1": 18, // USDP
  "0x0000000000085d4780b73119b644ae5ecd22b376": 18, // TUSD
  "0x853d955acef822db058eb8505911ed77f175b99e": 18, // FRAX
  "0x5f98805a4e8be255a32880fdec7f6728c6568ba0": 18, // LUSD
  "0x1456688345527be1f37e9e627da0837d6f08c925": 6, // USDP (Pax)
  // Wrapped ETH
  "0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2": 18, // WETH
  // Major tokens
  "0x2260fac5e5542a773aa44fbcfedf7c193bc2c599": 8, // WBTC
  "0x7d1afa7b718fb893db30a3abc0cfc608aacfebb0": 18, // MATIC
  "0x514910771af9ca656af840dff83e8264ecf986ca": 18, // LINK
  "0x1f9840a85d5af5bf1d1762f925bdaddc4201f984": 18, // UNI
  "0x7fc66500c84a76ad7e9c93437bfc5ac33e2ddae9": 18, // AAVE
  "0x9f8f72aa9304c8b593d555f12ef6589cc3a579a2": 18, // MKR
  "0x6b3595068778dd592e39a122f4f5a5cf09c90fe2": 18, // SUSHI
  "0xc00e94cb662c3520282e6f5717214004a7f26888": 18, // COMP
  "0xd533a949740bb3306d119cc777fa900ba034cd52": 18, // CRV
  "0x4e3fbd56cd56c3e72c1403e103b45db9da5b9d2b": 18, // CVX
  "0xae7ab96520de3a18e5e111b5eaab095312d7fe84": 18, // stETH
  "0xbe9895146f7af43049ca1c1ae358b0541ea49704": 18, // cbETH
  "0xae78736cd615f374d3085123a210448e74fc6393": 18, // rETH
  "0x5a98fcbea516cf06857215779fd812ca3bef1b32": 18, // LDO
  "0xc011a73ee8576fb46f5e1c5751ca3b9fe0af2a6f": 18, // SNX
  "0x111111111117dc0aa78b770fa6a738034120c302": 18, // 1INCH
  "0x95ad61b0a150d79219dcf64e1e6cc01f0b64c4ce": 18, // SHIB
};

/**
 * Scrape token symbols from the Etherscan page DOM.
 *
 * Etherscan's ERC-20 token transfer section contains links like:
 *   <a href="/token/0x{address}">
 *     <img ...>
 *     <span>
 *       <span><span data-bs-toggle="tooltip">Token Name</span></span>
 *       <span class="text-muted"> (<span data-bs-toggle="tooltip">SYMBOL</span>)</span>
 *     </span>
 *   </a>
 *
 * We extract the symbol from the parenthesized text.
 */
export function scrapeTokenInfo(): Record<string, { symbol: string | null; iconUrl: string | null }> {
  const result: Record<string, { symbol: string | null; iconUrl: string | null }> = {};

  // Find all links to /token/{address}
  const tokenLinks = document.querySelectorAll<HTMLAnchorElement>(
    'a[href^="/token/0x"]',
  );

  for (const link of Array.from(tokenLinks)) {
    const href = link.getAttribute("href");
    if (!href) continue;

    // Extract token address from href: /token/0x... or /token/0x...?a=...
    const match = href.match(/^\/token\/(0x[0-9a-fA-F]{40})/);
    if (!match) continue;

    const address = match[1].toLowerCase();

    // Skip if we already have a complete entry (with symbol)
    if (result[address]?.symbol) continue;

    let symbol: string | null = null;
    let iconUrl: string | null = null;

    // Scrape icon URL from <img> inside the link
    const img = link.querySelector<HTMLImageElement>("img");
    if (img && img.src) {
      iconUrl = img.src;
    }

    // Look for the symbol in the parenthesized text: " (SYMBOL)"
    // The pattern is <span class="text-muted"> (<span ...>SYMBOL</span>)</span>
    const mutedSpan = link.querySelector("span.text-muted");
    if (mutedSpan) {
      const innerSpan = mutedSpan.querySelector("span");
      if (innerSpan) {
        const text = innerSpan.textContent?.trim();
        if (text) {
          symbol = text;
        }
      }
    }

    // Fallback: try tooltip span
    if (!symbol) {
      const tooltipSpan = link.querySelector(
        'span[data-bs-toggle="tooltip"]',
      );

      if (tooltipSpan) {
        const text = tooltipSpan.textContent?.trim();
        if (text && text.length <= 10 && !text.includes("0x")) {
          symbol = text;
        }
      }
    }

    if (symbol || iconUrl) {
      result[address] = { symbol, iconUrl };
    }
  }

  return result;
}

/**
 * Build a complete token info map by combining page-scraped symbols
 * with well-known decimals.
 */
export function resolveTokenInfo(
  tokenAddresses: string[],
): Record<string, TokenInfo> {
  const scraped = scrapeTokenInfo();
  const result: Record<string, TokenInfo> = {};

  // Include all page-scraped tokens so execution targets etc. also resolve
  for (const [addr, info] of Object.entries(scraped)) {
    result[addr] = {
      symbol: info.symbol,
      decimals: WELL_KNOWN_DECIMALS[addr] ?? null,
      iconUrl: info.iconUrl,
    };
  }

  // Ensure explicitly requested addresses are present even if not scraped
  for (const addr of tokenAddresses) {
    const lower = addr.toLowerCase();

    if (!result[lower]) {
      result[lower] = {
        symbol: null,
        decimals: WELL_KNOWN_DECIMALS[lower] ?? null,
        iconUrl: null,
      };
    }
  }

  return result;
}

/**
 * Format a raw token amount using decimals and symbol.
 */
export function formatTokenAmount(
  rawAmount: bigint,
  info: TokenInfo | undefined,
): string {
  if (rawAmount === 0n) return "0";

  const symbol = info?.symbol;
  const decimals = info?.decimals;

  if (decimals !== null && decimals !== undefined) {
    const divisor = 10n ** BigInt(decimals);
    const whole = rawAmount / divisor;
    const remainder = rawAmount % divisor;

    let formatted: string;

    if (remainder === 0n) {
      formatted = whole.toString();
    } else {
      const remainderStr = remainder.toString().padStart(decimals, "0");
      // Trim trailing zeros
      const trimmed = remainderStr.replace(/0+$/, "");
      formatted = `${whole}.${trimmed}`;
    }

    if (symbol) {
      return `${formatted} ${symbol}`;
    }

    return `${formatted} (${rawAmount} raw)`;
  }

  // No decimals known — show raw with symbol if available
  if (symbol) {
    return `${rawAmount} raw ${symbol}`;
  }

  return `${rawAmount} (raw)`;
}

