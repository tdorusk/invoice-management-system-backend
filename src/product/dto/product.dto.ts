export interface CreateProductDTO {
  name: string;
  description?: string;
  price: number;
  unit?: string;
  sku?: string;
  category?: string;
  quantity?: number;
}

export interface UpdateProductDTO {
  name?: string;
  description?: string;
  price?: number;
  unit?: string;
  sku?: string;
  category?: string;
  quantity?: number;
  isActive?: boolean;
}

export interface ProductResponseDTO {
  id: number;
  name: string;
  description?: string | null;
  price: number;
  unit?: string | null;
  sku?: string | null;
  category?: string | null;
  quantity: number;
  isActive: boolean;
  userId: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProductFilterDTO {
  category?: string;
  isActive?: boolean;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
}

export interface ProductQueryDTO extends ProductFilterDTO {
  take?: number;
  page?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}
