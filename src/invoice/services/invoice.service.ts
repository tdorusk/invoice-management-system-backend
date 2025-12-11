import { ApiError } from "../../utils/api-error";
import {
  CreateInvoiceDTO,
  UpdateInvoiceDTO,
  InvoiceQueryDTO,
} from "../dto/invoice.dto";
import { InvoiceRepository } from "../repositories/invoice.repository";
import { MailService } from "../../mail/mail service";

export class InvoiceService {
  private invoiceRepository: InvoiceRepository;
  private mailService: MailService;

  constructor() {
    this.invoiceRepository = new InvoiceRepository();
    this.mailService = new MailService();
  }

  async createInvoice(userId: number, data: CreateInvoiceDTO) {
    if (!data.clientId) {
      throw new ApiError("Client ID is required", 400);
    }

    if (!data.dueDate) {
      throw new ApiError("Due date is required", 400);
    }

    if (!data.items || data.items.length === 0) {
      throw new ApiError("At least one item is required", 400);
    }

    for (const item of data.items) {
      if (!item.description) {
        throw new ApiError("Item description is required", 400);
      }
      if (!item.quantity || item.quantity <= 0) {
        throw new ApiError("Item quantity must be greater than 0", 400);
      }
      if (!item.unitPrice || item.unitPrice <= 0) {
        throw new ApiError("Item unit price must be greater than 0", 400);
      }
    }

    try {
      const invoice = await this.invoiceRepository.create(userId, data);

      // Don't send email automatically - invoice stays in DRAFT status
      // User must click "Send" button to send invoice email

      return {
        message: "Invoice created successfully",
        invoice,
      };
    } catch (error) {
      throw error;
    }
  }

  private async sendInvoice(invoiceId: number, userId: number) {
    const invoice = await this.invoiceRepository.findById(invoiceId, userId);

    if (!invoice) {
      throw new ApiError("Invoice not found", 404);
    }

    const user = invoice.user;
    const client = invoice.client;

    const templateData = {
      invoiceNumber: invoice.invoiceNumber,
      issueDate: new Date(invoice.issueDate).toLocaleDateString("id-ID", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
      dueDate: new Date(invoice.dueDate).toLocaleDateString("id-ID", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
      status: invoice.status,
      company: {
        name: user.companyName || user.name || "InvoiMate",
        address: user.address || "-",
        city: user.city || "-",
        country: user.country || "-",
        email: user.email,
        phone: user.phoneNumber || "-",
      },
      client: {
        name: client.name,
        address: client.address || "-",
        city: client.city || "-",
        country: client.country || "-",
        email: client.email,
        phone: client.phoneNumber || "-",
      },
      items: invoice.items.map((item) => ({
        description: item.description,
        quantity: item.quantity,
        unitPrice: Number(item.unitPrice).toLocaleString("id-ID", {
          style: "currency",
          currency: "IDR",
        }),
        amount: Number(item.amount).toLocaleString("id-ID", {
          style: "currency",
          currency: "IDR",
        }),
      })),
      subtotal: Number(invoice.subtotal).toLocaleString("id-ID", {
        style: "currency",
        currency: "IDR",
      }),
      discount: Number(invoice.discount).toLocaleString("id-ID", {
        style: "currency",
        currency: "IDR",
      }),
      tax: Number(invoice.tax).toLocaleString("id-ID", {
        style: "currency",
        currency: "IDR",
      }),
      total: Number(invoice.total).toLocaleString("id-ID", {
        style: "currency",
        currency: "IDR",
      }),
      notes: invoice.notes || "",
      generatedDate: new Date().toLocaleDateString("id-ID", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
      companyName: user.companyName || user.name || "InvoiMate",
    };

    await this.mailService.sendMail(
      client.email,
      `Invoice ${invoice.invoiceNumber} - ${user.companyName || user.name || "InvoiMate"}`,
      "invoice",
      templateData
    );
  }

  async getAllInvoices(userId: number, query?: InvoiceQueryDTO) {
    const invoices = await this.invoiceRepository.findAll(userId, query);

    return {
      message: "Invoices retrieved successfully",
      invoices,
      count: invoices.length,
    };
  }

  async getInvoiceById(id: number, userId: number) {
    const invoice = await this.invoiceRepository.findById(id, userId);

    if (!invoice) {
      throw new ApiError("Invoice not found", 404);
    }

    return {
      message: "Invoice retrieved successfully",
      invoice,
    };
  }

  async updateInvoice(id: number, userId: number, data: UpdateInvoiceDTO) {
    if (data.items) {
      if (data.items.length === 0) {
        throw new ApiError("At least one item is required", 400);
      }

      for (const item of data.items) {
        if (!item.description) {
          throw new ApiError("Item description is required", 400);
        }
        if (!item.quantity || item.quantity <= 0) {
          throw new ApiError("Item quantity must be greater than 0", 400);
        }
        if (!item.unitPrice || item.unitPrice <= 0) {
          throw new ApiError("Item unit price must be greater than 0", 400);
        }
      }
    }

    // Map UNPAID to PENDING for backward compatibility
    if (data.paymentStatus === "UNPAID") {
      data.paymentStatus = "PENDING";
    }

    try {
      const invoice = await this.invoiceRepository.update(id, userId, data);

      return {
        message: "Invoice updated successfully",
        invoice,
      };
    } catch (error) {
      if (error instanceof Error && error.message === "Invoice not found") {
        throw new ApiError(error.message, 404);
      }
      throw error;
    }
  }

  async updatePaymentStatus(id: number, userId: number, paymentStatus: string) {
    // Validate payment status
    const validStatuses = ["PENDING", "PAID", "OVERDUE"];
    if (!validStatuses.includes(paymentStatus)) {
      throw new ApiError("Invalid payment status. Must be PENDING, PAID, or OVERDUE", 400);
    }

    try {
      const invoice = await this.invoiceRepository.updatePaymentStatus(id, userId, paymentStatus);

      return {
        message: "Payment status updated successfully",
        invoice,
      };
    } catch (error) {
      if (error instanceof Error && error.message === "Invoice not found") {
        throw new ApiError(error.message, 404);
      }
      throw error;
    }
  }

  async sendInvoiceEmail(id: number, userId: number) {
    try {
      // Send the invoice email
      await this.sendInvoice(id, userId);

      // Update invoice status to SENT
      const invoice = await this.invoiceRepository.updateStatus(id, userId, "SENT");

      return {
        message: "Invoice sent successfully",
        invoice,
      };
    } catch (error) {
      if (error instanceof Error && error.message === "Invoice not found") {
        throw new ApiError(error.message, 404);
      }
      throw error;
    }
  }

  async deleteInvoice(id: number, userId: number) {
    try {
      await this.invoiceRepository.delete(id, userId);

      return {
        message: "Invoice deleted successfully",
      };
    } catch (error) {
      if (error instanceof Error && error.message === "Invoice not found") {
        throw new ApiError(error.message, 404);
      }
      throw error;
    }
  }

  async getInvoiceStats(userId: number) {
    const stats = await this.invoiceRepository.getStats(userId);

    return {
      message: "Invoice statistics retrieved successfully",
      stats,
    };
  }
}
