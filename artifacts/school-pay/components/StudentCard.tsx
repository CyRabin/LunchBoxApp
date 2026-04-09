import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { LinkedCard } from "@/context/AuthContext";
import { useColors } from "@/hooks/useColors";

type Props = {
  card: LinkedCard;
  onPress?: () => void;
  compact?: boolean;
};

export function StudentCard({ card, onPress, compact = false }: Props) {
  const colors = useColors();

  if (compact) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.8} style={[styles.compactCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={[styles.compactAvatar, { backgroundColor: colors.secondary }]}>
          <Feather name="user" size={20} color={colors.primary} />
        </View>
        <View style={styles.compactInfo}>
          <Text style={[styles.compactName, { color: colors.foreground }]}>{card.studentName}</Text>
          <Text style={[styles.compactGrade, { color: colors.mutedForeground }]}>{card.grade} · {card.school}</Text>
        </View>
        <View style={styles.compactBalance}>
          <Text style={[styles.compactBalanceLabel, { color: colors.mutedForeground }]}>Balance</Text>
          <Text style={[styles.compactBalanceValue, { color: card.isBlocked ? colors.destructive : colors.primary }]}>
            ${card.balance.toFixed(2)}
          </Text>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.88} style={styles.wrapper}>
      <LinearGradient
        colors={card.isBlocked ? ["#94a3b8", "#64748b"] : ["#0369a1", "#0ea5e9"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.card}
      >
        <View style={styles.cardHeader}>
          <View>
            <Text style={styles.schoolName}>{card.school}</Text>
            <Text style={styles.cardType}>Student Card</Text>
          </View>
          <View style={[styles.nfcBadge, { opacity: card.isBlocked ? 0.5 : 1 }]}>
            <Feather name="wifi" size={22} color="rgba(255,255,255,0.9)" />
          </View>
        </View>

        <View style={styles.studentInfo}>
          <View style={styles.avatarCircle}>
            <Feather name="user" size={28} color="rgba(255,255,255,0.9)" />
          </View>
          <View>
            <Text style={styles.studentName}>{card.studentName}</Text>
            <Text style={styles.studentGrade}>{card.grade}</Text>
          </View>
        </View>

        <View style={styles.cardFooter}>
          <View>
            <Text style={styles.balanceLabel}>Available Balance</Text>
            <Text style={styles.balanceValue}>${card.balance.toFixed(2)}</Text>
          </View>
          <View style={styles.idBadge}>
            {card.isBlocked && (
              <View style={styles.blockedBadge}>
                <Feather name="lock" size={12} color="#fff" />
                <Text style={styles.blockedText}>BLOCKED</Text>
              </View>
            )}
            <Text style={styles.studentId}>{card.studentId}</Text>
          </View>
        </View>

        <View style={styles.chipRow}>
          <View style={styles.chip} />
          <View style={[styles.chip, styles.chipSmall]} />
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginHorizontal: 20,
    borderRadius: 20,
    shadowColor: "#0369a1",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  card: {
    borderRadius: 20,
    padding: 24,
    minHeight: 200,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 24,
  },
  schoolName: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    letterSpacing: 0.5,
  },
  cardType: {
    color: "#ffffff",
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    marginTop: 2,
  },
  nfcBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  studentInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 24,
  },
  avatarCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  studentName: {
    color: "#ffffff",
    fontSize: 20,
    fontFamily: "Inter_700Bold",
  },
  studentGrade: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  balanceLabel: {
    color: "rgba(255,255,255,0.6)",
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  balanceValue: {
    color: "#ffffff",
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    marginTop: 2,
  },
  idBadge: {
    alignItems: "flex-end",
  },
  studentId: {
    color: "rgba(255,255,255,0.5)",
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    letterSpacing: 1,
  },
  blockedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(239,68,68,0.8)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginBottom: 4,
  },
  blockedText: {
    color: "#fff",
    fontSize: 10,
    fontFamily: "Inter_700Bold",
    letterSpacing: 1,
  },
  chipRow: {
    position: "absolute",
    bottom: 24,
    right: 24,
    flexDirection: "row",
    gap: 4,
    opacity: 0.2,
  },
  chip: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#fff",
  },
  chipSmall: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginTop: 4,
  },
  compactCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
  },
  compactAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  compactInfo: {
    flex: 1,
  },
  compactName: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  compactGrade: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  compactBalance: {
    alignItems: "flex-end",
  },
  compactBalanceLabel: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  compactBalanceValue: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    marginTop: 2,
  },
});
