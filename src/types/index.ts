export interface InventoryItem {
  id: string;
  name: string;
  price: number;
  stock: number;
}

export interface BillItem {
  itemId: string;
  name: string;
  price: number;
  quantity: number;
}
