import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { LinkedCard } from "@/context/AuthContext";
import { useTransactions } from "@/context/TransactionContext";
import { useColors } from "@/hooks/useColors";

type Props = {
  visible: boolean;
  card: LinkedCard | null;
  onClose: () => void;
  onSuccess: (amount: number) => void;
};

const QUICK_AMOUNTS = [10, 20, 30, 50, 100];

export function TopUpModal({ visible, card, onClose, onSuccess }: Props) {
  const colors = useColors();
  const { addTopUp } = useTransactions();
  const [selected, setSelected] = useState<number | null>(null);
  const [custom, setCustom] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const amount = selected ?? (custom ? parseFloat(custom) : 0);

  function reset() {
    setSelected(null);
    setCustom("");
    setLoading(false);
    setDone(false);
  }

  async function handleTopUp() {
    if (!card || amount <= 0 || isNaN(amount)) return;
    setLoading(true);
    await new Promise(r => setTimeout(r, 1500));
    addTopUp(card.id, amount);
    if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setLoading(false);
    setDone(true);
    setTimeout(() => {
      onSuccess(amount);
      reset();
    }, 1200);
  }

  if (!card) return null;

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => { onClose(); reset(); }}>
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.handle, { backgroundColor: colors.border }]} />

        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.foreground }]}>Top Up</Text>
            <TouchableOpacity onPress={() => { onClose(); reset(); }} style={[styles.closeBtn, { backgroundColor: colors.muted }]}>
              <Feather name="x" size={20} color={colors.mutedForeground} />
            </TouchableOpacity>
          </View>

          <View style={[styles.cardInfo, { backgroundColor: colors.secondary }]}>
            <View style={[styles.cardAvatar, { backgroundColor: colors.primary }]}>
              <Feather name="user" size={20} color="#fff" />
            </View>
            <View style={styles.cardDetails}>
              <Text style={[styles.cardName, { color: colors.foreground }]}>{card.studentName}</Text>
              <Text style={[styles.cardBalance, { color: colors.mutedForeground }]}>Current balance: ${card.balance.toFixed(2)}</Text>
            </View>
          </View>

          {done ? (
            <View style={styles.successArea}>
              <View style={[styles.successCircle, { backgroundColor: colors.success }]}>
                <Feather name="check" size={40} color="#fff" />
              </View>
              <Text style={[styles.successText, { color: colors.foreground }]}>Top-up Successful!</Text>
              <Text style={[styles.successAmount, { color: colors.success }]}>${amount.toFixed(2)} added</Text>
            </View>
          ) : (
            <>
              <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>Quick Amount</Text>
              <View style={styles.quickAmounts}>
                {QUICK_AMOUNTS.map(a => (
                  <TouchableOpacity
                    key={a}
                    onPress={() => { setSelected(a); setCustom(""); }}
                    style={[
                      styles.quickBtn,
                      {
                        backgroundColor: selected === a ? colors.primary : colors.muted,
                        borderColor: selected === a ? colors.primary : colors.border,
                      }
                    ]}
                  >
                    <Text style={[styles.quickBtnText, { color: selected === a ? colors.primaryForeground : colors.foreground }]}>
                      ${a}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>Custom Amount</Text>
              <View style={[styles.customInput, { borderColor: custom ? colors.primary : colors.border, backgroundColor: colors.card }]}>
                <Text style={[styles.currencySign, { color: colors.mutedForeground }]}>$</Text>
                <TextInput
                  value={custom}
                  onChangeText={t => { setCustom(t); setSelected(null); }}
                  keyboardType="decimal-pad"
                  placeholder="0.00"
                  placeholderTextColor={colors.mutedForeground}
                  style={[styles.input, { color: colors.foreground }]}
                />
              </View>

              <View style={[styles.paymentBadge, { backgroundColor: colors.muted }]}>
                <Feather name="shield" size={14} color={colors.success} />
                <Text style={[styles.paymentText, { color: colors.mutedForeground }]}>Instant top-up — no card required. Balance updates immediately.</Text>
              </View>

              <TouchableOpacity
                style={[
                  styles.topUpBtn,
                  {
                    backgroundColor: amount > 0 ? colors.primary : colors.muted,
                    opacity: loading ? 0.7 : 1,
                  }
                ]}
                onPress={handleTopUp}
                disabled={loading || amount <= 0 || isNaN(amount)}
              >
                {loading ? (
                  <Text style={[styles.topUpBtnText, { color: colors.primaryForeground }]}>Processing...</Text>
                ) : (
                  <Text style={[styles.topUpBtnText, { color: amount > 0 ? colors.primaryForeground : colors.mutedForeground }]}>
                    Top Up {amount > 0 ? `$${amount.toFixed(2)}` : ""}
                  </Text>
                )}
              </TouchableOpacity>
            </>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 12,
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  title: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  cardInfo: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 14,
    gap: 12,
    marginBottom: 28,
  },
  cardAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  cardDetails: { flex: 1 },
  cardName: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  cardBalance: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  sectionLabel: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  quickAmounts: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 24,
  },
  quickBtn: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1.5,
  },
  quickBtnText: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  customInput: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 16,
  },
  currencySign: {
    fontSize: 20,
    fontFamily: "Inter_500Medium",
    marginRight: 4,
  },
  input: {
    flex: 1,
    fontSize: 22,
    fontFamily: "Inter_700Bold",
  },
  paymentBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: 10,
    marginBottom: 24,
  },
  paymentText: {
    flex: 1,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 16,
  },
  topUpBtn: {
    paddingVertical: 18,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 4,
  },
  topUpBtnText: {
    fontSize: 17,
    fontFamily: "Inter_600SemiBold",
  },
  successArea: {
    alignItems: "center",
    paddingTop: 60,
    gap: 16,
  },
  successCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  successText: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
  },
  successAmount: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
  },
});
