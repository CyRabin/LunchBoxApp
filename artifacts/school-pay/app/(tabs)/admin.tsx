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

type MenuItem = {
  id: string;
  name: string;
  price: number;
  category: string;
  available: boolean;
};

type VendorReader = {
  id: string;
  location: string;
  vendorId: string;
  vendorName: string;
  status: "online" | "offline";
  items: MenuItem[];
};

const GRADES = ["Grade 1", "Grade 2", "Grade 3", "Grade 4", "Grade 5", "Grade 6"];

const VENDOR_NFC_READERS: VendorReader[] = [
  {
    id: "nfc-001",
    location: "Block A",
    vendorId: "vendor-001",
    vendorName: "Main Cafeteria",
    status: "online",
    items: [
      { id: "item-001", name: "Chicken Rice Set", price: 5.50, category: "Mains", available: true },
      { id: "item-002", name: "Nasi Lemak Set", price: 6.00, category: "Mains", available: true },
      { id: "item-003", name: "Fish & Chips", price: 4.00, category: "Mains", available: true },
      { id: "item-004", name: "Vegetable Fried Rice", price: 4.50, category: "Mains", available: false },
      { id: "item-005", name: "Orange Juice", price: 2.00, category: "Drinks", available: true },
      { id: "item-006", name: "Teh Tarik", price: 1.80, category: "Drinks", available: true },
      { id: "item-007", name: "Mineral Water", price: 1.00, category: "Drinks", available: true },
      { id: "item-008", name: "Fruit Cup", price: 1.00, category: "Sides", available: true },
      { id: "item-009", name: "Kuih Assorted", price: 1.20, category: "Sides", available: true },
    ],
  },
  {
    id: "nfc-002",
    location: "Block B",
    vendorId: "vendor-002",
    vendorName: "Snack Bar",
    status: "online",
    items: [
      { id: "item-010", name: "Chicken Sandwich", price: 2.50, category: "Snacks", available: true },
      { id: "item-011", name: "Tuna Sandwich", price: 2.50, category: "Snacks", available: true },
      { id: "item-012", name: "Spring Roll (3 pcs)", price: 2.00, category: "Snacks", available: true },
      { id: "item-013", name: "Curry Puff", price: 1.20, category: "Snacks", available: true },
      { id: "item-014", name: "Chocolate Muffin", price: 1.80, category: "Bakery", available: true },
      { id: "item-015", name: "Banana Muffin", price: 1.80, category: "Bakery", available: false },
      { id: "item-016", name: "Mineral Water", price: 1.00, category: "Drinks", available: true },
      { id: "item-017", name: "Milo Packet", price: 1.50, category: "Drinks", available: true },
    ],
  },
  {
    id: "nfc-003",
    location: "Field",
    vendorId: "vendor-003",
    vendorName: "Drinks Kiosk",
    status: "offline",
    items: [
      { id: "item-018", name: "Fresh Orange Juice", price: 2.50, category: "Fresh Juice", available: false },
      { id: "item-019", name: "Watermelon Juice", price: 2.50, category: "Fresh Juice", available: false },
      { id: "item-020", name: "Iced Milo", price: 2.00, category: "Hot & Cold", available: false },
      { id: "item-021", name: "Hot Milo", price: 1.80, category: "Hot & Cold", available: false },
      { id: "item-022", name: "Iced Coffee", price: 2.20, category: "Hot & Cold", available: false },
      { id: "item-023", name: "Mineral Water", price: 1.00, category: "Bottled", available: false },
      { id: "item-024", name: "100 Plus", price: 1.50, category: "Bottled", available: false },
    ],
  },
  {
    id: "nfc-004",
    location: "Block C",
    vendorId: "vendor-004",
    vendorName: "Dessert Corner",
    status: "online",
    items: [
      { id: "item-025", name: "Ice Cream Cone", price: 1.50, category: "Ice Cream", available: true },
      { id: "item-026", name: "Ice Cream Sandwich", price: 2.00, category: "Ice Cream", available: true },
      { id: "item-027", name: "Cendol", price: 2.50, category: "Traditional", available: true },
      { id: "item-028", name: "Air Batu Campur (ABC)", price: 3.00, category: "Traditional", available: true },
      { id: "item-029", name: "Chocolate Brownie", price: 2.00, category: "Cakes", available: true },
      { id: "item-030", name: "Cheesecake Slice", price: 3.50, category: "Cakes", available: false },
      { id: "item-031", name: "Jelly Cup", price: 1.00, category: "Snacks", available: true },
    ],
  },
  {
    id: "nfc-005",
    location: "Entrance",
    vendorId: "vendor-005",
    vendorName: "Bakery",
    status: "online",
    items: [
      { id: "item-032", name: "Butter Croissant", price: 2.50, category: "Pastry", available: true },
      { id: "item-033", name: "Chocolate Donut", price: 1.80, category: "Pastry", available: true },
      { id: "item-034", name: "Sausage Roll", price: 2.20, category: "Savory", available: true },
      { id: "item-035", name: "Pizza Slice", price: 3.00, category: "Savory", available: true },
      { id: "item-036", name: "White Bread Loaf", price: 3.50, category: "Bread", available: true },
      { id: "item-037", name: "Raisin Bun", price: 1.50, category: "Bread", available: true },
      { id: "item-038", name: "Hot Chocolate", price: 2.20, category: "Drinks", available: true },
      { id: "item-039", name: "Bottled Water", price: 1.00, category: "Drinks", available: true },
    ],
  },
];

