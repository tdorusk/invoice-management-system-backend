import { PrismaService } from "../../modules/prisma/prisma.service";
import {
  CreateInvoiceDTO,
  UpdateInvoiceDTO,
  InvoiceQueryDTO,
} from "../dto/invoice.dto";

export class InvoiceRepository {
  private prisma: PrismaService;

  constructor() {
    this.prisma = new PrismaService();
  }

  async generateInvoiceNumber(): Promise<string> {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");

    const lastInvoice = await this.prisma.invoice.findFirst({
      where: {
        invoiceNumber: {
          startsWith: `INV-${year}${month}`,
        },
      },
      orderBy: {
        invoiceNumber: "desc",
      },
    });

    let sequence = 1;
    if (lastInvoice) {
      const lastSequence = parseInt(lastInvoice.invoiceNumber.split("-")[2]);
      sequence = lastSequence + 1;
    }

    return `INV-${year}${month}-${String(sequence).padStart(4, "0")}`;
  }

  async create(userId: number, data: CreateInvoiceDTO) {
    const invoiceNumber = await this.generateInvoiceNumber();

    const subtotal = data.items.reduce((sum, item) => {
      return sum + item.quantity * item.unitPrice;
    }, 0);

    const tax = data.tax || 0;
    const discount = data.discount || 0;
    const total = subtotal + tax - discount;

    // Explicitly create only the allowed fields
    const invoiceData: any = {
      invoiceNumber,
      userId,
      clientId: data.clientId,
      dueDate: new Date(data.dueDate),
      subtotal,
      tax,
      discount,
      total,
      items: {
        create: data.items.map((item) => ({
          description: item.description,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          amount: item.quantity * item.unitPrice,
        })),
      },
    };

    // Only add notes if provided
    if (data.notes) {
      invoiceData.notes = data.notes;
    }

    return this.prisma.invoice.create({
      data: invoiceData,
      include: {
        client: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        items: true,
      },
    });
  }

  async findAll(userId: number, query?: InvoiceQueryDTO) {
    const where: any = { userId };

    // Filters
    if (query?.status) {
      where.status = query.status;
    }

    if (query?.paymentStatus) {
      where.paymentStatus = query.paymentStatus;
    }

    if (query?.clientId) {
      where.clientId = query.clientId;
    }

    if (query?.startDate || query?.endDate) {
      where.dueDate = {};
      if (query.startDate) {
        where.dueDate.gte = new Date(query.startDate);
      }
      if (query.endDate) {
        where.dueDate.lte = new Date(query.endDate);
      }
    }

    if (query?.search) {
      where.OR = [
        { invoiceNumber: { contains: query.search, mode: "insensitive" } },
        { client: { name: { contains: query.search, mode: "insensitive" } } },
        { notes: { contains: query.search, mode: "insensitive" } },
      ];
    }

    // Pagination & Sorting
    const take = query?.take || 10;
    const page = query?.page || 1;
    const skip = (page - 1) * take;

    const orderBy: any = {};
    if (query?.sortBy) {
      orderBy[query.sortBy] = query.sortOrder || 'asc';
    } else {
      orderBy.createdAt = 'desc';
    }

    return this.prisma.invoice.findMany({
      where,
      include: {
        client: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        items: true,
      },
      take,
      skip,
      orderBy,
    });
  }

  async findById(id: number, userId: number) {
    return this.prisma.invoice.findFirst({
      where: {
        id,
        userId,
      },
      include: {
        client: true,
        items: true,
        user: true,
      },
    });
  }

