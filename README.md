# Delegation Decoder

Chrome extension that decodes `redeemDelegations` transactions on Etherscan block explorers.

Parses [MetaMask Delegation Framework](https://github.com/MetaMask/delegation-framework) transactions and displays decoded delegations, caveats, and executions directly in the transaction page.

![Screenshot](screenshot.png)

## Features

- Decodes delegation chains with delegate, delegator, authority, and salt
- Resolves enforcer contract addresses to human-readable names via [`@metamask/delegation-deployments`](https://github.com/MetaMask/smart-accounts-kit/tree/main/packages/delegation-deployments)
- Decodes enforcer-specific terms (token addresses, amounts, recipients, time ranges, etc.)
- Decodes ERC-7579 executions (single and batch modes)
- Resolves function selectors via [Openchain](https://api.openchain.xyz) 4byte directory
- Replaces token addresses with symbol and icon (scraped from page)
- Tooltips with enforcer descriptions from source NatSpec
- Click-to-expand truncated hex values
- Special address labels: `Root` authority, `Any` delegate
- One card per permission context for multi-delegation transactions
- Native Etherscan styling

## Install

```bash
yarn install
yarn build
```

1. Open `chrome://extensions`
2. Enable **Developer mode**
3. Click **Load unpacked** and select the `dist/` directory

