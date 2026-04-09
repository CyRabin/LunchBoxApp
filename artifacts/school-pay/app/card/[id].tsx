import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SpendingChart } from "@/components/SpendingChart";
import { StudentCard } from "@/components/StudentCard";
import { TopUpModal } from "@/components/TopUpModal";
import { TransactionItem } from "@/components/TransactionItem";
import { useAuth } from "@/context/AuthContext";
import { useTransactions } from "@/context/TransactionContext";
import { useVendors } from "@/context/VendorContext";
import { useColors } from "@/hooks/useColors";

export default function CardDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { linkedCards, updateCard } = useAuth();
  const { getCardTransactions, getDailySpending, getMonthlySpending, addTopUp } = useTransactions();
  const { vendors, isVendorBlocked, blockVendor, unblockVendor } = useVendors();
  const [showTopUp, setShowTopUp] = useState(false);
  const [activeTab, setActiveTab] = useState<"history" | "vendors" | "controls">("history");

  const card = linkedCards.find(c => c.id === id);
  if (!card) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.foreground, padding: 24 }}>Card not found</Text>
      </View>
    );
  }

  const cardTransactions = getCardTransactions(card.id);
  const dailySpend = getDailySpending(card.id);
  const monthlySpend = getMonthlySpending(card.id);

  function toggleBlock() {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (!card.isBlocked) {
      Alert.alert(
        "Block Card",
        `Are you sure you want to block ${card.studentName}'s card? They won't be able to make purchases.`,
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Block", style: "destructive",
            onPress: () => updateCard(card.id, { isBlocked: true })
          }
        ]
      );
    } else {
      updateCard(card.id, { isBlocked: false });
      if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  }

  const topInset = insets.top + (Platform.OS === "web" ? 67 : 0);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topInset + 12, backgroundColor: colors.primary }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{card.studentName}</Text>
        <TouchableOpacity
          onPress={() => setShowTopUp(true)}
          style={[styles.topUpHeaderBtn, { backgroundColor: "rgba(255,255,255,0.2)" }]}
        >
          <Feather name="plus" size={18} color="#fff" />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 80 + insets.bottom + (Platform.OS === "web" ? 34 : 0) }}>
        <View style={{ paddingVertical: 20 }}>
          <StudentCard card={card} />
        </View>

        <View style={styles.statsRow}>
          <View style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Today</Text>
            <Text style={[styles.statValue, { color: colors.foreground }]}>${dailySpend.toFixed(2)}</Text>
          </View>
          <View style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>This Month</Text>
            <Text style={[styles.statValue, { color: colors.foreground }]}>${monthlySpend.toFixed(2)}</Text>
          </View>
          <View style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Transactions</Text>
            <Text style={[styles.statValue, { color: colors.foreground }]}>{cardTransactions.filter(t => t.type === "purchase").length}</Text>
          </View>
        </View>

        <View style={[styles.chartCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.chartTitle, { color: colors.foreground }]}>Spending This Week</Text>
          <SpendingChart transactions={cardTransactions} cardId={card.id} />
        </View>

        <View style={[styles.tabRow, { borderBottomColor: colors.border }]}>
          {(["history", "vendors", "controls"] as const).map(t => (
            <TouchableOpacity
              key={t}
              onPress={() => setActiveTab(t)}
              style={[styles.tabBtn, activeTab === t && { borderBottomColor: colors.primary, borderBottomWidth: 2 }]}
            >
              <Text style={[styles.tabText, { color: activeTab === t ? colors.primary : colors.mutedForeground, fontFamily: activeTab === t ? "Inter_600SemiBold" : "Inter_400Regular" }]}>
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {activeTab === "history" && (
          <View style={[styles.historyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {cardTransactions.length === 0 ? (
              <View style={styles.empty}>
                <Feather name="activity" size={28} color={colors.mutedForeground} />
                <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No transactions yet</Text>
              </View>
            ) : (
              cardTransactions.map(t => <TransactionItem key={t.id} transaction={t} />)
            )}
          </View>
        )}

        {activeTab === "vendors" && (
          <View style={styles.vendorList}>
            <View style={[styles.infoBox, { backgroundColor: colors.muted }]}>
              <Feather name="info" size={14} color={colors.mutedForeground} />
              <Text style={[styles.infoText, { color: colors.mutedForeground }]}>
                Blocked vendors won't accept this student's card at checkout.
              </Text>
            </View>
            {vendors.map(vendor => {
              const blocked = isVendorBlocked(card.id, vendor.id);
              return (
                <View key={vendor.id} style={[styles.vendorRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <View style={[styles.vendorIcon, { backgroundColor: blocked ? `${colors.destructive}15` : `${colors.primary}12` }]}>
                    <Feather name="coffee" size={18} color={blocked ? colors.destructive : colors.primary} />
                  </View>
                  <View style={styles.vendorInfo}>
                    <Text style={[styles.vendorName, { color: colors.foreground }]}>{vendor.name}</Text>
                    <Text style={[styles.vendorCat, { color: colors.mutedForeground }]}>{vendor.category} · {vendor.location}</Text>
                  </View>
                  <Switch
                    value={!blocked}
                    onValueChange={(val) => {
                      if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      if (val) unblockVendor(card.id, vendor.id);
                      else blockVendor(card.id, vendor.id);
                    }}
                    trackColor={{ false: colors.border, true: `${colors.primary}60` }}
                    thumbColor={blocked ? "#fff" : colors.primary}
                  />
                </View>
              );
            })}
          </View>
        )}

        {activeTab === "controls" && (
          <View style={styles.controls}>
            <View style={[styles.controlCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.controlRow}>
                <View style={[styles.controlIcon, { backgroundColor: card.isBlocked ? `${colors.destructive}15` : `${colors.success}15` }]}>
                  <Feather name={card.isBlocked ? "lock" : "unlock"} size={20} color={card.isBlocked ? colors.destructive : colors.success} />
                </View>
                <View style={styles.controlInfo}>
                  <Text style={[styles.controlTitle, { color: colors.foreground }]}>Card Access</Text>
                  <Text style={[styles.controlDesc, { color: colors.mutedForeground }]}>
                    {card.isBlocked ? "Card is blocked — no purchases allowed" : "Card is active and can make purchases"}
                  </Text>
                </View>
                <Switch
                  value={!card.isBlocked}
                  onValueChange={() => toggleBlock()}
                  trackColor={{ false: colors.border, true: `${colors.success}60` }}
                  thumbColor={card.isBlocked ? "#fff" : colors.success}
                />
              </View>
            </View>

            <TouchableOpacity
              style={[styles.topUpLargeBtn, { backgroundColor: colors.primary }]}
              onPress={() => setShowTopUp(true)}
            >
              <Feather name="arrow-up-circle" size={20} color="#fff" />
              <Text style={styles.topUpLargeBtnText}>Top Up Balance</Text>
            </TouchableOpacity>

            <View style={[styles.infoCard, { backgroundColor: colors.muted }]}>
              <Text style={[styles.infoCardTitle, { color: colors.foreground }]}>Card Information</Text>
              <View style={styles.infoRow}>
                <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>Student ID</Text>
                <Text style={[styles.infoValue, { color: colors.foreground }]}>{card.studentId}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>School</Text>
                <Text style={[styles.infoValue, { color: colors.foreground }]}>{card.school}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>Grade</Text>
                <Text style={[styles.infoValue, { color: colors.foreground }]}>{card.grade}</Text>
              </View>
            </View>
          </View>
        )}
      </ScrollView>

      <TopUpModal
        visible={showTopUp}
        card={card}
        onClose={() => setShowTopUp(false)}
        onSuccess={(amount) => {
          updateCard(card.id, { balance: card.balance + amount });
          addTopUp(card.id, amount);
          setShowTopUp(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: { flex: 1, color: "#fff", fontSize: 20, fontFamily: "Inter_700Bold" },
  topUpHeaderBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  statBox: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
  },
  statLabel: { fontSize: 11, fontFamily: "Inter_400Regular", textAlign: "center" },
  statValue: { fontSize: 18, fontFamily: "Inter_700Bold", marginTop: 4 },
  chartCard: {
    marginHorizontal: 20,
    marginBottom: 16,
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
  },
  chartTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 8 },
  tabRow: {
    flexDirection: "row",
    borderBottomWidth: StyleSheet.hairlineWidth,
    marginHorizontal: 20,
    marginBottom: 16,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  tabText: { fontSize: 14 },
  historyCard: {
    marginHorizontal: 20,
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
  },
  empty: { alignItems: "center", padding: 32, gap: 10 },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular" },
  vendorList: { paddingHorizontal: 20, gap: 10 },
  infoBox: {
    flexDirection: "row",
    gap: 8,
    padding: 12,
    borderRadius: 10,
    alignItems: "flex-start",
  },
  infoText: { flex: 1, fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 16 },
  vendorRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
  },
  vendorIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },
  vendorInfo: { flex: 1 },
  vendorName: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  vendorCat: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  controls: { paddingHorizontal: 20, gap: 14 },
  controlCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
  },
  controlRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  controlIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  controlInfo: { flex: 1 },
  controlTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  controlDesc: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2, lineHeight: 16 },
  topUpLargeBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 16,
    borderRadius: 14,
  },
  topUpLargeBtnText: { color: "#fff", fontSize: 17, fontFamily: "Inter_600SemiBold" },
  infoCard: {
    borderRadius: 14,
    padding: 16,
    gap: 10,
  },
  infoCardTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 4 },
  infoRow: { flexDirection: "row", justifyContent: "space-between" },
  infoLabel: { fontSize: 13, fontFamily: "Inter_400Regular" },
  infoValue: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
});
