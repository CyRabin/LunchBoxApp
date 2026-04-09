import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";

type GeneratedID = {
  id: string;
  studentName: string;
  grade: string;
  studentId: string;
  nfcToken: string;
  createdAt: string;
};

const GRADES = ["Grade 1", "Grade 2", "Grade 3", "Grade 4", "Grade 5", "Grade 6"];

const VENDOR_NFC_READERS = [
  { id: "nfc-001", location: "Main Cafeteria", vendorId: "vendor-001", vendorName: "Main Cafeteria", status: "online" as const },
  { id: "nfc-002", location: "Snack Bar", vendorId: "vendor-002", vendorName: "Snack Bar", status: "online" as const },
  { id: "nfc-003", location: "Drinks Kiosk", vendorId: "vendor-003", vendorName: "Drinks Kiosk", status: "offline" as const },
  { id: "nfc-004", location: "Dessert Corner", vendorId: "vendor-004", vendorName: "Dessert Corner", status: "online" as const },
];

export default function AdminScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<"ids" | "vendors">("ids");
  const [studentName, setStudentName] = useState("");
  const [grade, setGrade] = useState("Grade 1");
  const [generatedIds, setGeneratedIds] = useState<GeneratedID[]>([]);
  const [vendorNfcInput, setVendorNfcInput] = useState("");
  const [selectedVendor, setSelectedVendor] = useState<string>("nfc-001");

  const topInset = insets.top + (Platform.OS === "web" ? 67 : 0);

  function generateStudentId() {
    if (!studentName.trim()) return;
    const id: GeneratedID = {
      id: Date.now().toString(),
      studentName: studentName.trim(),
      grade,
      studentId: `STU-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 900) + 100)}`,
      nfcToken: Array.from({ length: 8 }, () => Math.floor(Math.random() * 16).toString(16).toUpperCase()).join(""),
      createdAt: new Date().toISOString(),
    };
    setGeneratedIds(prev => [id, ...prev]);
    setStudentName("");
    if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }

  function handleVendorNfcTest() {
    if (!vendorNfcInput.trim()) return;
    if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (Platform.OS === "web") {
      Alert.alert("NFC Reader Test", `Reader ${selectedVendor} connected. Token: ${vendorNfcInput}`);
    } else {
      Alert.alert("NFC Reader Test", `Reader ${selectedVendor} connected. Token: ${vendorNfcInput}`);
    }
    setVendorNfcInput("");
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topInset + 16, backgroundColor: colors.primary }]}>
        <Text style={styles.headerTitle}>Admin Panel</Text>
        <Text style={styles.headerSubtitle}>School management tools</Text>
      </View>

      <View style={[styles.tabRow, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <TouchableOpacity
          style={[styles.tabBtn, tab === "ids" && { borderBottomColor: colors.primary, borderBottomWidth: 2 }]}
          onPress={() => setTab("ids")}
        >
          <Feather name="credit-card" size={16} color={tab === "ids" ? colors.primary : colors.mutedForeground} />
          <Text style={[styles.tabText, { color: tab === "ids" ? colors.primary : colors.mutedForeground, fontFamily: tab === "ids" ? "Inter_600SemiBold" : "Inter_400Regular" }]}>
            Student IDs
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabBtn, tab === "vendors" && { borderBottomColor: colors.primary, borderBottomWidth: 2 }]}
          onPress={() => setTab("vendors")}
        >
          <Feather name="wifi" size={16} color={tab === "vendors" ? colors.primary : colors.mutedForeground} />
          <Text style={[styles.tabText, { color: tab === "vendors" ? colors.primary : colors.mutedForeground, fontFamily: tab === "vendors" ? "Inter_600SemiBold" : "Inter_400Regular" }]}>
            Vendor NFC
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 + insets.bottom + (Platform.OS === "web" ? 34 : 0) }}>
        {tab === "ids" ? (
          <View style={styles.section}>
            <View style={[styles.formCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.formTitle, { color: colors.foreground }]}>Generate Student ID</Text>
              <Text style={[styles.formSubtitle, { color: colors.mutedForeground }]}>Create a new NFC-enabled student ID card</Text>

              <Text style={[styles.label, { color: colors.foreground }]}>Student Name</Text>
              <View style={[styles.inputWrap, { borderColor: colors.border, backgroundColor: colors.background }]}>
                <TextInput
                  value={studentName}
                  onChangeText={setStudentName}
                  placeholder="Enter full name"
                  placeholderTextColor={colors.mutedForeground}
                  style={[styles.input, { color: colors.foreground }]}
                />
              </View>

              <Text style={[styles.label, { color: colors.foreground }]}>Grade</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.gradeScroll}>
                {GRADES.map(g => (
                  <TouchableOpacity
                    key={g}
                    onPress={() => setGrade(g)}
                    style={[styles.gradeChip, { backgroundColor: grade === g ? colors.primary : colors.muted, borderColor: grade === g ? colors.primary : colors.border }]}
                  >
                    <Text style={[styles.gradeChipText, { color: grade === g ? "#fff" : colors.foreground }]}>{g}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <TouchableOpacity
                style={[styles.generateBtn, { backgroundColor: studentName.trim() ? colors.primary : colors.muted }]}
                onPress={generateStudentId}
                disabled={!studentName.trim()}
              >
                <Feather name="plus-circle" size={18} color={studentName.trim() ? "#fff" : colors.mutedForeground} />
                <Text style={[styles.generateBtnText, { color: studentName.trim() ? "#fff" : colors.mutedForeground }]}>
                  Generate ID Card
                </Text>
              </TouchableOpacity>
            </View>

            {generatedIds.length > 0 && (
              <View>
                <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Generated IDs</Text>
                {generatedIds.map(item => (
                  <View key={item.id} style={[styles.idCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                    <View style={styles.idCardHeader}>
                      <View style={[styles.idAvatar, { backgroundColor: colors.secondary }]}>
                        <Feather name="user" size={20} color={colors.primary} />
                      </View>
                      <View style={styles.idInfo}>
                        <Text style={[styles.idName, { color: colors.foreground }]}>{item.studentName}</Text>
                        <Text style={[styles.idGrade, { color: colors.mutedForeground }]}>{item.grade}</Text>
                      </View>
                      <View style={[styles.idBadge, { backgroundColor: colors.success }]}>
                        <Feather name="check" size={12} color="#fff" />
                      </View>
                    </View>
                    <View style={[styles.idDetails, { backgroundColor: colors.muted }]}>
                      <View style={styles.idDetailRow}>
                        <Text style={[styles.idDetailLabel, { color: colors.mutedForeground }]}>Student ID</Text>
                        <Text style={[styles.idDetailValue, { color: colors.foreground }]}>{item.studentId}</Text>
                      </View>
                      <View style={styles.idDetailRow}>
                        <Text style={[styles.idDetailLabel, { color: colors.mutedForeground }]}>NFC Token</Text>
                        <Text style={[styles.idDetailValue, { color: colors.foreground }]}>{item.nfcToken}</Text>
                      </View>
                      <View style={styles.idDetailRow}>
                        <Text style={[styles.idDetailLabel, { color: colors.mutedForeground }]}>Created</Text>
                        <Text style={[styles.idDetailValue, { color: colors.foreground }]}>
                          {new Date(item.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                        </Text>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>
        ) : (
          <View style={styles.section}>
            <View style={[styles.formCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.formTitle, { color: colors.foreground }]}>Vendor NFC Reader</Text>
              <Text style={[styles.formSubtitle, { color: colors.mutedForeground }]}>Test and configure vendor NFC readers</Text>

              <Text style={[styles.label, { color: colors.foreground }]}>Select Reader</Text>
              {VENDOR_NFC_READERS.map(reader => (
                <TouchableOpacity
                  key={reader.id}
                  onPress={() => setSelectedVendor(reader.id)}
                  style={[styles.readerRow, {
                    backgroundColor: selectedVendor === reader.id ? `${colors.primary}10` : colors.background,
                    borderColor: selectedVendor === reader.id ? colors.primary : colors.border,
                  }]}
                >
                  <View style={[styles.readerStatus, { backgroundColor: reader.status === "online" ? colors.success : colors.destructive }]} />
                  <View style={styles.readerInfo}>
                    <Text style={[styles.readerName, { color: colors.foreground }]}>{reader.vendorName}</Text>
                    <Text style={[styles.readerLoc, { color: colors.mutedForeground }]}>{reader.location} · {reader.id}</Text>
                  </View>
                  {selectedVendor === reader.id && (
                    <Feather name="check-circle" size={18} color={colors.primary} />
                  )}
                </TouchableOpacity>
              ))}

              <Text style={[styles.label, { color: colors.foreground }]}>Enter NFC Token (from card)</Text>
              <View style={[styles.inputWrap, { borderColor: colors.border, backgroundColor: colors.background }]}>
                <TextInput
                  value={vendorNfcInput}
                  onChangeText={setVendorNfcInput}
                  placeholder="e.g. A3F9C12B"
                  placeholderTextColor={colors.mutedForeground}
                  style={[styles.input, { color: colors.foreground }]}
                  autoCapitalize="characters"
                />
              </View>

              <TouchableOpacity
                style={[styles.generateBtn, { backgroundColor: vendorNfcInput.trim() ? colors.primary : colors.muted }]}
                onPress={handleVendorNfcTest}
                disabled={!vendorNfcInput.trim()}
              >
                <Feather name="wifi" size={18} color={vendorNfcInput.trim() ? "#fff" : colors.mutedForeground} />
                <Text style={[styles.generateBtnText, { color: vendorNfcInput.trim() ? "#fff" : colors.mutedForeground }]}>
                  Test Reader Connection
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>All NFC Readers</Text>
            {VENDOR_NFC_READERS.map(reader => (
              <View key={reader.id} style={[styles.idCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={styles.idCardHeader}>
                  <View style={[styles.idAvatar, { backgroundColor: reader.status === "online" ? `${colors.success}20` : `${colors.destructive}20` }]}>
                    <Feather name="wifi" size={20} color={reader.status === "online" ? colors.success : colors.destructive} />
                  </View>
                  <View style={styles.idInfo}>
                    <Text style={[styles.idName, { color: colors.foreground }]}>{reader.vendorName}</Text>
                    <Text style={[styles.idGrade, { color: colors.mutedForeground }]}>{reader.location}</Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: reader.status === "online" ? `${colors.success}20` : `${colors.destructive}20` }]}>
                    <Text style={[styles.statusText, { color: reader.status === "online" ? colors.success : colors.destructive }]}>
                      {reader.status.toUpperCase()}
                    </Text>
                  </View>
                </View>
                <View style={[styles.idDetails, { backgroundColor: colors.muted }]}>
                  <View style={styles.idDetailRow}>
                    <Text style={[styles.idDetailLabel, { color: colors.mutedForeground }]}>Reader ID</Text>
                    <Text style={[styles.idDetailValue, { color: colors.foreground }]}>{reader.id}</Text>
                  </View>
                  <View style={styles.idDetailRow}>
                    <Text style={[styles.idDetailLabel, { color: colors.mutedForeground }]}>Vendor ID</Text>
                    <Text style={[styles.idDetailValue, { color: colors.foreground }]}>{reader.vendorId}</Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 24, paddingBottom: 20 },
  headerTitle: { color: "#fff", fontSize: 24, fontFamily: "Inter_700Bold" },
  headerSubtitle: { color: "rgba(255,255,255,0.7)", fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 4 },
  tabRow: { flexDirection: "row", borderBottomWidth: StyleSheet.hairlineWidth },
  tabBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 14, borderBottomWidth: 2, borderBottomColor: "transparent" },
  tabText: { fontSize: 14 },
  section: { padding: 20, gap: 16 },
  formCard: { borderRadius: 16, borderWidth: 1, padding: 20, gap: 14 },
  formTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  formSubtitle: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: -8 },
  label: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  inputWrap: { borderWidth: 1.5, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12 },
  input: { fontSize: 16, fontFamily: "Inter_400Regular" },
  gradeScroll: { marginBottom: 4 },
  gradeChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1, marginRight: 8 },
  gradeChipText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  generateBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 14, borderRadius: 12 },
  generateBtnText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_700Bold", marginTop: 4 },
  idCard: { borderRadius: 14, borderWidth: 1, overflow: "hidden", marginBottom: 12 },
  idCardHeader: { flexDirection: "row", alignItems: "center", padding: 14, gap: 12 },
  idAvatar: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  idInfo: { flex: 1 },
  idName: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  idGrade: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  idBadge: { width: 24, height: 24, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  statusText: { fontSize: 11, fontFamily: "Inter_700Bold" },
  idDetails: { padding: 14, gap: 8 },
  idDetailRow: { flexDirection: "row", justifyContent: "space-between" },
  idDetailLabel: { fontSize: 12, fontFamily: "Inter_400Regular" },
  idDetailValue: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  readerRow: { flexDirection: "row", alignItems: "center", padding: 12, borderRadius: 10, borderWidth: 1.5, marginBottom: 8, gap: 12 },
  readerStatus: { width: 8, height: 8, borderRadius: 4 },
  readerInfo: { flex: 1 },
  readerName: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  readerLoc: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
});
