import { Feather } from "@expo/vector-icons";
import React, { useEffect } from "react";
import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Notification, useTransactions } from "@/context/TransactionContext";
import { useColors } from "@/hooks/useColors";

function timeAgo(timestamp: string) {
  const diff = Date.now() - new Date(timestamp).getTime();
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(mins / 60);
  const days = Math.floor(hours / 24);
  if (days > 0) return `${days}d ago`;
  if (hours > 0) return `${hours}h ago`;
  if (mins > 0) return `${mins}m ago`;
  return "Just now";
}

function NotifIcon({ type, colors }: { type: Notification["type"]; colors: any }) {
  const iconMap: Record<Notification["type"], { name: string; bg: string; color: string }> = {
    purchase: { name: "shopping-bag", bg: `${colors.primary}15`, color: colors.primary },
    topup: { name: "arrow-down-circle", bg: `${colors.success}15`, color: colors.success },
    low_balance: { name: "alert-triangle", bg: `${colors.warning}15`, color: colors.warning },
    blocked: { name: "lock", bg: `${colors.destructive}15`, color: colors.destructive },
  };
  const cfg = iconMap[type];
  return (
    <View style={[styles.notifIcon, { backgroundColor: cfg.bg }]}>
      <Feather name={cfg.name as any} size={18} color={cfg.color} />
    </View>
  );
}

export default function NotificationsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { notifications, markAllRead, unreadCount } = useTransactions();

  useEffect(() => {
    const timer = setTimeout(() => markAllRead(), 2000);
    return () => clearTimeout(timer);
  }, []);

  const topInset = insets.top + (Platform.OS === "web" ? 67 : 0);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topInset + 16, backgroundColor: colors.primary }]}>
        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>Notifications</Text>
          {unreadCount > 0 && (
            <TouchableOpacity onPress={markAllRead} style={[styles.markReadBtn, { backgroundColor: "rgba(255,255,255,0.2)" }]}>
              <Text style={styles.markReadText}>Mark all read</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <FlatList
        data={[...notifications].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())}
        keyExtractor={n => n.id}
        renderItem={({ item }) => (
          <View style={[styles.notifItem, {
            backgroundColor: item.read ? colors.background : `${colors.primary}08`,
            borderBottomColor: colors.border,
          }]}>
            <NotifIcon type={item.type} colors={colors} />
            <View style={styles.notifContent}>
              <Text style={[styles.notifMessage, { color: colors.foreground }]}>{item.message}</Text>
              <Text style={[styles.notifTime, { color: colors.mutedForeground }]}>{timeAgo(item.timestamp)}</Text>
            </View>
            {!item.read && (
              <View style={[styles.unreadDot, { backgroundColor: colors.primary }]} />
            )}
          </View>
        )}
        ListEmptyComponent={() => (
          <View style={styles.empty}>
            <Feather name="bell" size={32} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No notifications yet</Text>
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
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerTitle: {
    color: "#fff",
    fontSize: 24,
    fontFamily: "Inter_700Bold",
  },
  markReadBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  markReadText: {
    color: "#fff",
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  notifItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    paddingHorizontal: 20,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 14,
  },
  notifIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  notifContent: { flex: 1 },
  notifMessage: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
  },
  notifTime: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 4,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  empty: {
    alignItems: "center",
    paddingTop: 80,
    gap: 12,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
});
