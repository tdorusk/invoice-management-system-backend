export interface CreateClientDTO {
  name: string;
  email: string;
  phoneNumber?: string;
  address?: string;
  city?: string;
  country?: string;
  postalCode?: string;
}

export interface UpdateClientDTO {
  name?: string;
  email?: string;
  phoneNumber?: string;
  address?: string;
  city?: string;
  country?: string;
  postalCode?: string;
}

export interface ClientResponseDTO {
  id: number;
  clientNumber: string;
  userId: number;
  name: string;
  email: string;
  phoneNumber?: string | null;
  address?: string | null;
  city?: string | null;
  country?: string | null;
  postalCode?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ClientFilterDTO {
  search?: string;
  city?: string;
  country?: string;
}

export interface ClientQueryDTO extends ClientFilterDTO {
  take?: number;
  page?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}
