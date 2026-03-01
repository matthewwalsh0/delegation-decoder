/**
 * Builds a lookup map from enforcer contract address (lowercase) -> enforcer name
 * by importing deployment data from @metamask/delegation-deployments.
 *
 * The deployments package exports per-version address objects with keys like
 * "AllowedCalldataEnforcer", "TimestampEnforcer", etc. We invert these into
 * a single address->name map across all versions.
 */
import { DELEGATOR_CONTRACTS } from "@metamask/delegation-deployments";

/** Enforcer contract names we care about (non-infrastructure keys). */
  const INFRASTRUCTURE_KEYS = new Set([
  "DelegationManager",
  "EntryPoint",
  "SimpleFactory",
  "MultiSigDeleGatorImpl",
  "HybridDeleGatorImpl",
  "EIP7702StatelessDeleGatorImpl",
  ]);

  export const ENFORCER_ADDRESSES: Record<string, string> =
  buildEnforcerAddressMap();

/**
 * Builds the enforcer address -> name lookup by iterating all versions
 * and chains from the deployments package.
 */
function buildEnforcerAddressMap(): Record<string, string> {
  const map: Record<string, string> = {};

  for (const versionMap of Object.values(DELEGATOR_CONTRACTS)) {
    for (const chainContracts of Object.values(versionMap)) {
      for (const [name, address] of Object.entries(chainContracts)) {
        if (INFRASTRUCTURE_KEYS.has(name)) continue;
        map[address.toLowerCase()] = name;
      }
    }
  }

  return map;
}