const CATEGORY_ICONS: Record<string, string> = {
  Mains: "package",
  Drinks: "coffee",
  Sides: "plus-circle",
  Snacks: "star",
  Bakery: "sunrise",
  Pastry: "sunrise",
  Savory: "package",
  Bread: "package",
  "Fresh Juice": "droplet",
  "Hot & Cold": "thermometer",
  Bottled: "droplet",
  "Ice Cream": "sun",
  Traditional: "heart",
  Cakes: "gift",
  default: "tag",
};

export default function AdminScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<"ids" | "vendors">("ids");
  const [studentName, setStudentName] = useState("");
  const [grade, setGrade] = useState("Grade 1");
  const [generatedIds, setGeneratedIds] = useState<GeneratedID[]>([]);
  const [vendorNfcInput, setVendorNfcInput] = useState("");
  const [selectedVendor, setSelectedVendor] = useState<string>("nfc-001");
  const [expandedReader, setExpandedReader] = useState<string | null>(null);

  const topInset = insets.top + (Platform.OS === "web" ? 67 : 0);

  const selectedReaderData = VENDOR_NFC_READERS.find(r => r.id === selectedVendor);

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
    Alert.alert(
      "NFC Reader Test",
      `Reader ${selectedVendor} (${selectedReaderData?.vendorName}) connected.\nToken: ${vendorNfcInput}\n${selectedReaderData?.items.filter(i => i.available).length} items available.`
    );
    setVendorNfcInput("");
  }

  // Group items by category
  function groupByCategory(items: MenuItem[]) {
    return items.reduce<Record<string, MenuItem[]>>((acc, item) => {
      if (!acc[item.category]) acc[item.category] = [];
      acc[item.category].push(item);
      return acc;
    }, {});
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
            {/* NFC Test Form */}
            <View style={[styles.formCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.formTitle, { color: colors.foreground }]}>Test NFC Reader</Text>
              <Text style={[styles.formSubtitle, { color: colors.mutedForeground }]}>Select a reader and enter a student's NFC token to simulate a tap</Text>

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
                  <View style={[styles.readerStatusDot, { backgroundColor: reader.status === "online" ? colors.success : colors.destructive }]} />
                  <View style={styles.readerInfo}>
                    <Text style={[styles.readerName, { color: colors.foreground }]}>{reader.vendorName}</Text>
                    <Text style={[styles.readerLoc, { color: colors.mutedForeground }]}>{reader.location} · {reader.items.filter(i => i.available).length} items</Text>
                  </View>
                  {selectedVendor === reader.id && (
                    <Feather name="check-circle" size={18} color={colors.primary} />
                  )}
                </TouchableOpacity>
              ))}

              <Text style={[styles.label, { color: colors.foreground }]}>Student NFC Token</Text>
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

            {/* All vendor readers with menu items */}
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Vendor Readers & Menu Items</Text>

            {VENDOR_NFC_READERS.map(reader => {
              const isExpanded = expandedReader === reader.id;
              const grouped = groupByCategory(reader.items);
              const availableCount = reader.items.filter(i => i.available).length;
              const totalItems = reader.items.length;

              return (
                <View key={reader.id} style={[styles.vendorCard, { backgroundColor: colors.card, borderColor: reader.status === "online" ? colors.border : `${colors.destructive}40` }]}>
                  {/* Reader header */}
                  <TouchableOpacity
                    style={styles.vendorCardHeader}
                    onPress={() => {
                      setExpandedReader(isExpanded ? null : reader.id);
                      if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }}
                    activeOpacity={0.7}
                  >
                    <View style={[styles.vendorAvatar, { backgroundColor: reader.status === "online" ? `${colors.success}15` : `${colors.destructive}15` }]}>
                      <Feather name="wifi" size={20} color={reader.status === "online" ? colors.success : colors.destructive} />
                    </View>
                    <View style={styles.vendorInfo}>
                      <View style={styles.vendorNameRow}>
                        <Text style={[styles.vendorName, { color: colors.foreground }]}>{reader.vendorName}</Text>
                        <View style={[styles.statusPill, { backgroundColor: reader.status === "online" ? `${colors.success}18` : `${colors.destructive}18` }]}>
                          <View style={[styles.statusDot, { backgroundColor: reader.status === "online" ? colors.success : colors.destructive }]} />
                          <Text style={[styles.statusText, { color: reader.status === "online" ? colors.success : colors.destructive }]}>
                            {reader.status}
                          </Text>
                        </View>
                      </View>
                      <Text style={[styles.vendorMeta, { color: colors.mutedForeground }]}>
                        {reader.location} · {reader.id} · {availableCount}/{totalItems} items available
                      </Text>
                    </View>
                    <Feather
                      name={isExpanded ? "chevron-up" : "chevron-down"}
                      size={18}
                      color={colors.mutedForeground}
                    />
                  </TouchableOpacity>

                  {/* Expanded menu items */}
                  {isExpanded && (
                    <View style={[styles.menuSection, { borderTopColor: colors.border }]}>
                      {Object.entries(grouped).map(([category, items]) => (
                        <View key={category} style={styles.categoryBlock}>
                          <View style={styles.categoryHeader}>
                            <Feather
                              name={(CATEGORY_ICONS[category] ?? CATEGORY_ICONS.default) as any}
                              size={13}
                              color={colors.mutedForeground}
                            />
                            <Text style={[styles.categoryLabel, { color: colors.mutedForeground }]}>{category}</Text>
                          </View>
                          {items.map((item, idx) => (
                            <View
                              key={item.id}
                              style={[
                                styles.menuItemRow,
                                {
                                  borderBottomColor: colors.border,
                                  borderBottomWidth: idx < items.length - 1 ? StyleSheet.hairlineWidth : 0,
                                  opacity: item.available ? 1 : 0.45,
                                }
                              ]}
                            >
                              <View style={styles.menuItemLeft}>
                                {!item.available && (
                                  <View style={[styles.soldOutTag, { backgroundColor: `${colors.destructive}18` }]}>
                                    <Text style={[styles.soldOutText, { color: colors.destructive }]}>Unavailable</Text>
                                  </View>
                                )}
                                <Text style={[styles.menuItemName, { color: colors.foreground }]}>{item.name}</Text>
                              </View>
                              <Text style={[styles.menuItemPrice, { color: item.available ? colors.primary : colors.mutedForeground }]}>
                                ${item.price.toFixed(2)}
                              </Text>
                            </View>
                          ))}
                        </View>
                      ))}

                      {/* Summary footer */}
                      <View style={[styles.menuFooter, { backgroundColor: colors.muted }]}>
                        <View style={styles.menuFooterItem}>
                          <Text style={[styles.menuFooterLabel, { color: colors.mutedForeground }]}>Total items</Text>
                          <Text style={[styles.menuFooterValue, { color: colors.foreground }]}>{totalItems}</Text>
                        </View>
                        <View style={[styles.menuFooterDivider, { backgroundColor: colors.border }]} />
                        <View style={styles.menuFooterItem}>
                          <Text style={[styles.menuFooterLabel, { color: colors.mutedForeground }]}>Available</Text>
                          <Text style={[styles.menuFooterValue, { color: colors.success }]}>{availableCount}</Text>
                        </View>
                        <View style={[styles.menuFooterDivider, { backgroundColor: colors.border }]} />
                        <View style={styles.menuFooterItem}>
                          <Text style={[styles.menuFooterLabel, { color: colors.mutedForeground }]}>Unavailable</Text>
                          <Text style={[styles.menuFooterValue, { color: colors.destructive }]}>{totalItems - availableCount}</Text>
                        </View>
                      </View>
                    </View>
                  )}
                </View>
              );
            })}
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
  idDetails: { padding: 14, gap: 8 },
  idDetailRow: { flexDirection: "row", justifyContent: "space-between" },
  idDetailLabel: { fontSize: 12, fontFamily: "Inter_400Regular" },
  idDetailValue: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  readerRow: { flexDirection: "row", alignItems: "center", padding: 12, borderRadius: 10, borderWidth: 1.5, marginBottom: 8, gap: 12 },
  readerStatusDot: { width: 8, height: 8, borderRadius: 4 },
  readerInfo: { flex: 1 },
  readerName: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  readerLoc: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },

  // Vendor card
  vendorCard: { borderRadius: 16, borderWidth: 1, overflow: "hidden", marginBottom: 12 },
  vendorCardHeader: { flexDirection: "row", alignItems: "center", padding: 16, gap: 12 },
  vendorAvatar: { width: 46, height: 46, borderRadius: 23, alignItems: "center", justifyContent: "center" },
  vendorInfo: { flex: 1 },
  vendorNameRow: { flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" },
  vendorName: { fontSize: 15, fontFamily: "Inter_700Bold" },
  statusPill: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontSize: 11, fontFamily: "Inter_600SemiBold", textTransform: "capitalize" },
  vendorMeta: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 3 },

  // Menu items
  menuSection: { borderTopWidth: StyleSheet.hairlineWidth },
  categoryBlock: { paddingHorizontal: 16, paddingTop: 12 },
  categoryHeader: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 8 },
  categoryLabel: { fontSize: 11, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.6 },
  menuItemRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 10 },
  menuItemLeft: { flex: 1, gap: 3 },
  menuItemName: { fontSize: 14, fontFamily: "Inter_400Regular" },
  menuItemPrice: { fontSize: 14, fontFamily: "Inter_700Bold", marginLeft: 12 },
  soldOutTag: { alignSelf: "flex-start", paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  soldOutText: { fontSize: 10, fontFamily: "Inter_600SemiBold" },

  // Menu footer
  menuFooter: { flexDirection: "row", margin: 16, marginTop: 8, borderRadius: 12, padding: 12 },
  menuFooterItem: { flex: 1, alignItems: "center" },
  menuFooterLabel: { fontSize: 11, fontFamily: "Inter_400Regular" },
  menuFooterValue: { fontSize: 18, fontFamily: "Inter_700Bold", marginTop: 2 },
  menuFooterDivider: { width: StyleSheet.hairlineWidth, marginVertical: 4 },
});
