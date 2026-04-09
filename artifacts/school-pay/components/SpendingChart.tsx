import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { Transaction } from "@/context/TransactionContext";
import { useColors } from "@/hooks/useColors";

type Props = {
  transactions: Transaction[];
  cardId: string;
};

function getLast7Days() {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d);
  }
  return days;
}

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function SpendingChart({ transactions, cardId }: Props) {
  const colors = useColors();
  const days = getLast7Days();

  const spendingByDay = days.map(day => {
    const dayStart = new Date(day);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(day);
    dayEnd.setHours(23, 59, 59, 999);

    return transactions
      .filter(t =>
        t.cardId === cardId &&
        t.type === "purchase" &&
        new Date(t.timestamp) >= dayStart &&
        new Date(t.timestamp) <= dayEnd
      )
      .reduce((sum, t) => sum + t.amount, 0);
  });

  const maxSpend = Math.max(...spendingByDay, 1);
  const today = new Date().getDay();

  return (
    <View style={styles.container}>
      <View style={styles.bars}>
        {spendingByDay.map((spend, i) => {
          const isToday = days[i].getDay() === today && i === 6;
          const height = Math.max((spend / maxSpend) * 80, spend > 0 ? 8 : 4);
          return (
            <View key={i} style={styles.barCol}>
              {spend > 0 && (
                <Text style={[styles.barValue, { color: colors.mutedForeground }]}>
                  ${spend.toFixed(0)}
                </Text>
              )}
              <View
                style={[
                  styles.bar,
                  {
                    height,
                    backgroundColor: isToday ? colors.primary : spend > 0 ? `${colors.primary}60` : `${colors.border}`,
                    borderRadius: 4,
                  }
                ]}
              />
              <Text style={[styles.dayLabel, {
                color: isToday ? colors.primary : colors.mutedForeground,
                fontFamily: isToday ? "Inter_600SemiBold" : "Inter_400Regular",
              }]}>
                {DAY_LABELS[days[i].getDay()]}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 4,
    paddingVertical: 8,
  },
  bars: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    height: 110,
    paddingBottom: 20,
  },
  barCol: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 4,
  },
  bar: {
    width: "70%",
    minHeight: 4,
  },
  dayLabel: {
    fontSize: 10,
    position: "absolute",
    bottom: 0,
  },
  barValue: {
    fontSize: 9,
    fontFamily: "Inter_500Medium",
    marginBottom: 2,
  },
});
