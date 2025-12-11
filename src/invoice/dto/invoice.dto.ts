export interface InvoiceItemDTO {
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface CreateInvoiceDTO {
  clientId: number;
  dueDate: string;
  items: InvoiceItemDTO[];
  tax?: number;
  discount?: number;
  notes?: string;
}

export interface UpdateInvoiceDTO {
  clientId?: number;
  dueDate?: string;
  items?: InvoiceItemDTO[];
  tax?: number;
  discount?: number;
  status?: string;
  paymentMethod?: string;
  paymentStatus?: string;
  paymentDate?: string;
  notes?: string;
}

export interface InvoiceItemResponseDTO {
  id: number;
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
}

export interface InvoiceResponseDTO {
  id: number;
  invoiceNumber: string;
  userId: number;
  clientId: number;
  client?: {
    id: number;
    name: string;
    email: string;
  };
  issueDate: Date;
  dueDate: Date;
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  status: string;
  paymentMethod?: string | null;
  paymentStatus: string;
  paymentDate?: Date | null;
  notes?: string | null;
  items: InvoiceItemResponseDTO[];
  createdAt: Date;
  updatedAt: Date;
}

export interface InvoiceFilterDTO {
  search?: string;
  status?: string;
  paymentStatus?: string;
  clientId?: number;
  startDate?: string;
  endDate?: string;
}

export interface InvoiceQueryDTO extends InvoiceFilterDTO {
  take?: number;
  page?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}
