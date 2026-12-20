export interface ProductRow {
  ProductID: number;
  ProductName: string;
  Barcode: string;
  SKU: string;
  SellingPrice: number;
  IsActive: boolean;
}

export interface Product {
  productId: number;
  productName: string;
  barcode: string;
  sku: string;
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