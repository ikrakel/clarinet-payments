import { describe, expect, it } from "vitest";
import { Cl } from "@stacks/transactions";

const accounts = simnet.getAccounts();
const deployer = accounts.get("deployer")!;
const wallet1 = accounts.get("wallet_1")!;
const wallet2 = accounts.get("wallet_2")!;
const wallet3 = accounts.get("wallet_3")!;
const wallet4 = accounts.get("wallet_4")!;
const wallet5 = accounts.get("wallet_5")!;

// Helper to create a recipient tuple
function recipient(to: string, amount: number | bigint) {
  return Cl.tuple({
    to: Cl.principal(to),
    amount: Cl.uint(amount),
  });
}

// Helper to generate random addresses for testing
function generateTestAddresses(count: number): string[] {
  const addresses: string[] = [];
  const availableWallets = [wallet1, wallet2, wallet3, wallet4, wallet5];

  for (let i = 0; i < count; i++) {
    addresses.push(availableWallets[i % availableWallets.length]);
  }
  return addresses;
}

describe("multi-transfer", () => {
  describe("transfer-many", () => {
    it("should transfer to a single recipient", () => {
      const recipients = [recipient(wallet1, 1000000)];

      const initialBalance = simnet.getAssetsMap().get("STX")?.get(wallet1) ?? 0n;

      const { result } = simnet.callPublicFn(
        "multi-transfer",
        "transfer-many",
        [Cl.list(recipients)],
        deployer
      );

      expect(result).toBeOk(Cl.bool(true));

      const finalBalance = simnet.getAssetsMap().get("STX")?.get(wallet1) ?? 0n;
      expect(finalBalance - initialBalance).toBe(1000000n);
    });

    it("should transfer to multiple recipients (3)", () => {
      const recipients = [
        recipient(wallet1, 1000000),
        recipient(wallet2, 2000000),
        recipient(wallet3, 3000000),
      ];

      const initialBalance1 = simnet.getAssetsMap().get("STX")?.get(wallet1) ?? 0n;
      const initialBalance2 = simnet.getAssetsMap().get("STX")?.get(wallet2) ?? 0n;
      const initialBalance3 = simnet.getAssetsMap().get("STX")?.get(wallet3) ?? 0n;

      const { result } = simnet.callPublicFn(
        "multi-transfer",
        "transfer-many",
        [Cl.list(recipients)],
        deployer
      );

      expect(result).toBeOk(Cl.bool(true));

      const finalBalance1 = simnet.getAssetsMap().get("STX")?.get(wallet1) ?? 0n;
      const finalBalance2 = simnet.getAssetsMap().get("STX")?.get(wallet2) ?? 0n;
      const finalBalance3 = simnet.getAssetsMap().get("STX")?.get(wallet3) ?? 0n;

      expect(finalBalance1 - initialBalance1).toBe(1000000n);
      expect(finalBalance2 - initialBalance2).toBe(2000000n);
      expect(finalBalance3 - initialBalance3).toBe(3000000n);
    });

    it("should transfer to 10 recipients", () => {
      const addresses = generateTestAddresses(10);
      const recipients = addresses.map((addr, i) => recipient(addr, (i + 1) * 100000));

      const initialBalances = new Map<string, bigint>();
      addresses.forEach(addr => {
        initialBalances.set(addr, simnet.getAssetsMap().get("STX")?.get(addr) ?? 0n);
      });

      const { result } = simnet.callPublicFn(
        "multi-transfer",
        "transfer-many",
        [Cl.list(recipients)],
        deployer
      );

      expect(result).toBeOk(Cl.bool(true));

      // Verify total transferred to each unique address
      const expectedTransfers = new Map<string, bigint>();
      addresses.forEach((addr, i) => {
        const amount = BigInt((i + 1) * 100000);
        expectedTransfers.set(addr, (expectedTransfers.get(addr) ?? 0n) + amount);
      });

      for (const [addr, expectedAmount] of expectedTransfers) {
        const finalBalance = simnet.getAssetsMap().get("STX")?.get(addr) ?? 0n;
        const initialBalance = initialBalances.get(addr) ?? 0n;
        expect(finalBalance - initialBalance).toBe(expectedAmount);
      }
    });

    it("should transfer to 25 recipients", () => {
      const addresses = generateTestAddresses(25);
      const recipients = addresses.map((addr, i) => recipient(addr, (i + 1) * 10000));

      const initialBalances = new Map<string, bigint>();
      addresses.forEach(addr => {
        initialBalances.set(addr, simnet.getAssetsMap().get("STX")?.get(addr) ?? 0n);
      });

      const { result } = simnet.callPublicFn(
        "multi-transfer",
        "transfer-many",
        [Cl.list(recipients)],
        deployer
      );

      expect(result).toBeOk(Cl.bool(true));

      // Verify total transferred to each unique address
      const expectedTransfers = new Map<string, bigint>();
      addresses.forEach((addr, i) => {
        const amount = BigInt((i + 1) * 10000);
        expectedTransfers.set(addr, (expectedTransfers.get(addr) ?? 0n) + amount);
      });

      for (const [addr, expectedAmount] of expectedTransfers) {
        const finalBalance = simnet.getAssetsMap().get("STX")?.get(addr) ?? 0n;
        const initialBalance = initialBalances.get(addr) ?? 0n;
        expect(finalBalance - initialBalance).toBe(expectedAmount);
      }
    });

    it("should transfer to 50 recipients", () => {
      const addresses = generateTestAddresses(50);
      const recipients = addresses.map((addr, i) => recipient(addr, (i + 1) * 10000));

      const initialBalances = new Map<string, bigint>();
      addresses.forEach(addr => {
        initialBalances.set(addr, simnet.getAssetsMap().get("STX")?.get(addr) ?? 0n);
      });

      const { result } = simnet.callPublicFn(
        "multi-transfer",
        "transfer-many",
        [Cl.list(recipients)],
        deployer
      );

      expect(result).toBeOk(Cl.bool(true));

      // Verify total transferred to each unique address
      const expectedTransfers = new Map<string, bigint>();
      addresses.forEach((addr, i) => {
        const amount = BigInt((i + 1) * 10000);
        expectedTransfers.set(addr, (expectedTransfers.get(addr) ?? 0n) + amount);
      });

      for (const [addr, expectedAmount] of expectedTransfers) {
        const finalBalance = simnet.getAssetsMap().get("STX")?.get(addr) ?? 0n;
        const initialBalance = initialBalances.get(addr) ?? 0n;
        expect(finalBalance - initialBalance).toBe(expectedAmount);
      }
    });

    it("should fail with empty list", () => {
      const { result } = simnet.callPublicFn(
        "multi-transfer",
        "transfer-many",
        [Cl.list([])],
        deployer
      );

      expect(result).toBeErr(Cl.uint(100)); // ERR_EMPTY_LIST
    });

    it("should fail if sender has insufficient balance", () => {
      // Try to transfer more than the sender has
      const recipients = [recipient(wallet1, 100000000000000000n)];

      const { result } = simnet.callPublicFn(
        "multi-transfer",
        "transfer-many",
        [Cl.list(recipients)],
        wallet5
      );

      expect(result).toBeErr(Cl.uint(1)); // STX transfer error code for insufficient funds
    });

    it("should fail if any transfer in the batch fails (insufficient funds mid-batch)", () => {
      // First transfer will succeed, second will fail due to insufficient funds
      const recipients = [
        recipient(wallet1, 1000000),
        recipient(wallet2, 100000000000000000n), // This should fail
        recipient(wallet3, 1000000),
      ];

      const initialBalance1 = simnet.getAssetsMap().get("STX")?.get(wallet1) ?? 0n;

      const { result } = simnet.callPublicFn(
        "multi-transfer",
        "transfer-many",
        [Cl.list(recipients)],
        wallet5
      );

      // The entire transaction should fail
      expect(result).toBeErr(Cl.uint(1));

      // Verify the first transfer was reverted (atomic)
      const finalBalance1 = simnet.getAssetsMap().get("STX")?.get(wallet1) ?? 0n;
      expect(finalBalance1).toBe(initialBalance1);
    });

    it("should allow same recipient multiple times", () => {
      const recipients = [
        recipient(wallet1, 1000000),
        recipient(wallet1, 2000000),
        recipient(wallet1, 3000000),
      ];

      const initialBalance = simnet.getAssetsMap().get("STX")?.get(wallet1) ?? 0n;

      const { result } = simnet.callPublicFn(
        "multi-transfer",
        "transfer-many",
        [Cl.list(recipients)],
        deployer
      );

      expect(result).toBeOk(Cl.bool(true));

      const finalBalance = simnet.getAssetsMap().get("STX")?.get(wallet1) ?? 0n;
      expect(finalBalance - initialBalance).toBe(6000000n); // 1M + 2M + 3M
    });

    it("should deduct correct total from sender", () => {
      const recipients = [
        recipient(wallet1, 1000000),
        recipient(wallet2, 2000000),
        recipient(wallet3, 3000000),
      ];

      const initialSenderBalance = simnet.getAssetsMap().get("STX")?.get(deployer) ?? 0n;

      const { result } = simnet.callPublicFn(
        "multi-transfer",
        "transfer-many",
        [Cl.list(recipients)],
        deployer
      );

      expect(result).toBeOk(Cl.bool(true));

      const finalSenderBalance = simnet.getAssetsMap().get("STX")?.get(deployer) ?? 0n;
      expect(initialSenderBalance - finalSenderBalance).toBe(6000000n); // 1M + 2M + 3M
    });

    it("should handle minimum amount transfers", () => {
      const recipients = [
        recipient(wallet1, 1),
        recipient(wallet2, 1),
        recipient(wallet3, 1),
      ];

      const { result } = simnet.callPublicFn(
        "multi-transfer",
        "transfer-many",
        [Cl.list(recipients)],
        deployer
      );

      expect(result).toBeOk(Cl.bool(true));
    });
  });
});
