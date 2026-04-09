import { useState, useEffect, useCallback } from "react";
import { useLocation, useRoute } from "wouter";
import { getVendors, getSales, saveVendors, todayStr, toDateStr, type Vendor, type MenuItem, type SaleRecord } from "@/store";

const TABS = ["Overview", "Menu", "Sales"] as const;
type Tab = typeof TABS[number];

const PRESET_CATEGORIES = ["Mains", "Snacks", "Drinks", "Sides", "Bakery", "Pastry", "Savory", "Bread", "Fresh Juice", "Hot & Cold", "Bottled", "Ice Cream", "Traditional", "Cakes"];

function groupByCategory(items: MenuItem[]) {
  return items.reduce<Record<string, MenuItem[]>>((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {});
}

function getDailySummary(sales: SaleRecord[], vendorId: string, dateStr: string) {
  const day = sales.filter(s => s.vendorId === vendorId && s.timestamp.startsWith(dateStr));
  const revenue = day.reduce((s, r) => s + r.total, 0);
  const transactions = day.length;
  const itemMap: Record<string, { name: string; qty: number; revenue: number }> = {};
  day.forEach(r => {
    if (!itemMap[r.itemId]) itemMap[r.itemId] = { name: r.itemName, qty: 0, revenue: 0 };
    itemMap[r.itemId].qty += r.quantity;
    itemMap[r.itemId].revenue += r.total;
  });
  return { revenue, transactions, itemMap };
}

export default function VendorDashboard() {
  const [, navigate] = useLocation();
  const [, params] = useRoute("/dashboard/:vendorId");
  const vendorId = params?.vendorId ?? "";

  const [vendors, setVendors] = useState<Vendor[]>(getVendors);
  const [sales] = useState<SaleRecord[]>(getSales);
  const [activeTab, setActiveTab] = useState<Tab>("Overview");
  const [selectedDate, setSelectedDate] = useState<string>(todayStr());
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [newItem, setNewItem] = useState<Omit<MenuItem, "id">>({ name: "", price: 0, category: "Mains", available: true });
  const [customCategory, setCustomCategory] = useState("");

  const vendor = vendors.find(v => v.id === vendorId);

  useEffect(() => {
    if (!vendor) navigate("/");
  }, [vendor, navigate]);

  const saveAndUpdate = useCallback((updated: Vendor[]) => {
    setVendors(updated);
    saveVendors(updated);
  }, []);

  const updateVendor = useCallback((patch: Partial<Vendor>) => {
    saveAndUpdate(vendors.map(v => v.id === vendorId ? { ...v, ...patch } : v));
  }, [vendors, vendorId, saveAndUpdate]);

  if (!vendor) return null;

  const todayData = getDailySummary(sales, vendorId, todayStr());
  const selectedData = getDailySummary(sales, vendorId, selectedDate);

  const toggleItem = (itemId: string) => {
    updateVendor({ items: vendor.items.map(i => i.id === itemId ? { ...i, available: !i.available } : i) });
  };

  const deleteItem = (itemId: string) => {
    updateVendor({ items: vendor.items.filter(i => i.id !== itemId) });
  };

  const saveEdit = () => {
    if (!editingItem) return;
    updateVendor({ items: vendor.items.map(i => i.id === editingItem.id ? editingItem : i) });
    setEditingItem(null);
  };

  const addItem = () => {
    if (!newItem.name.trim()) return;
    const cat = newItem.category === "__custom__" ? (customCategory.trim() || "Other") : newItem.category;
    const item: MenuItem = { ...newItem, category: cat, id: `item-${Date.now()}` };
    updateVendor({ items: [...vendor.items, item] });
    setIsAdding(false);
    setNewItem({ name: "", price: 0, category: "Mains", available: true });
    setCustomCategory("");
  };

  const grouped = groupByCategory(vendor.items);

  const past7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    return toDateStr(d);
  });

  // Sales by item for selected date
  const salesItems = Object.entries(selectedData.itemMap)
    .sort((a, b) => b[1].revenue - a[1].revenue);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top bar */}
      <div className="bg-primary text-primary-foreground px-5 py-4 flex items-center gap-4">
        <button onClick={() => navigate("/")} className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center hover:bg-white/25 transition-colors">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5M12 5l-7 7 7 7"/>
          </svg>
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold truncate">{vendor.name}</h1>
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
              vendor.status === "online" ? "bg-white/20 text-white" : "bg-white/10 text-white/60"
            }`}>{vendor.status}</span>
          </div>
          <p className="text-white/60 text-sm">{vendor.location}</p>
        </div>
        <div className="text-right">
          <p className="text-white/60 text-xs">Today's revenue</p>
          <p className="text-xl font-bold">${todayData.revenue.toFixed(2)}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex bg-card border-b border-border">
        {TABS.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-3.5 text-sm font-semibold transition-colors border-b-2 ${
              activeTab === tab
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-auto p-5 max-w-3xl mx-auto w-full">

        {/* ——— OVERVIEW ——— */}
        {activeTab === "Overview" && (
          <div className="space-y-5">
            {/* Stats row */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: "Revenue", value: `$${todayData.revenue.toFixed(2)}`, color: "text-primary" },
                { label: "Transactions", value: todayData.transactions, color: "text-foreground" },
                { label: "Items Available", value: vendor.items.filter(i => i.available).length, color: "text-success" },
              ].map(s => (
                <div key={s.label} className="bg-card border border-border rounded-xl p-4 text-center">
                  <p className="text-xs text-muted-foreground mb-1">{s.label}</p>
                  <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                </div>
              ))}
            </div>

            {/* Top sellers today */}
            <div className="bg-card border border-border rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-border">
                <h2 className="font-semibold text-foreground">Top Sellers Today</h2>
                <p className="text-xs text-muted-foreground mt-0.5">{new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</p>
              </div>
              {Object.keys(todayData.itemMap).length === 0 ? (
                <div className="py-10 text-center text-muted-foreground text-sm">No sales recorded today yet</div>
              ) : (
                <div className="divide-y divide-border">
                  {Object.entries(todayData.itemMap)
                    .sort((a, b) => b[1].qty - a[1].qty)
                    .slice(0, 6)
                    .map(([, item], idx) => (
                      <div key={item.name} className="flex items-center px-5 py-3 gap-3">
                        <span className="w-7 h-7 rounded-full bg-muted text-muted-foreground text-xs font-bold flex items-center justify-center">
                          {idx + 1}
                        </span>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-foreground text-sm">{item.name}</p>
                          <p className="text-xs text-muted-foreground">{item.qty} sold</p>
                        </div>
                        <span className="font-semibold text-primary text-sm">${item.revenue.toFixed(2)}</span>
                      </div>
                    ))}
                </div>
              )}
            </div>

            {/* 7-day revenue chart (bars) */}
            <div className="bg-card border border-border rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-border">
                <h2 className="font-semibold text-foreground">Past 7 Days</h2>
              </div>
              <div className="p-5">
                <div className="flex items-end gap-2 h-36">
                  {past7Days.slice().reverse().map(d => {
                    const summary = getDailySummary(sales, vendorId, d);
                    const maxRev = Math.max(...past7Days.map(dd => getDailySummary(sales, vendorId, dd).revenue), 1);
                    const pct = (summary.revenue / maxRev) * 100;
                    const isToday = d === todayStr();
                    return (
                      <div key={d} className="flex-1 flex flex-col items-center gap-1">
                        <span className="text-xs font-semibold text-muted-foreground">${summary.revenue.toFixed(0)}</span>
                        <div className="w-full flex items-end" style={{ height: "80px" }}>
                          <div
                            className={`w-full rounded-t-md transition-all ${isToday ? "bg-primary" : "bg-primary/30"}`}
                            style={{ height: `${Math.max(pct, 5)}%` }}
                          />
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {isToday ? "Today" : new Date(d + "T12:00:00").toLocaleDateString("en-US", { weekday: "short" })}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ——— MENU ——— */}
        {activeTab === "Menu" && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-semibold text-foreground">Menu Items</h2>
                <p className="text-xs text-muted-foreground mt-0.5">{vendor.items.filter(i => i.available).length} of {vendor.items.length} available</p>
              </div>
              <button
                onClick={() => setIsAdding(true)}
                className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
                </svg>
                Add Item
              </button>
            </div>

            {/* Add item form */}
            {isAdding && (
              <div className="bg-card border border-primary/30 rounded-xl p-5 space-y-3">
                <h3 className="font-semibold text-foreground">New Item</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="col-span-2">
                    <label className="text-xs font-semibold text-muted-foreground block mb-1">Name</label>
                    <input
                      className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
                      placeholder="Item name"
                      value={newItem.name}
                      onChange={e => setNewItem(n => ({ ...n, name: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground block mb-1">Price ($)</label>
                    <input
                      className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
                      type="number"
                      step="0.10"
                      min="0"
                      placeholder="0.00"
                      value={newItem.price || ""}
                      onChange={e => setNewItem(n => ({ ...n, price: parseFloat(e.target.value) || 0 }))}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground block mb-1">Category</label>
                    <select
                      className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
                      value={newItem.category}
                      onChange={e => setNewItem(n => ({ ...n, category: e.target.value }))}
                    >
                      {PRESET_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                      <option value="__custom__">+ Custom...</option>
                    </select>
                  </div>
                  {newItem.category === "__custom__" && (
                    <div className="col-span-2">
                      <label className="text-xs font-semibold text-muted-foreground block mb-1">Custom Category</label>
                      <input
                        className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
                        placeholder="Category name"
                        value={customCategory}
                        onChange={e => setCustomCategory(e.target.value)}
                      />
                    </div>
                  )}
                  <div className="col-span-2 flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="available-new"
                      checked={newItem.available}
                      onChange={e => setNewItem(n => ({ ...n, available: e.target.checked }))}
                      className="accent-primary w-4 h-4"
                    />
                    <label htmlFor="available-new" className="text-sm text-foreground">Available now</label>
                  </div>
                </div>
                <div className="flex gap-2 pt-1">
                  <button onClick={addItem} className="flex-1 bg-primary text-primary-foreground rounded-lg py-2 text-sm font-semibold hover:opacity-90 transition-opacity">
                    Add Item
                  </button>
                  <button onClick={() => setIsAdding(false)} className="flex-1 border border-border rounded-lg py-2 text-sm font-semibold text-muted-foreground hover:bg-muted transition-colors">
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Items by category */}
            {Object.entries(grouped).map(([cat, items]) => (
              <div key={cat} className="bg-card border border-border rounded-xl overflow-hidden">
                <div className="px-5 py-3 bg-muted/50 border-b border-border">
                  <span className="text-xs font-bold text-muted-foreground uppercase tracking-wide">{cat}</span>
                  <span className="ml-2 text-xs text-muted-foreground">({items.filter(i => i.available).length}/{items.length} available)</span>
                </div>
                <div className="divide-y divide-border">
                  {items.map(item => (
                    <div key={item.id}>
                      {editingItem?.id === item.id ? (
                        <div className="p-4 space-y-3 bg-primary/5">
                          <div className="grid grid-cols-2 gap-3">
                            <div className="col-span-2">
                              <label className="text-xs font-semibold text-muted-foreground block mb-1">Name</label>
                              <input
                                className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
                                value={editingItem.name}
                                onChange={e => setEditingItem(ei => ei ? { ...ei, name: e.target.value } : ei)}
                              />
                            </div>
                            <div>
                              <label className="text-xs font-semibold text-muted-foreground block mb-1">Price ($)</label>
                              <input
                                className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
                                type="number"
                                step="0.10"
                                min="0"
                                value={editingItem.price}
                                onChange={e => setEditingItem(ei => ei ? { ...ei, price: parseFloat(e.target.value) || 0 } : ei)}
                              />
                            </div>
                            <div>
                              <label className="text-xs font-semibold text-muted-foreground block mb-1">Category</label>
                              <select
                                className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
                                value={editingItem.category}
                                onChange={e => setEditingItem(ei => ei ? { ...ei, category: e.target.value } : ei)}
                              >
                                {PRESET_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                              </select>
                            </div>
                            <div className="col-span-2 flex items-center gap-2">
                              <input
                                type="checkbox"
                                id={`avail-${item.id}`}
                                checked={editingItem.available}
                                onChange={e => setEditingItem(ei => ei ? { ...ei, available: e.target.checked } : ei)}
                                className="accent-primary w-4 h-4"
                              />
                              <label htmlFor={`avail-${item.id}`} className="text-sm text-foreground">Available now</label>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <button onClick={saveEdit} className="flex-1 bg-primary text-primary-foreground rounded-lg py-2 text-sm font-semibold hover:opacity-90 transition-opacity">Save</button>
                            <button onClick={() => setEditingItem(null)} className="flex-1 border border-border rounded-lg py-2 text-sm font-semibold text-muted-foreground hover:bg-muted transition-colors">Cancel</button>
                          </div>
                        </div>
                      ) : (
                        <div className={`flex items-center px-5 py-3.5 gap-3 ${!item.available ? "opacity-50" : ""}`}>
                          <button
                            onClick={() => toggleItem(item.id)}
                            className={`w-10 h-6 rounded-full transition-colors flex-shrink-0 relative ${item.available ? "bg-success" : "bg-border"}`}
                          >
                            <span className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${item.available ? "left-5" : "left-1"}`} />
                          </button>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-foreground text-sm">{item.name}</p>
                            {!item.available && <span className="text-xs text-destructive font-medium">Unavailable</span>}
                          </div>
                          <span className="font-bold text-primary text-sm">${item.price.toFixed(2)}</span>
                          <button onClick={() => setEditingItem(item)} className="w-8 h-8 rounded-lg hover:bg-muted flex items-center justify-center transition-colors text-muted-foreground hover:text-foreground">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                            </svg>
                          </button>
                          <button onClick={() => deleteItem(item.id)} className="w-8 h-8 rounded-lg hover:bg-destructive/10 flex items-center justify-center transition-colors text-muted-foreground hover:text-destructive">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/>
                            </svg>
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ——— SALES ——— */}
        {activeTab === "Sales" && (
          <div className="space-y-5">
            {/* Date selector */}
            <div>
              <h2 className="font-semibold text-foreground mb-3">Select Date</h2>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {past7Days.map(d => {
                  const isToday = d === todayStr();
                  const isSelected = d === selectedDate;
                  const label = isToday ? "Today" : new Date(d + "T12:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
                  return (
                    <button
                      key={d}
                      onClick={() => setSelectedDate(d)}
                      className={`flex-shrink-0 px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                        isSelected ? "bg-primary text-primary-foreground" : "bg-card border border-border text-muted-foreground hover:border-primary hover:text-foreground"
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Summary stats */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-card border border-border rounded-xl p-4">
                <p className="text-xs text-muted-foreground mb-1">Total Revenue</p>
                <p className="text-2xl font-bold text-primary">${selectedData.revenue.toFixed(2)}</p>
              </div>
              <div className="bg-card border border-border rounded-xl p-4">
                <p className="text-xs text-muted-foreground mb-1">Transactions</p>
                <p className="text-2xl font-bold text-foreground">{selectedData.transactions}</p>
              </div>
            </div>

            {/* Item breakdown table */}
            <div className="bg-card border border-border rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-border flex items-center justify-between">
                <h2 className="font-semibold text-foreground">Item Breakdown</h2>
                <span className="text-xs text-muted-foreground">
                  {new Date(selectedDate + "T12:00:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
                </span>
              </div>
              {salesItems.length === 0 ? (
                <div className="py-12 text-center text-muted-foreground text-sm">No sales data for this date</div>
              ) : (
                <>
                  <div className="grid grid-cols-4 px-5 py-2 bg-muted/50 text-xs font-semibold text-muted-foreground uppercase tracking-wide border-b border-border">
                    <div className="col-span-2">Item</div>
                    <div className="text-center">Qty Sold</div>
                    <div className="text-right">Revenue</div>
                  </div>
                  <div className="divide-y divide-border">
                    {salesItems.map(([, item], idx) => (
                      <div key={item.name} className="grid grid-cols-4 px-5 py-3.5 items-center">
                        <div className="col-span-2 flex items-center gap-2">
                          <span className="w-5 h-5 rounded-full bg-muted text-muted-foreground text-xs font-bold flex items-center justify-center flex-shrink-0">
                            {idx + 1}
                          </span>
                          <span className="text-sm font-medium text-foreground truncate">{item.name}</span>
                        </div>
                        <div className="text-center">
                          <span className="inline-flex items-center justify-center bg-primary/10 text-primary text-sm font-bold px-2.5 py-0.5 rounded-full">
                            {item.qty}
                          </span>
                        </div>
                        <div className="text-right text-sm font-bold text-primary">${item.revenue.toFixed(2)}</div>
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-4 px-5 py-3 bg-muted/60 border-t border-border">
                    <div className="col-span-2 text-sm font-bold text-foreground">Total</div>
                    <div className="text-center text-sm font-bold text-foreground">
                      {salesItems.reduce((s, [, i]) => s + i.qty, 0)}
                    </div>
                    <div className="text-right text-sm font-bold text-primary">
                      ${selectedData.revenue.toFixed(2)}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
