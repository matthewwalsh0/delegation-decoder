/**
 * Enforcer term decoders — one file per enforcer.
 * Re-exports the assembled DECODERS and ENFORCER_DESCRIPTIONS records and shared types.
 */

export type { DecodedParam, TermsDecoder } from "./utils";

import { TermsDecoder } from "./utils";
import { decode as AllowedTargetsEnforcer, description as AllowedTargetsEnforcerDesc } from "./AllowedTargetsEnforcer";
import { decode as AllowedMethodsEnforcer, description as AllowedMethodsEnforcerDesc } from "./AllowedMethodsEnforcer";
import { decode as AllowedCalldataEnforcer, description as AllowedCalldataEnforcerDesc } from "./AllowedCalldataEnforcer";
import { decode as TimestampEnforcer, description as TimestampEnforcerDesc } from "./TimestampEnforcer";
import { decode as BlockNumberEnforcer, description as BlockNumberEnforcerDesc } from "./BlockNumberEnforcer";
import { decode as LimitedCallsEnforcer, description as LimitedCallsEnforcerDesc } from "./LimitedCallsEnforcer";
import { decode as NonceEnforcer, description as NonceEnforcerDesc } from "./NonceEnforcer";
import { decode as IdEnforcer, description as IdEnforcerDesc } from "./IdEnforcer";
import { decode as ValueLteEnforcer, description as ValueLteEnforcerDesc } from "./ValueLteEnforcer";
import { decode as ERC20TransferAmountEnforcer, description as ERC20TransferAmountEnforcerDesc } from "./ERC20TransferAmountEnforcer";
import { decode as NativeBalanceChangeEnforcer, description as NativeBalanceChangeEnforcerDesc } from "./NativeBalanceChangeEnforcer";
import { decode as NativeTokenTransferAmountEnforcer, description as NativeTokenTransferAmountEnforcerDesc } from "./NativeTokenTransferAmountEnforcer";
import { decode as NativeTokenPaymentEnforcer, description as NativeTokenPaymentEnforcerDesc } from "./NativeTokenPaymentEnforcer";
import { decode as ERC20BalanceChangeEnforcer, description as ERC20BalanceChangeEnforcerDesc } from "./ERC20BalanceChangeEnforcer";
import { decode as ERC20PeriodTransferEnforcer, description as ERC20PeriodTransferEnforcerDesc } from "./ERC20PeriodTransferEnforcer";
import { decode as ERC20StreamingEnforcer, description as ERC20StreamingEnforcerDesc } from "./ERC20StreamingEnforcer";
import { decode as ERC721TransferEnforcer, description as ERC721TransferEnforcerDesc } from "./ERC721TransferEnforcer";
import { decode as ERC721BalanceChangeEnforcer, description as ERC721BalanceChangeEnforcerDesc } from "./ERC721BalanceChangeEnforcer";
import { decode as ERC1155BalanceChangeEnforcer, description as ERC1155BalanceChangeEnforcerDesc } from "./ERC1155BalanceChangeEnforcer";
import { decode as DeployedEnforcer, description as DeployedEnforcerDesc } from "./DeployedEnforcer";
import { decode as RedeemerEnforcer, description as RedeemerEnforcerDesc } from "./RedeemerEnforcer";
import { decode as OwnershipTransferEnforcer, description as OwnershipTransferEnforcerDesc } from "./OwnershipTransferEnforcer";
import { decode as ExactCalldataEnforcer, description as ExactCalldataEnforcerDesc } from "./ExactCalldataEnforcer";
import { decode as ArgsEqualityCheckEnforcer, description as ArgsEqualityCheckEnforcerDesc } from "./ArgsEqualityCheckEnforcer";
import { decode as ERC20BalanceGteEnforcer, description as ERC20BalanceGteEnforcerDesc } from "./ERC20BalanceGteEnforcer";
import { decode as NativeBalanceGteEnforcer, description as NativeBalanceGteEnforcerDesc } from "./NativeBalanceGteEnforcer";
import { decode as SpecificActionERC20TransferBatchEnforcer, description as SpecificActionERC20TransferBatchEnforcerDesc } from "./SpecificActionERC20TransferBatchEnforcer";
import { decode as ExactExecutionEnforcer, description as ExactExecutionEnforcerDesc } from "./ExactExecutionEnforcer";
import { decode as ExactCalldataBatchEnforcer, description as ExactCalldataBatchEnforcerDesc } from "./ExactCalldataBatchEnforcer";
import { decode as ExactExecutionBatchEnforcer, description as ExactExecutionBatchEnforcerDesc } from "./ExactExecutionBatchEnforcer";
import { decode as MultiTokenPeriodEnforcer, description as MultiTokenPeriodEnforcerDesc } from "./MultiTokenPeriodEnforcer";
import { decode as NativeTokenPeriodTransferEnforcer, description as NativeTokenPeriodTransferEnforcerDesc } from "./NativeTokenPeriodTransferEnforcer";
import { decode as NativeTokenStreamingEnforcer, description as NativeTokenStreamingEnforcerDesc } from "./NativeTokenStreamingEnforcer";