  async update(id: number, userId: number, data: UpdateInvoiceDTO) {
    const invoice = await this.prisma.invoice.findFirst({
      where: { id, userId },
      include: { items: true },
    });

    if (!invoice) {
      throw new Error("Invoice not found");
    }

    let updateData: any = {};

    if (data.clientId !== undefined) {
      updateData.clientId = data.clientId;
    }

    if (data.dueDate) {
      updateData.dueDate = new Date(data.dueDate);
    }

    if (data.tax !== undefined) {
      updateData.tax = data.tax;
    }

    if (data.discount !== undefined) {
      updateData.discount = data.discount;
    }

    if (data.status) {
      updateData.status = data.status;
    }

    if (data.paymentMethod) {
      updateData.paymentMethod = data.paymentMethod;
    }

    if (data.paymentStatus) {
      updateData.paymentStatus = data.paymentStatus;
    }

    if (data.paymentDate) {
      updateData.paymentDate = new Date(data.paymentDate);
    }

    if (data.notes !== undefined) {
      updateData.notes = data.notes;
    }

    if (data.items) {
      await this.prisma.invoiceItem.deleteMany({
        where: { invoiceId: id },
      });

      const subtotal = data.items.reduce((sum, item) => {
        return sum + item.quantity * item.unitPrice;
      }, 0);

      const tax = data.tax ?? (typeof invoice.tax === 'number' ? invoice.tax : Number(invoice.tax));
      const discount = data.discount ?? (typeof invoice.discount === 'number' ? invoice.discount : Number(invoice.discount));
      const total = subtotal + tax - discount;

      updateData.subtotal = subtotal;
      updateData.total = total;

      updateData.items = {
        create: data.items.map((item) => ({
          description: item.description,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          amount: item.quantity * item.unitPrice,
        })),
      };
    } else if (data.tax !== undefined || data.discount !== undefined) {
      const subtotal = invoice.items.reduce((sum, item) => {
        const qty = typeof item.quantity === 'number' ? item.quantity : Number(item.quantity);
        const price = typeof item.unitPrice === 'number' ? item.unitPrice : Number(item.unitPrice);
        return sum + qty * price;
      }, 0);

      const tax = data.tax ?? (typeof invoice.tax === 'number' ? invoice.tax : Number(invoice.tax));
      const discount = data.discount ?? (typeof invoice.discount === 'number' ? invoice.discount : Number(invoice.discount));
      const total = subtotal + tax - discount;

      updateData.total = total;
    }

    return this.prisma.invoice.update({
      where: { id },
      data: updateData,
      include: {
        client: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        items: true,
      },
    });
  }

  async updatePaymentStatus(id: number, userId: number, paymentStatus: string) {
    const invoice = await this.prisma.invoice.findFirst({
      where: { id, userId },
    });

    if (!invoice) {
      throw new Error("Invoice not found");
    }

    return this.prisma.invoice.update({
      where: { id },
      data: {
        paymentStatus: paymentStatus as any,
        paymentDate: paymentStatus === "PAID" ? new Date() : null,
      },
      include: {
        client: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        items: true,
      },
    });
  }

  async updateStatus(id: number, userId: number, status: string) {
    const invoice = await this.prisma.invoice.findFirst({
      where: { id, userId },
    });

    if (!invoice) {
      throw new Error("Invoice not found");
    }

    return this.prisma.invoice.update({
      where: { id },
      data: {
        status: status as any,
      },
      include: {
        client: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        items: true,
      },
    });
  }

  async delete(id: number, userId: number) {
    const invoice = await this.prisma.invoice.findFirst({
      where: { id, userId },
    });

    if (!invoice) {
      throw new Error("Invoice not found");
    }

    return this.prisma.invoice.delete({
      where: { id },
    });
  }

  async getStats(userId: number) {
    const totalInvoices = await this.prisma.invoice.count({
      where: { userId },
    });

    const paidInvoices = await this.prisma.invoice.count({
      where: {
        userId,
        paymentStatus: "PAID",
      },
    });

    const unpaidInvoices = await this.prisma.invoice.count({
      where: {
        userId,
        paymentStatus: "PENDING",
      },
    });

    const totalRevenue = await this.prisma.invoice.aggregate({
      where: {
        userId,
        paymentStatus: "PAID",
      },
      _sum: {
        total: true,
      },
    });

    const pendingRevenue = await this.prisma.invoice.aggregate({
      where: {
        userId,
        paymentStatus: {
          in: ["PENDING"],
        },
      },
      _sum: {
        total: true,
      },
    });

    return {
      totalInvoices,
      paidInvoices,
      unpaidInvoices,
      totalRevenue: totalRevenue._sum.total || 0,
      pendingRevenue: pendingRevenue._sum.total || 0,
    };
  }
}
