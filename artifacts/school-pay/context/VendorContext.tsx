import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";

export type Vendor = {
  id: string;
  name: string;
  category: string;
  location: string;
  isActive: boolean;
};

export type BlockedVendor = {
  cardId: string;
  vendorId: string;
};

type VendorContextType = {
  vendors: Vendor[];
  blockedVendors: BlockedVendor[];
  blockVendor: (cardId: string, vendorId: string) => void;
  unblockVendor: (cardId: string, vendorId: string) => void;
  isVendorBlocked: (cardId: string, vendorId: string) => boolean;
};

const VendorContext = createContext<VendorContextType | null>(null);

const MOCK_VENDORS: Vendor[] = [
  { id: "vendor-001", name: "Main Cafeteria", category: "Meals", location: "Block A", isActive: true },
  { id: "vendor-002", name: "Snack Bar", category: "Snacks", location: "Block B", isActive: true },
  { id: "vendor-003", name: "Drinks Kiosk", category: "Beverages", location: "Field", isActive: true },
  { id: "vendor-004", name: "Dessert Corner", category: "Desserts", location: "Block C", isActive: true },
  { id: "vendor-005", name: "Bakery", category: "Bakery", location: "Entrance", isActive: true },
];

export function VendorProvider({ children }: { children: React.ReactNode }) {
  const [vendors] = useState<Vendor[]>(MOCK_VENDORS);
  const [blockedVendors, setBlockedVendors] = useState<BlockedVendor[]>([]);

  useEffect(() => {
    AsyncStorage.getItem("@schoolpay:blocked_vendors").then(stored => {
      if (stored) setBlockedVendors(JSON.parse(stored));
    });
  }, []);

  function blockVendor(cardId: string, vendorId: string) {
    const updated = [...blockedVendors, { cardId, vendorId }];
    setBlockedVendors(updated);
    AsyncStorage.setItem("@schoolpay:blocked_vendors", JSON.stringify(updated));
  }

  function unblockVendor(cardId: string, vendorId: string) {
    const updated = blockedVendors.filter(b => !(b.cardId === cardId && b.vendorId === vendorId));
    setBlockedVendors(updated);
    AsyncStorage.setItem("@schoolpay:blocked_vendors", JSON.stringify(updated));
  }

  function isVendorBlocked(cardId: string, vendorId: string) {
    return blockedVendors.some(b => b.cardId === cardId && b.vendorId === vendorId);
  }

  return (
    <VendorContext.Provider value={{ vendors, blockedVendors, blockVendor, unblockVendor, isVendorBlocked }}>
      {children}
    </VendorContext.Provider>
  );
}

export function useVendors() {
  const ctx = useContext(VendorContext);
  if (!ctx) throw new Error("useVendors must be used within VendorProvider");
  return ctx;
}
