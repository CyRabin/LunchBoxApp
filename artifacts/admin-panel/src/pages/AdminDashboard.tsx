import { useState } from "react";
import {
  useListVendors,
  useCreateStudent,
  useRecordNfcTap,
  type Vendor,
  type MenuItem,
  type StudentCard,
  type NfcTapResult,
} from "@workspace/api-client-react";

type Tab = "ids" | "vendors";

const GRADES = ["Grade 1", "Grade 2", "Grade 3", "Grade 4", "Grade 5", "Grade 6"];

function generateToken() {
  return Array.from({ length: 8 }, () => Math.floor(Math.random() * 16).toString(16).toUpperCase()).join("");
}

function generateStudentNum() {
  return `STU-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 900) + 100)}`;
}

function groupByCategory(items: MenuItem[]) {
  return items.reduce<Record<string, MenuItem[]>>((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {});
}

// ─── Student ID Card ──────────────────────────────────────────────────────────
function StudentIDCard({ item }: { item: StudentCard }) {
  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden">
      <div className="flex items-center gap-3 p-4">
        <div className="w-11 h-11 rounded-xl bg-secondary flex items-center justify-center flex-shrink-0">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
          </svg>
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-foreground">{item.studentName}</p>
          <p className="text-sm text-muted-foreground">{item.grade}</p>
        </div>
        <span className="w-6 h-6 rounded-full bg-success flex items-center justify-center flex-shrink-0">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        </span>
      </div>
      <div className="bg-muted/60 border-t border-border px-4 py-3 grid grid-cols-3 gap-3 text-sm">
        <div>
          <p className="text-xs text-muted-foreground mb-0.5">Student ID</p>
          <p className="font-semibold text-foreground font-mono text-xs">{item.studentId}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground mb-0.5">NFC Token</p>
          <p className="font-semibold text-foreground font-mono text-xs">{item.nfcToken}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground mb-0.5">Created</p>
          <p className="font-semibold text-foreground text-xs">
            {new Date(item.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── Vendor Card ──────────────────────────────────────────────────────────────
function VendorReaderCard({ vendor, selectedId, onSelect }: {
  vendor: Vendor;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}) {
  const isExpanded = selectedId === vendor.id;
  const grouped = groupByCategory(vendor.items);
  const available = vendor.items.filter(i => i.available).length;

  return (
    <div className={`bg-card border rounded-xl overflow-hidden transition-colors ${
      vendor.status === "offline" ? "border-destructive/30" : "border-border"
    }`}>
      <button
        onClick={() => onSelect(isExpanded ? null : vendor.id)}
        className="w-full flex items-center gap-4 p-4 hover:bg-muted/40 transition-colors text-left"
      >
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
          vendor.status === "online" ? "bg-success/10" : "bg-destructive/10"
        }`}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={vendor.status === "online" ? "#22c55e" : "#ef4444"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/>
            <path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><circle cx="12" cy="20" r="1" fill="currentColor"/>
          </svg>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="font-semibold text-foreground">{vendor.name}</span>
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
              vendor.status === "online" ? "bg-success/15 text-success" : "bg-destructive/10 text-destructive"
            }`}>{vendor.status}</span>
          </div>
          <p className="text-sm text-muted-foreground">{vendor.location} · Reader {vendor.id.slice(-3)} · {available}/{vendor.items.length} items</p>
        </div>
        <svg
          width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
          className={`text-muted-foreground transition-transform flex-shrink-0 ${isExpanded ? "rotate-180" : ""}`}
        >
          <polyline points="6 9 12 15 18 9"/>
        </svg>
      </button>

      {isExpanded && (
        <div className="border-t border-border">
          {Object.entries(grouped).map(([category, items]) => (
            <div key={category}>
              <div className="flex items-center gap-2 px-5 py-2.5 bg-muted/40 border-b border-border">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{category}</span>
                <span className="text-xs text-muted-foreground">({items.filter(i => i.available).length}/{items.length})</span>
              </div>
              {items.map((item, idx) => (
                <div
                  key={item.id}
                  className={`flex items-center px-5 py-3 gap-3 ${idx < items.length - 1 ? "border-b border-border/50" : ""} ${!item.available ? "opacity-45" : ""}`}
                >
                  <div className={`w-2 h-2 rounded-full flex-shrink-0 ${item.available ? "bg-success" : "bg-muted-foreground"}`} />
                  <span className="flex-1 text-sm text-foreground">{item.name}</span>
                  {!item.available && (
                    <span className="text-xs bg-destructive/10 text-destructive px-2 py-0.5 rounded-md font-medium">Unavailable</span>
                  )}
                  <span className="font-bold text-primary text-sm">${item.price.toFixed(2)}</span>
                </div>
              ))}
            </div>
          ))}

          <div className="flex border-t border-border bg-muted/30">
            {[
              { label: "Total Items", value: vendor.items.length, color: "text-foreground" },
              { label: "Available", value: available, color: "text-success" },
              { label: "Unavailable", value: vendor.items.length - available, color: "text-destructive" },
            ].map((s, i) => (
              <div key={s.label} className={`flex-1 text-center py-3 ${i < 2 ? "border-r border-border" : ""}`}>
                <p className="text-xs text-muted-foreground">{s.label}</p>
                <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── NFC Test Form ────────────────────────────────────────────────────────────
function NfcTestForm({ vendors }: { vendors: Vendor[] }) {
  const [selectedVendorId, setSelectedVendorId] = useState(vendors[0]?.id ?? "");
  const [nfcInput, setNfcInput] = useState("");
  const [tapResult, setTapResult] = useState<NfcTapResult | null>(null);
  const [tapError, setTapError] = useState<string | null>(null);

  const tapMutation = useRecordNfcTap({
    mutation: {
      onSuccess(data) {
        setTapResult(data);
        setTapError(null);
        setNfcInput("");
      },
      onError(err) {
        setTapError(err.message ?? "Tap failed");
        setTapResult(null);
      },
    },
  });

  function handleTest() {
    if (!nfcInput.trim() || !selectedVendorId) return;
    setTapResult(null);
    setTapError(null);
    tapMutation.mutate({ data: { nfcToken: nfcInput.trim(), vendorId: selectedVendorId } });
  }

  return (
    <div className="bg-card border border-border rounded-xl p-5 space-y-4">
      <div>
        <h3 className="font-semibold text-foreground mb-0.5">Test NFC Reader</h3>
        <p className="text-sm text-muted-foreground">Simulate a student tapping their card at a reader</p>
      </div>

      <div>
        <label className="text-xs font-semibold text-muted-foreground block mb-1.5">Reader</label>
        <div className="space-y-2">
          {vendors.map(v => (
            <button
              key={v.id}
              onClick={() => setSelectedVendorId(v.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg border transition-colors text-left ${
                selectedVendorId === v.id ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
              }`}
            >
              <div className={`w-2 h-2 rounded-full flex-shrink-0 ${v.status === "online" ? "bg-success" : "bg-destructive"}`} />
              <span className="flex-1 text-sm font-medium text-foreground">{v.name}</span>
              <span className="text-xs text-muted-foreground">{v.items.filter(i => i.available).length} items</span>
              {selectedVendorId === v.id && (
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
              )}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="text-xs font-semibold text-muted-foreground block mb-1.5">Student NFC Token</label>
        <div className="flex gap-2">
          <input
            className="flex-1 border border-border rounded-lg px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 font-mono uppercase"
            placeholder="e.g. A3F9C12B"
            value={nfcInput}
            onChange={e => setNfcInput(e.target.value.toUpperCase())}
            onKeyDown={e => e.key === "Enter" && handleTest()}
            maxLength={8}
          />
          <button
            onClick={handleTest}
            disabled={!nfcInput.trim() || tapMutation.isPending}
            className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-semibold hover:opacity-90 disabled:opacity-40 transition-opacity"
          >
            {tapMutation.isPending ? (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="animate-spin">
                <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
              </svg>
            ) : (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/>
                <path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><circle cx="12" cy="20" r="1" fill="currentColor"/>
              </svg>
            )}
            Test
          </button>
        </div>
      </div>

      {tapResult && (
        <div className="bg-success/10 border border-success/20 rounded-lg p-3 space-y-1.5">
          <p className="text-sm font-semibold text-success">✓ Reader connected — tap accepted</p>
          <p className="text-xs text-success/80">
            Student: <span className="font-mono font-semibold">{tapResult.student.studentName}</span> ({tapResult.student.grade}) ·
            Token: <span className="font-mono">{tapResult.student.nfcToken}</span>
          </p>
          <p className="text-xs text-success/80">
            Vendor: {tapResult.vendor.name} · {tapResult.availableItems.length} items available
          </p>
        </div>
      )}

      {tapError && (
        <div className="bg-destructive/10 border border-destructive/20 rounded-lg px-3 py-2.5 text-sm text-destructive font-medium">
          ✗ {tapError}
        </div>
      )}
    </div>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const [tab, setTab] = useState<Tab>("ids");
  const [studentName, setStudentName] = useState("");
  const [grade, setGrade] = useState("Grade 1");
  const [generatedIds, setGeneratedIds] = useState<StudentCard[]>([]);
  const [expandedVendor, setExpandedVendor] = useState<string | null>(null);

  const { data: vendors = [], isLoading: vendorsLoading } = useListVendors();

  const createMutation = useCreateStudent({
    mutation: {
      onSuccess(card) {
        setGeneratedIds(prev => [card, ...prev]);
        setStudentName("");
      },
    },
  });

  function generateId() {
    if (!studentName.trim()) return;
    createMutation.mutate({
      data: {
        studentName: studentName.trim(),
        grade,
        studentId: generateStudentNum(),
        nfcToken: generateToken(),
      },
    });
  }

  const onlineCount = vendors.filter(v => v.status === "online").length;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <div className="bg-primary text-primary-foreground px-6 py-5">
        <div className="max-w-4xl mx-auto flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="3"/><path d="M19.07 4.93l-1.41 1.41M4.93 4.93l1.41 1.41M4.93 19.07l1.41-1.41M19.07 19.07l-1.41-1.41M12 2v2M12 20v2M2 12h2M20 12h2"/>
            </svg>
          </div>
          <div className="flex-1">
            <h1 className="text-xl font-bold">LunchBox Admin Panel</h1>
            <p className="text-white/60 text-sm">School management tools</p>
          </div>
          <div className="flex gap-4 text-right">
            <div>
              <p className="text-white/50 text-xs">Vendors online</p>
              <p className="text-xl font-bold">{vendorsLoading ? "–" : `${onlineCount}/${vendors.length}`}</p>
            </div>
            <div>
              <p className="text-white/50 text-xs">IDs generated</p>
              <p className="text-xl font-bold">{generatedIds.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-card border-b border-border">
        <div className="max-w-4xl mx-auto flex">
          {([
            { key: "ids", label: "Student IDs", icon: "M20 7H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2zM16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" },
            { key: "vendors", label: "Vendor NFC Readers", icon: "M5 12.55a11 11 0 0 1 14.08 0M1.42 9a16 16 0 0 1 21.16 0M8.53 16.11a6 6 0 0 1 6.95 0M12 20h.01" },
          ] as const).map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex items-center gap-2 px-5 py-4 text-sm font-semibold border-b-2 transition-colors ${
                tab === t.key ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d={t.icon}/>
              </svg>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 py-6 px-6">
        <div className="max-w-4xl mx-auto space-y-5">

          {/* ─── Student IDs Tab ─── */}
          {tab === "ids" && (
            <>
              <div className="bg-card border border-border rounded-xl p-5 space-y-4">
                <div>
                  <h2 className="font-semibold text-foreground mb-0.5">Generate Student ID</h2>
                  <p className="text-sm text-muted-foreground">Create and register a new NFC-enabled student ID card</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2 sm:col-span-1">
                    <label className="text-xs font-semibold text-muted-foreground block mb-1.5">Student Name</label>
                    <input
                      className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
                      placeholder="Enter full name"
                      value={studentName}
                      onChange={e => setStudentName(e.target.value)}
                      onKeyDown={e => e.key === "Enter" && generateId()}
                    />
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <label className="text-xs font-semibold text-muted-foreground block mb-1.5">Grade</label>
                    <div className="flex flex-wrap gap-2">
                      {GRADES.map(g => (
                        <button
                          key={g}
                          onClick={() => setGrade(g)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                            grade === g ? "bg-primary text-primary-foreground border-primary" : "bg-background border-border text-foreground hover:border-primary/50"
                          }`}
                        >
                          {g}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {createMutation.isError && (
                  <div className="text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-lg px-3 py-2">
                    {createMutation.error?.message ?? "Failed to create student card"}
                  </div>
                )}

                <button
                  onClick={generateId}
                  disabled={!studentName.trim() || createMutation.isPending}
                  className="flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2.5 rounded-lg text-sm font-semibold hover:opacity-90 disabled:opacity-40 transition-opacity"
                >
                  {createMutation.isPending ? (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="animate-spin">
                      <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
                    </svg>
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
                    </svg>
                  )}
                  {createMutation.isPending ? "Registering..." : "Generate & Register ID Card"}
                </button>
              </div>

              {generatedIds.length > 0 && (
                <div className="space-y-3">
                  <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
                    Registered this session ({generatedIds.length})
                  </h3>
                  {generatedIds.map(item => <StudentIDCard key={item.id} item={item} />)}
                </div>
              )}

              {generatedIds.length === 0 && (
                <div className="text-center py-16 text-muted-foreground">
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="mx-auto mb-3 opacity-40">
                    <rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/>
                  </svg>
                  <p className="text-sm">No student IDs registered yet</p>
                  <p className="text-xs mt-1">Fill in the form above to create and register your first card</p>
                </div>
              )}
            </>
          )}

          {/* ─── Vendor NFC Tab ─── */}
          {tab === "vendors" && (
            <>
              {vendorsLoading ? (
                <div className="text-center py-12 text-muted-foreground text-sm">Loading vendors from API...</div>
              ) : (
                <>
                  <NfcTestForm vendors={vendors} />
                  <div>
                    <h3 className="font-semibold text-foreground mb-3">
                      All Readers
                      <span className="ml-2 text-sm font-normal text-muted-foreground">({vendors.length} registered)</span>
                    </h3>
                    <div className="space-y-3">
                      {vendors.map(vendor => (
                        <VendorReaderCard
                          key={vendor.id}
                          vendor={vendor}
                          selectedId={expandedVendor}
                          onSelect={setExpandedVendor}
                        />
                      ))}
                    </div>
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
