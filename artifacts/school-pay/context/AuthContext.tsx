import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";

export type User = {
  id: string;
  name: string;
  email: string;
  phone: string;
};

export type LinkedCard = {
  id: string;
  studentId: string;
  studentName: string;
  grade: string;
  school: string;
  balance: number;
  isBlocked: boolean;
  photo?: string;
};

type AuthContextType = {
  user: User | null;
  linkedCards: LinkedCard[];
  isLoading: boolean;
  login: (emailOrPhone: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  addLinkedCard: (card: LinkedCard) => void;
  updateCard: (cardId: string, updates: Partial<LinkedCard>) => void;
  refreshCards: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | null>(null);

const MOCK_USERS = [
  {
    id: "parent-001",
    name: "Sarah Johnson",
    email: "sarah@example.com",
    phone: "+1234567890",
    password: "password123",
  },
];

const MOCK_CARDS: LinkedCard[] = [
  {
    id: "card-001",
    studentId: "STU-2024-001",
    studentName: "Emma Johnson",
    grade: "Grade 5",
    school: "Sunrise Elementary",
    balance: 45.50,
    isBlocked: false,
  },
  {
    id: "card-002",
    studentId: "STU-2024-002",
    studentName: "Lucas Johnson",
    grade: "Grade 3",
    school: "Sunrise Elementary",
    balance: 12.00,
    isBlocked: false,
  },
];

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [linkedCards, setLinkedCards] = useState<LinkedCard[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadStoredAuth();
  }, []);

  async function loadStoredAuth() {
    try {
      const storedUser = await AsyncStorage.getItem("@schoolpay:user");
      const storedCards = await AsyncStorage.getItem("@schoolpay:cards");
      if (storedUser) {
        setUser(JSON.parse(storedUser));
        if (storedCards) {
          setLinkedCards(JSON.parse(storedCards));
        } else {
          setLinkedCards(MOCK_CARDS);
          await AsyncStorage.setItem("@schoolpay:cards", JSON.stringify(MOCK_CARDS));
        }
      }
    } finally {
      setIsLoading(false);
    }
  }

  async function login(emailOrPhone: string, _password: string) {
    const found = MOCK_USERS.find(
      u => u.email === emailOrPhone || u.phone === emailOrPhone
    );
    if (!found) throw new Error("Invalid credentials");

    const { password: _pw, ...userData } = found;
    setUser(userData);
    await AsyncStorage.setItem("@schoolpay:user", JSON.stringify(userData));

    const stored = await AsyncStorage.getItem("@schoolpay:cards");
    if (stored) {
      setLinkedCards(JSON.parse(stored));
    } else {
      setLinkedCards(MOCK_CARDS);
      await AsyncStorage.setItem("@schoolpay:cards", JSON.stringify(MOCK_CARDS));
    }
  }

  async function logout() {
    setUser(null);
    setLinkedCards([]);
    await AsyncStorage.multiRemove(["@schoolpay:user"]);
  }

  function addLinkedCard(card: LinkedCard) {
    const updated = [...linkedCards, card];
    setLinkedCards(updated);
    AsyncStorage.setItem("@schoolpay:cards", JSON.stringify(updated));
  }

  function updateCard(cardId: string, updates: Partial<LinkedCard>) {
    const updated = linkedCards.map(c => c.id === cardId ? { ...c, ...updates } : c);
    setLinkedCards(updated);
    AsyncStorage.setItem("@schoolpay:cards", JSON.stringify(updated));
  }

  async function refreshCards() {
    const stored = await AsyncStorage.getItem("@schoolpay:cards");
    if (stored) setLinkedCards(JSON.parse(stored));
  }

  return (
    <AuthContext.Provider value={{ user, linkedCards, isLoading, login, logout, addLinkedCard, updateCard, refreshCards }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