export const DECODERS: Record<string, TermsDecoder> = {
  AllowedTargetsEnforcer,
  AllowedMethodsEnforcer,
  AllowedCalldataEnforcer,
  TimestampEnforcer,
  BlockNumberEnforcer,
  LimitedCallsEnforcer,
  NonceEnforcer,
  IdEnforcer,
  ValueLteEnforcer,
  ERC20TransferAmountEnforcer,
  NativeBalanceChangeEnforcer,
  NativeTokenTransferAmountEnforcer,
  NativeTokenPaymentEnforcer,
  ERC20BalanceChangeEnforcer,
  ERC20PeriodTransferEnforcer,
  ERC20StreamingEnforcer,
  ERC721TransferEnforcer,
  ERC721BalanceChangeEnforcer,
  ERC1155BalanceChangeEnforcer,
  DeployedEnforcer,
  RedeemerEnforcer,
  OwnershipTransferEnforcer,
  ExactCalldataEnforcer,
  ArgsEqualityCheckEnforcer,
  ERC20BalanceGteEnforcer,
  NativeBalanceGteEnforcer,
  SpecificActionERC20TransferBatchEnforcer,
  ExactExecutionEnforcer,
  ExactCalldataBatchEnforcer,
  ExactExecutionBatchEnforcer,
  MultiTokenPeriodEnforcer,
  NativeTokenPeriodTransferEnforcer,
  NativeTokenStreamingEnforcer,
};

export const ENFORCER_DESCRIPTIONS: Record<string, string> = {
  AllowedCalldataEnforcer: AllowedCalldataEnforcerDesc,
  AllowedMethodsEnforcer: AllowedMethodsEnforcerDesc,
  AllowedTargetsEnforcer: AllowedTargetsEnforcerDesc,
  ArgsEqualityCheckEnforcer: ArgsEqualityCheckEnforcerDesc,
  BlockNumberEnforcer: BlockNumberEnforcerDesc,
  DeployedEnforcer: DeployedEnforcerDesc,
  ERC1155BalanceChangeEnforcer: ERC1155BalanceChangeEnforcerDesc,
  ERC20BalanceChangeEnforcer: ERC20BalanceChangeEnforcerDesc,
  ERC20BalanceGteEnforcer: ERC20BalanceGteEnforcerDesc,
  ERC20PeriodTransferEnforcer: ERC20PeriodTransferEnforcerDesc,
  ERC20StreamingEnforcer: ERC20StreamingEnforcerDesc,
  ERC20TransferAmountEnforcer: ERC20TransferAmountEnforcerDesc,
  ERC721BalanceChangeEnforcer: ERC721BalanceChangeEnforcerDesc,
  ERC721TransferEnforcer: ERC721TransferEnforcerDesc,
  ExactCalldataBatchEnforcer: ExactCalldataBatchEnforcerDesc,
  ExactCalldataEnforcer: ExactCalldataEnforcerDesc,
  ExactExecutionBatchEnforcer: ExactExecutionBatchEnforcerDesc,
  ExactExecutionEnforcer: ExactExecutionEnforcerDesc,
  IdEnforcer: IdEnforcerDesc,
  LimitedCallsEnforcer: LimitedCallsEnforcerDesc,
  MultiTokenPeriodEnforcer: MultiTokenPeriodEnforcerDesc,
  NativeBalanceChangeEnforcer: NativeBalanceChangeEnforcerDesc,
  NativeBalanceGteEnforcer: NativeBalanceGteEnforcerDesc,
  NativeTokenPaymentEnforcer: NativeTokenPaymentEnforcerDesc,
  NativeTokenPeriodTransferEnforcer: NativeTokenPeriodTransferEnforcerDesc,
  NativeTokenStreamingEnforcer: NativeTokenStreamingEnforcerDesc,
  NativeTokenTransferAmountEnforcer: NativeTokenTransferAmountEnforcerDesc,
  NonceEnforcer: NonceEnforcerDesc,
  OwnershipTransferEnforcer: OwnershipTransferEnforcerDesc,
  RedeemerEnforcer: RedeemerEnforcerDesc,
  SpecificActionERC20TransferBatchEnforcer: SpecificActionERC20TransferBatchEnforcerDesc,
  TimestampEnforcer: TimestampEnforcerDesc,
  ValueLteEnforcer: ValueLteEnforcerDesc,
};
