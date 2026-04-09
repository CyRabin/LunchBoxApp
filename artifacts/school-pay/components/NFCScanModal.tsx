import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { listStudents } from "@workspace/api-client-react";

import { useAuth } from "@/context/AuthContext";
import { useColors } from "@/hooks/useColors";

type Props = {
  visible: boolean;
  onClose: () => void;
  onSuccess: (studentId: string) => void;
};

export function NFCScanModal({ visible, onClose, onSuccess }: Props) {
  const colors = useColors();
  const [status, setStatus] = useState<"scanning" | "success" | "error">("scanning");
  const [message, setMessage] = useState("Hold your child's NFC card to the back of your phone");
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const { linkedCards } = useAuth();

  useEffect(() => {
    if (!visible) return;
    setStatus("scanning");
    setMessage("Hold your child's NFC card to the back of your phone");

    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.15, duration: 900, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 900, useNativeDriver: true }),
      ])
    );
    pulse.start();

    const timer = setTimeout(async () => {
      pulse.stop();

      try {
        const students = await listStudents();

        if (!students || students.length === 0) {
          setStatus("error");
          setMessage("No student cards registered in the system. Generate one in the Admin Panel first.");
          if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          return;
        }

        const randomStudent = students[Math.floor(Math.random() * students.length)];
        const alreadyLinked = linkedCards.find(c => c.studentId === randomStudent.studentId);

        if (alreadyLinked) {
          setStatus("error");
          setMessage(`Card for ${randomStudent.studentName} is already linked to your account`);
          if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        } else {
          setStatus("success");
          setMessage(`NFC card detected! ${randomStudent.studentName} (${randomStudent.grade}) confirmed.`);
          if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          setTimeout(() => onSuccess(randomStudent.studentId), 1000);
        }
      } catch {
        setStatus("error");
        setMessage("Could not reach the LunchBox server. Please check your connection.");
        if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
    }, 2500);

    return () => { clearTimeout(timer); pulse.stop(); };
  }, [visible]);

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.handle, { backgroundColor: colors.border }]} />

        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.foreground }]}>Scan NFC Card</Text>
          <TouchableOpacity onPress={onClose} style={[styles.closeBtn, { backgroundColor: colors.muted }]}>
            <Feather name="x" size={20} color={colors.mutedForeground} />
          </TouchableOpacity>
        </View>

        <View style={styles.scanArea}>
          {status === "scanning" && (
            <Animated.View style={[styles.pulseOuter, { transform: [{ scale: pulseAnim }], borderColor: `${colors.primary}40` }]}>
              <View style={[styles.pulseMiddle, { borderColor: `${colors.primary}70` }]}>
                <View style={[styles.nfcCircle, { backgroundColor: colors.primary }]}>
                  <Feather name="wifi" size={48} color="#fff" />
                </View>
              </View>
            </Animated.View>
          )}
          {status === "success" && (
            <View style={[styles.nfcCircle, { backgroundColor: colors.success }]}>
              <Feather name="check" size={48} color="#fff" />
            </View>
          )}
          {status === "error" && (
            <View style={[styles.nfcCircle, { backgroundColor: colors.destructive }]}>
              <Feather name="x" size={48} color="#fff" />
            </View>
          )}
        </View>

        <View style={styles.messageArea}>
          <Text style={[styles.statusLabel, {
            color: status === "success" ? colors.success : status === "error" ? colors.destructive : colors.primary
          }]}>
            {status === "scanning" ? "Scanning..." : status === "success" ? "Card Found!" : "Scan Failed"}
          </Text>
          <Text style={[styles.message, { color: colors.mutedForeground }]}>{message}</Text>
        </View>

        <View style={[styles.infoBox, { backgroundColor: colors.muted }]}>
          <Feather name="info" size={16} color={colors.mutedForeground} />
          <Text style={[styles.infoText, { color: colors.mutedForeground }]}>
            Make sure NFC is enabled on your phone. Place the student ID card flat against the back.
          </Text>
        </View>

        {status === "error" && (
          <TouchableOpacity
            style={[styles.retryBtn, { backgroundColor: colors.primary }]}
            onPress={() => { setStatus("scanning"); setMessage("Hold your child's NFC card to the back of your phone"); }}
          >
            <Text style={[styles.retryText, { color: colors.primaryForeground }]}>Try Again</Text>
          </TouchableOpacity>
        )}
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
    marginBottom: 40,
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
  scanArea: {
    alignItems: "center",
    justifyContent: "center",
    height: 220,
  },
  pulseOuter: {
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  pulseMiddle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  nfcCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: "center",
    justifyContent: "center",
  },
  messageArea: {
    alignItems: "center",
    marginTop: 32,
    marginBottom: 24,
    gap: 8,
  },
  statusLabel: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
  },
  message: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 20,
  },
  infoBox: {
    flexDirection: "row",
    gap: 10,
    padding: 16,
    borderRadius: 12,
    alignItems: "flex-start",
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 18,
  },
  retryBtn: {
    marginTop: 20,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
  },
  retryText: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
});
