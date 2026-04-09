export type MenuItem = {
  id: string;
  name: string;
  price: number;
  category: string;
  available: boolean;
};

export type SaleRecord = {
  id: string;
  vendorId: string;
  itemId: string;
  itemName: string;
  price: number;
  quantity: number;
  total: number;
  timestamp: string;
};

export type Vendor = {
  id: string;
  name: string;
  location: string;
  status: "online" | "offline";
  items: MenuItem[];
};

const DEFAULT_VENDORS: Vendor[] = [
  {
    id: "vendor-001",
    name: "Main Cafeteria",
    location: "Block A",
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
    id: "vendor-002",
    name: "Snack Bar",
    location: "Block B",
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
    id: "vendor-003",
    name: "Drinks Kiosk",
    location: "Field",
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
    id: "vendor-004",
    name: "Dessert Corner",
    location: "Block C",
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
    id: "vendor-005",
    name: "Bakery",
    location: "Entrance",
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

function generateSeedSales(vendors: Vendor[]): SaleRecord[] {
  const sales: SaleRecord[] = [];
  const now = new Date();

  vendors.forEach((vendor) => {
    const availableItems = vendor.items.filter((i) => i.available);
    // Generate 7 days of sales
    for (let d = 0; d < 7; d++) {
      const date = new Date(now);
      date.setDate(now.getDate() - d);

      const txCount = Math.floor(Math.random() * 20) + 10;
      for (let t = 0; t < txCount; t++) {
        const item = availableItems[Math.floor(Math.random() * availableItems.length)];
        if (!item) continue;
        const qty = Math.floor(Math.random() * 3) + 1;
        const ts = new Date(date);
        ts.setHours(7 + Math.floor(Math.random() * 8), Math.floor(Math.random() * 60));
        sales.push({
          id: `sale-${vendor.id}-${d}-${t}`,
          vendorId: vendor.id,
          itemId: item.id,
          itemName: item.name,
          price: item.price,
          quantity: qty,
          total: parseFloat((item.price * qty).toFixed(2)),
          timestamp: ts.toISOString(),
        });
      }
    }
  });

  return sales;
}

const VENDORS_KEY = "@lunchbox:vendors";
const SALES_KEY = "@lunchbox:vendor_sales";

export function getVendors(): Vendor[] {
  const stored = localStorage.getItem(VENDORS_KEY);
  if (stored) return JSON.parse(stored) as Vendor[];
  localStorage.setItem(VENDORS_KEY, JSON.stringify(DEFAULT_VENDORS));
  return DEFAULT_VENDORS;
}

export function saveVendors(vendors: Vendor[]): void {
  localStorage.setItem(VENDORS_KEY, JSON.stringify(vendors));
}

export function getSales(): SaleRecord[] {
  const stored = localStorage.getItem(SALES_KEY);
  if (stored) return JSON.parse(stored) as SaleRecord[];
  const seed = generateSeedSales(DEFAULT_VENDORS);
  localStorage.setItem(SALES_KEY, JSON.stringify(seed));
  return seed;
}

export function addSale(sale: SaleRecord): void {
  const sales = getSales();
  sales.unshift(sale);
  localStorage.setItem(SALES_KEY, JSON.stringify(sales));
}

export function toDateStr(d: Date): string {
  return d.toISOString().split("T")[0];
}

export function todayStr(): string {
  return toDateStr(new Date());
}
