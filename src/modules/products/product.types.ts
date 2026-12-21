export interface ProductRow {
  ProductID: number;
  ProductName: string;
  Barcode: string;
  SKU: string;
  PurchasePrice: number;
  SellingPrice: number;
  IsActive: boolean;
}

export interface Product {
  productId: number;
  productName: string;
  barcode: string;
  sku: string;
  purchasePrice: number;
  sellingPrice: number;
  isActive: boolean;
}

export interface ProductListOptions {
  page: number;
  limit: number;
  search?: string;
}

export interface ProductListResult {
  products: Product[];
  total: number;
}