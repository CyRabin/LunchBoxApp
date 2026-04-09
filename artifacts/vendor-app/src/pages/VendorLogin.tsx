import { useLocation } from "wouter";
import { getVendors } from "@/store";

const vendors = getVendors();

export default function VendorLogin() {
  const [, navigate] = useLocation();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <div className="bg-primary text-primary-foreground px-6 py-8 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/20 mb-4">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 11l19-9-9 19-2-8-8-2z"/>
          </svg>
        </div>
        <h1 className="text-3xl font-bold">LunchBox</h1>
        <p className="text-white/70 mt-1 text-base">Vendor Dashboard</p>
      </div>

      {/* Vendor list */}
      <div className="flex-1 p-6 max-w-xl mx-auto w-full">
        <h2 className="text-lg font-semibold text-foreground mb-1">Select your stall</h2>
        <p className="text-sm text-muted-foreground mb-6">Tap to open your vendor dashboard</p>

        <div className="flex flex-col gap-3">
          {vendors.map((vendor) => (
            <button
              key={vendor.id}
              onClick={() => navigate(`/dashboard/${vendor.id}`)}
              className="flex items-center gap-4 bg-card border border-border rounded-xl p-5 hover:border-primary hover:bg-primary/5 transition-all text-left group"
            >
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
                vendor.status === "online" ? "bg-success/15" : "bg-destructive/10"
              }`}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={vendor.status === "online" ? "#22c55e" : "#ef4444"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12.55a11 11 0 0 1 14.08 0"/>
                  <path d="M1.42 9a16 16 0 0 1 21.16 0"/>
                  <path d="M8.53 16.11a6 6 0 0 1 6.95 0"/>
                  <circle cx="12" cy="20" r="1" fill="currentColor"/>
                </svg>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="font-semibold text-foreground text-base">{vendor.name}</span>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                    vendor.status === "online"
                      ? "bg-success/15 text-success"
                      : "bg-destructive/10 text-destructive"
                  }`}>
                    {vendor.status}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">{vendor.location} · {vendor.items.filter(i => i.available).length} items available</p>
              </div>

              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground group-hover:text-primary transition-colors">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
