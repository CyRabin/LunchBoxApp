import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { Transaction } from "@/context/TransactionContext";
import { useColors } from "@/hooks/useColors";

type Props = {
  transaction: Transaction;
};

function timeAgo(timestamp: string) {
  const diff = Date.now() - new Date(timestamp).getTime();
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(mins / 60);
  const days = Math.floor(hours / 24);
  if (days > 0) return `${days}d ago`;
  if (hours > 0) return `${hours}h ago`;
  return `${mins}m ago`;
}

function formatDate(timestamp: string) {
  return new Date(timestamp).toLocaleDateString("en-US", {
    month: "short", day: "numeric", hour: "2-digit", minute: "2-digit"
  });
}

export function TransactionItem({ transaction: t }: Props) {
  const colors = useColors();
  const isTopUp = t.type === "topup";

  return (
    <View style={[styles.container, { borderBottomColor: colors.border }]}>
      <View style={[styles.iconWrap, {
        backgroundColor: isTopUp ? `${colors.success}18` : `${colors.primary}12`
      }]}>
        <Feather
          name={isTopUp ? "arrow-down-circle" : "shopping-bag"}
          size={20}
          color={isTopUp ? colors.success : colors.primary}
        />
      </View>
      <View style={styles.info}>
        <Text style={[styles.vendor, { color: colors.foreground }]}>{t.vendorName}</Text>
        {t.items.length > 0 && (
          <Text style={[styles.items, { color: colors.mutedForeground }]} numberOfLines={1}>
            {t.items.map(i => i.name).join(", ")}
          </Text>
        )}
        <Text style={[styles.time, { color: colors.mutedForeground }]}>{formatDate(t.timestamp)}</Text>
      </View>
      <View style={styles.amountWrap}>
        <Text style={[styles.amount, { color: isTopUp ? colors.success : colors.foreground }]}>
          {isTopUp ? "+" : "-"}${t.amount.toFixed(2)}
        </Text>
        <Text style={[styles.category, { color: colors.mutedForeground }]}>{t.category}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 14,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  info: {
    flex: 1,
    gap: 2,
  },
  vendor: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  items: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  time: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  amountWrap: {
    alignItems: "flex-end",
  },
  amount: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
  category: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
});
