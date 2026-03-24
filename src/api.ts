export const API_BASE_URL = 'http://127.0.0.1:8000';

function getAuthHeader() {
  const token = localStorage.getItem('auth_token');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
}

export interface Vendor {
  id: number;
  name: string;
  contact?: string;
  rating?: number;
}

export interface Product {
  id: number;
  name: string;
  sku: string;
  unit_price: number;
  stock_level: number;
}

export interface PurchaseOrderItem {
  product_id: number;
  quantity: number;
  unit_price: number;
  product_name?: string; // For UI display
}

export interface PurchaseOrder {
  id: number;
  reference_no: string;
  vendor_id: number;
  total_amount: number;
  status: string;
  created_at: string;
  items: PurchaseOrderItem[];
  vendor: Vendor;
}

export async function fetchVendors(): Promise<Vendor[]> {
  const response = await fetch(`${API_BASE_URL}/vendors/`, {
    headers: getAuthHeader(),
  });
  if (!response.ok) throw new Error('Failed to fetch vendors');
  return response.json();
}

export async function fetchProducts(): Promise<Product[]> {
  const response = await fetch(`${API_BASE_URL}/products/`, {
    headers: getAuthHeader(),
  });
  if (!response.ok) throw new Error('Failed to fetch products');
  return response.json();
}

export async function fetchPurchaseOrders(): Promise<PurchaseOrder[]> {
  const response = await fetch(`${API_BASE_URL}/purchase-orders/`, {
    headers: getAuthHeader(),
  });
  if (!response.ok) throw new Error('Failed to fetch purchase orders');
  return response.json();
}

export async function createPurchaseOrder(poData: {
  reference_no: string;
  vendor_id: number;
  items: { product_id: number; quantity: number; unit_price: number }[];
}): Promise<PurchaseOrder> {
  const response = await fetch(`${API_BASE_URL}/purchase-orders/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeader(),
    },
    body: JSON.stringify(poData),
  });
  if (!response.ok) throw new Error('Failed to create purchase order');
  return response.json();
}
