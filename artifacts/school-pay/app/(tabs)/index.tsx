import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { NFCScanModal } from "@/components/NFCScanModal";
import { StudentCard } from "@/components/StudentCard";
import { TopUpModal } from "@/components/TopUpModal";
import { LinkedCard, useAuth } from "@/context/AuthContext";
import { useTransactions } from "@/context/TransactionContext";
import { useColors } from "@/hooks/useColors";

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, linkedCards, addLinkedCard, updateCard, refreshCards } = useAuth();
  const { transactions, notifications, unreadCount, getDailySpending, getCardTransactions } = useTransactions();
  const [showNFCScan, setShowNFCScan] = useState(false);
  const [showTopUp, setShowTopUp] = useState(false);
  const [selectedCard, setSelectedCard] = useState<LinkedCard | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  async function handleRefresh() {
    setRefreshing(true);
    await refreshCards();
    setRefreshing(false);
  }

  function handleNFCSuccess(studentId: string) {
    setShowNFCScan(false);
    const newCard: LinkedCard = {
      id: `card-${Date.now()}`,
      studentId,
      studentName: "New Student",
      grade: "Grade 1",
      school: "Sunrise Elementary",
      balance: 0,
      isBlocked: false,
    };
    addLinkedCard(newCard);
  }

  const totalBalance = linkedCards.reduce((sum, c) => sum + c.balance, 0);
  const todayTotal = linkedCards.reduce((sum, c) => sum + getDailySpending(c.id), 0);
  const recentTxns = transactions
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 3);

  const topInset = insets.top + (Platform.OS === "web" ? 67 : 0);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topInset + 16, backgroundColor: colors.primary }]}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.greeting}>Good morning,</Text>
            <Text style={styles.userName}>{user?.name ?? "Parent"}</Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity
              style={styles.iconBtn}
              onPress={() => router.push("/(tabs)/notifications")}
            >
              <Feather name="bell" size={22} color="#fff" />
              {unreadCount > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{unreadCount}</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.totalRow}>
          <View>
            <Text style={styles.totalLabel}>Total Balance</Text>
            <Text style={styles.totalValue}>${totalBalance.toFixed(2)}</Text>
          </View>
          <View>
            <Text style={styles.totalLabel}>Today's Spending</Text>
            <Text style={styles.todayValue}>${todayTotal.toFixed(2)}</Text>
          </View>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.primary} />
        }
      >
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Student Cards</Text>
          <TouchableOpacity
            onPress={() => setShowNFCScan(true)}
            style={[styles.addCardBtn, { backgroundColor: colors.secondary }]}
          >
            <Feather name="plus" size={14} color={colors.primary} />
            <Text style={[styles.addCardText, { color: colors.primary }]}>Link Card</Text>
          </TouchableOpacity>
        </View>

        {linkedCards.length === 0 ? (
          <View style={[styles.emptyCards, { backgroundColor: colors.muted }]}>
            <Feather name="credit-card" size={32} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No Cards Linked</Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>Scan your child's NFC student ID card to get started</Text>
            <TouchableOpacity
              style={[styles.scanBtn, { backgroundColor: colors.primary }]}
              onPress={() => setShowNFCScan(true)}
            >
              <Feather name="wifi" size={18} color="#fff" />
              <Text style={styles.scanBtnText}>Scan NFC Card</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cardsScroll}>
            {linkedCards.map(card => (
              <View key={card.id} style={{ width: 320, marginRight: 0 }}>
                <StudentCard
                  card={card}
                  onPress={() => router.push({ pathname: "/card/[id]", params: { id: card.id } })}
                />
              </View>
            ))}
          </ScrollView>
        )}

        {linkedCards.length > 0 && (
          <View style={styles.quickActions}>
            {linkedCards.slice(0, 1).map(card => (
              <View key={card.id} style={styles.actionsRow}>
                <TouchableOpacity
                  style={[styles.actionBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
                  onPress={() => { setSelectedCard(card); setShowTopUp(true); }}
                >
                  <View style={[styles.actionIcon, { backgroundColor: `${colors.primary}15` }]}>
                    <Feather name="arrow-up-circle" size={22} color={colors.primary} />
                  </View>
                  <Text style={[styles.actionLabel, { color: colors.foreground }]}>Top Up</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
                  onPress={() => router.push({ pathname: "/card/[id]", params: { id: card.id } })}
                >
                  <View style={[styles.actionIcon, { backgroundColor: `${colors.accent}15` }]}>
                    <Feather name="list" size={22} color={colors.accent} />
                  </View>
                  <Text style={[styles.actionLabel, { color: colors.foreground }]}>History</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
                  onPress={() => router.push({ pathname: "/card/[id]", params: { id: card.id } })}
                >
                  <View style={[styles.actionIcon, { backgroundColor: `${colors.warning}15` }]}>
                    <Feather name="shield" size={22} color={colors.warning} />
                  </View>
                  <Text style={[styles.actionLabel, { color: colors.foreground }]}>Controls</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
                  onPress={() => router.push("/(tabs)/admin")}
                >
                  <View style={[styles.actionIcon, { backgroundColor: `${colors.success}15` }]}>
                    <Feather name="settings" size={22} color={colors.success} />
                  </View>
                  <Text style={[styles.actionLabel, { color: colors.foreground }]}>Admin</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Recent Activity</Text>
          <TouchableOpacity onPress={() => router.push("/(tabs)/transactions")}>
            <Text style={[styles.seeAll, { color: colors.primary }]}>See all</Text>
          </TouchableOpacity>
        </View>

        {recentTxns.length === 0 ? (
          <View style={[styles.emptyActivity, { backgroundColor: colors.muted }]}>
            <Feather name="activity" size={24} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No recent activity</Text>
          </View>
        ) : (
          <View style={[styles.txnCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {recentTxns.map((txn, i) => (
              <View key={txn.id} style={[styles.txnRow, i < recentTxns.length - 1 && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border }]}>
                <View style={[styles.txnIcon, { backgroundColor: txn.type === "topup" ? `${colors.success}15` : `${colors.primary}10` }]}>
                  <Feather name={txn.type === "topup" ? "arrow-down-circle" : "shopping-bag"} size={16} color={txn.type === "topup" ? colors.success : colors.primary} />
                </View>
                <View style={styles.txnInfo}>
                  <Text style={[styles.txnVendor, { color: colors.foreground }]}>{txn.vendorName}</Text>
                  <Text style={[styles.txnTime, { color: colors.mutedForeground }]}>
                    {new Date(txn.timestamp).toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                  </Text>
                </View>
                <Text style={[styles.txnAmount, { color: txn.type === "topup" ? colors.success : colors.foreground }]}>
                  {txn.type === "topup" ? "+" : "-"}${txn.amount.toFixed(2)}
                </Text>
              </View>
            ))}
          </View>
        )}
        <View style={{ height: 100 + insets.bottom + (Platform.OS === "web" ? 34 : 0) }} />
      </ScrollView>

      <NFCScanModal
        visible={showNFCScan}
        onClose={() => setShowNFCScan(false)}
        onSuccess={handleNFCSuccess}
      />
      <TopUpModal
        visible={showTopUp}
        card={selectedCard}
        onClose={() => setShowTopUp(false)}
        onSuccess={(amount) => {
          if (selectedCard) {
            updateCard(selectedCard.id, { balance: selectedCard.balance + amount });
          }
          setShowTopUp(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  greeting: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  userName: {
    color: "#fff",
    fontSize: 22,
    fontFamily: "Inter_700Bold",
  },
  headerActions: { flexDirection: "row", gap: 8 },
  iconBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#ef4444",
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: { color: "#fff", fontSize: 10, fontFamily: "Inter_700Bold" },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 14,
    padding: 16,
  },
  totalLabel: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  totalValue: {
    color: "#fff",
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    marginTop: 4,
  },
  todayValue: {
    color: "#fff",
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    marginTop: 4,
    textAlign: "right",
  },
  scroll: { flex: 1 },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
  },
  addCardBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  addCardText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  seeAll: { fontSize: 13, fontFamily: "Inter_500Medium" },
  emptyCards: {
    margin: 20,
    borderRadius: 16,
    padding: 32,
    alignItems: "center",
    gap: 10,
  },
  emptyTitle: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    marginTop: 4,
  },
  emptyText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 18,
  },
  scanBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 8,
  },
  scanBtnText: {
    color: "#fff",
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  cardsScroll: { paddingHorizontal: 20, gap: 16, paddingBottom: 4 },
  quickActions: { paddingHorizontal: 20, paddingTop: 16 },
  actionsRow: {
    flexDirection: "row",
    gap: 10,
  },
  actionBtn: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    gap: 6,
  },
  actionIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  actionLabel: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
  },
  emptyActivity: {
    margin: 20,
    padding: 24,
    borderRadius: 14,
    alignItems: "center",
    gap: 8,
  },
  txnCard: {
    marginHorizontal: 20,
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
  },
  txnRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 12,
  },
  txnIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  txnInfo: { flex: 1 },
  txnVendor: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  txnTime: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  txnAmount: { fontSize: 15, fontFamily: "Inter_700Bold" },
});
