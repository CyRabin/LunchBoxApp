import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";

export type Transaction = {
  id: string;
  cardId: string;
  studentId: string;
  type: "purchase" | "topup";
  amount: number;
  vendorId: string;
  vendorName: string;
  items: { name: string; price: number; qty: number }[];
  timestamp: string;
  category: string;
};

export type Notification = {
  id: string;
  cardId: string;
  message: string;
  timestamp: string;
  read: boolean;
  type: "purchase" | "low_balance" | "blocked" | "topup";
};

type TransactionContextType = {
  transactions: Transaction[];
  notifications: Notification[];
  unreadCount: number;
  addTopUp: (cardId: string, amount: number) => void;
  markAllRead: () => void;
  getCardTransactions: (cardId: string) => Transaction[];
  getDailySpending: (cardId: string) => number;
  getMonthlySpending: (cardId: string) => number;
};

const TransactionContext = createContext<TransactionContextType | null>(null);

const MOCK_TRANSACTIONS: Transaction[] = [
  {
    id: "txn-001",
    cardId: "card-001",
    studentId: "STU-2024-001",
    type: "purchase",
    amount: 8.50,
    vendorId: "vendor-001",
    vendorName: "Main Cafeteria",
    items: [
      { name: "Chicken Rice Set", price: 5.50, qty: 1 },
      { name: "Orange Juice", price: 2.00, qty: 1 },
      { name: "Fruit Cup", price: 1.00, qty: 1 },
    ],
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    category: "Lunch",
  },
  {
    id: "txn-002",
    cardId: "card-001",
    studentId: "STU-2024-001",
    type: "purchase",
    amount: 3.50,
    vendorId: "vendor-002",
    vendorName: "Snack Bar",
    items: [
      { name: "Sandwich", price: 2.50, qty: 1 },
      { name: "Water", price: 1.00, qty: 1 },
    ],
    timestamp: new Date(Date.now() - 26 * 60 * 60 * 1000).toISOString(),
    category: "Snack",
  },
  {
    id: "txn-003",
    cardId: "card-001",
    studentId: "STU-2024-001",
    type: "topup",
    amount: 50.00,
    vendorId: "",
    vendorName: "Top-Up",
    items: [],
    timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    category: "Top-Up",
  },
  {
    id: "txn-004",
    cardId: "card-001",
    studentId: "STU-2024-001",
    type: "purchase",
    amount: 9.00,
    vendorId: "vendor-001",
    vendorName: "Main Cafeteria",
    items: [
      { name: "Nasi Lemak Set", price: 6.00, qty: 1 },
      { name: "Teh Tarik", price: 1.80, qty: 1 },
      { name: "Kuih", price: 1.20, qty: 1 },
    ],
    timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    category: "Lunch",
  },
  {
    id: "txn-005",
    cardId: "card-002",
    studentId: "STU-2024-002",
    type: "purchase",
    amount: 5.00,
    vendorId: "vendor-001",
    vendorName: "Main Cafeteria",
    items: [
      { name: "Fish & Chips", price: 4.00, qty: 1 },
      { name: "Mineral Water", price: 1.00, qty: 1 },
    ],
    timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    category: "Lunch",
  },
];

const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: "notif-001",
    cardId: "card-001",
    message: "Emma just bought lunch at Main Cafeteria — $8.50 deducted",
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    read: false,
    type: "purchase",
  },
  {
    id: "notif-002",
    cardId: "card-002",
    message: "Lucas just bought lunch at Main Cafeteria — $5.00 deducted",
    timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    read: false,
    type: "purchase",
  },
  {
    id: "notif-003",
    cardId: "card-001",
    message: "Card topped up with $50.00",
    timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    read: true,
    type: "topup",
  },
];

export function TransactionProvider({ children }: { children: React.ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const stored = await AsyncStorage.getItem("@schoolpay:transactions");
    const storedNotifs = await AsyncStorage.getItem("@schoolpay:notifications");
    if (stored) {
      setTransactions(JSON.parse(stored));
    } else {
      setTransactions(MOCK_TRANSACTIONS);
      await AsyncStorage.setItem("@schoolpay:transactions", JSON.stringify(MOCK_TRANSACTIONS));
    }
    if (storedNotifs) {
      setNotifications(JSON.parse(storedNotifs));
    } else {
      setNotifications(MOCK_NOTIFICATIONS);
      await AsyncStorage.setItem("@schoolpay:notifications", JSON.stringify(MOCK_NOTIFICATIONS));
    }
  }

  function addTopUp(cardId: string, amount: number) {
    const txn: Transaction = {
      id: `txn-${Date.now()}`,
      cardId,
      studentId: "",
      type: "topup",
      amount,
      vendorId: "",
      vendorName: "Top-Up",
      items: [],
      timestamp: new Date().toISOString(),
      category: "Top-Up",
    };
    const notif: Notification = {
      id: `notif-${Date.now()}`,
      cardId,
      message: `Card topped up with $${amount.toFixed(2)}`,
      timestamp: new Date().toISOString(),
      read: false,
      type: "topup",
    };
    const newTxns = [txn, ...transactions];
    const newNotifs = [notif, ...notifications];
    setTransactions(newTxns);
    setNotifications(newNotifs);
    AsyncStorage.setItem("@schoolpay:transactions", JSON.stringify(newTxns));
    AsyncStorage.setItem("@schoolpay:notifications", JSON.stringify(newNotifs));
  }

  function markAllRead() {
    const updated = notifications.map(n => ({ ...n, read: true }));
    setNotifications(updated);
    AsyncStorage.setItem("@schoolpay:notifications", JSON.stringify(updated));
  }

  function getCardTransactions(cardId: string) {
    return transactions.filter(t => t.cardId === cardId).sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }

  function getDailySpending(cardId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return transactions
      .filter(t => t.cardId === cardId && t.type === "purchase" && new Date(t.timestamp) >= today)
      .reduce((sum, t) => sum + t.amount, 0);
  }

  function getMonthlySpending(cardId: string) {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    return transactions
      .filter(t => t.cardId === cardId && t.type === "purchase" && new Date(t.timestamp) >= startOfMonth)
      .reduce((sum, t) => sum + t.amount, 0);
  }

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <TransactionContext.Provider value={{
      transactions, notifications, unreadCount,
      addTopUp, markAllRead, getCardTransactions,
      getDailySpending, getMonthlySpending,
    }}>
      {children}
    </TransactionContext.Provider>
  );
}

export function useTransactions() {
  const ctx = useContext(TransactionContext);
  if (!ctx) throw new Error("useTransactions must be used within TransactionProvider");
  return ctx;
}
