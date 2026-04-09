import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { TransactionItem } from "@/components/TransactionItem";
import { useAuth } from "@/context/AuthContext";
import { useTransactions } from "@/context/TransactionContext";
import { useColors } from "@/hooks/useColors";

const FILTERS = ["All", "Purchases", "Top-ups"];

export default function TransactionsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { linkedCards } = useAuth();
  const { transactions, getDailySpending, getMonthlySpending } = useTransactions();
  const [selectedCard, setSelectedCard] = useState<string | "all">("all");
  const [filter, setFilter] = useState("All");

  const filtered = transactions
    .filter(t => selectedCard === "all" || t.cardId === selectedCard)
    .filter(t => {
      if (filter === "Purchases") return t.type === "purchase";
      if (filter === "Top-ups") return t.type === "topup";
      return true;
    })
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  const topInset = insets.top + (Platform.OS === "web" ? 67 : 0);
  const monthlyTotal = selectedCard === "all"
    ? linkedCards.reduce((sum, c) => sum + getMonthlySpending(c.id), 0)
    : getMonthlySpending(selectedCard);
  const dailyTotal = selectedCard === "all"
    ? linkedCards.reduce((sum, c) => sum + getDailySpending(c.id), 0)
    : getDailySpending(selectedCard);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topInset + 16, backgroundColor: colors.primary }]}>
        <Text style={styles.headerTitle}>Transactions</Text>
        <View style={styles.statsRow}>
          <View style={[styles.stat, { backgroundColor: "rgba(255,255,255,0.15)" }]}>
            <Text style={styles.statLabel}>Today</Text>
            <Text style={styles.statValue}>${dailyTotal.toFixed(2)}</Text>
          </View>
          <View style={[styles.stat, { backgroundColor: "rgba(255,255,255,0.15)" }]}>
            <Text style={styles.statLabel}>This Month</Text>
            <Text style={styles.statValue}>${monthlyTotal.toFixed(2)}</Text>
          </View>
        </View>
      </View>

      <View style={[styles.cardFilter, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <TouchableOpacity
          onPress={() => setSelectedCard("all")}
          style={[styles.cardChip, selectedCard === "all" && { backgroundColor: colors.primary }]}
        >
          <Text style={[styles.cardChipText, { color: selectedCard === "all" ? "#fff" : colors.mutedForeground }]}>All Cards</Text>
        </TouchableOpacity>
        {linkedCards.map(card => (
          <TouchableOpacity
            key={card.id}
            onPress={() => setSelectedCard(card.id)}
            style={[styles.cardChip, selectedCard === card.id && { backgroundColor: colors.primary }]}
          >
            <Text style={[styles.cardChipText, { color: selectedCard === card.id ? "#fff" : colors.mutedForeground }]} numberOfLines={1}>
              {card.studentName.split(" ")[0]}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={[styles.filterRow, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        {FILTERS.map(f => (
          <TouchableOpacity
            key={f}
            onPress={() => setFilter(f)}
            style={[styles.filterBtn, filter === f && { borderBottomColor: colors.primary, borderBottomWidth: 2 }]}
          >
            <Text style={[styles.filterText, { color: filter === f ? colors.primary : colors.mutedForeground, fontFamily: filter === f ? "Inter_600SemiBold" : "Inter_400Regular" }]}>
              {f}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={t => t.id}
        renderItem={({ item }) => <TransactionItem transaction={item} />}
        ListEmptyComponent={() => (
          <View style={styles.empty}>
            <Feather name="activity" size={32} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No transactions found</Text>
          </View>
        )}
        contentContainerStyle={{ paddingBottom: 100 + insets.bottom + (Platform.OS === "web" ? 34 : 0) }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 24,
    paddingBottom: 20,
  },
  headerTitle: {
    color: "#fff",
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
  },
  stat: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
  },
  statLabel: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  statValue: {
    color: "#fff",
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    marginTop: 4,
  },
  cardFilter: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  cardChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: "#f1f5f9",
  },
  cardChipText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  filterRow: {
    flexDirection: "row",
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  filterBtn: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  filterText: {
    fontSize: 14,
  },
  empty: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 80,
    gap: 12,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
});
