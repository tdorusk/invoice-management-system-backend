import { PrismaService } from "../../modules/prisma/prisma.service";
import {
  CreateClientDTO,
  UpdateClientDTO,
  ClientQueryDTO,
} from "../dto/client.dto";

export class ClientRepository {
  private prisma: PrismaService;

  constructor() {
    this.prisma = new PrismaService();
  }

  async generateClientNumber(): Promise<string> {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");

    const lastClient = await this.prisma.client.findFirst({
      where: {
        clientNumber: {
          startsWith: `CLI-${year}${month}`,
        },
      },
      orderBy: {
        clientNumber: "desc",
      },
    });

    let sequence = 1;
    if (lastClient) {
      const lastSequence = parseInt(lastClient.clientNumber.split("-")[2]);
      sequence = lastSequence + 1;
    }

    return `CLI-${year}${month}-${String(sequence).padStart(4, "0")}`;
  }

  async create(data: CreateClientDTO, userId: number) {
    const existingClient = await this.prisma.client.findUnique({
      where: { email: data.email },
    });

    if (existingClient) {
      throw new Error("Client with this email already exists");
    }

    const clientNumber = await this.generateClientNumber();

    return this.prisma.client.create({
      data: {
        clientNumber,
        userId,
        name: data.name,
        email: data.email,
        phoneNumber: data.phoneNumber,
        address: data.address,
        city: data.city,
        country: data.country,
        postalCode: data.postalCode,
      },
    });
  }

  async findAll(userId: number, query?: ClientQueryDTO) {
    const where: any = { userId };

    // Filters
    if (query?.city) {
      where.city = query.city;
    }

    if (query?.country) {
      where.country = query.country;
    }

    if (query?.search) {
      where.OR = [
        { name: { contains: query.search, mode: "insensitive" } },
        { email: { contains: query.search, mode: "insensitive" } },
        { phoneNumber: { contains: query.search, mode: "insensitive" } },
        { clientNumber: { contains: query.search, mode: "insensitive" } },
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

    return this.prisma.client.findMany({
      where,
      take,
      skip,
      orderBy,
    });
  }

  async findById(id: number) {
    return this.prisma.client.findUnique({
      where: { id },
      include: {
        invoices: {
          select: {
            id: true,
            invoiceNumber: true,
            total: true,
            status: true,
            dueDate: true,
          },
        },
      },
    });
  }

  async findByEmail(email: string) {
    return this.prisma.client.findUnique({
      where: { email },
    });
  }

  async update(id: number, data: UpdateClientDTO) {
    const client = await this.prisma.client.findUnique({
      where: { id },
    });

    if (!client) {
      throw new Error("Client not found");
    }

    if (data.email && data.email !== client.email) {
      const existingClient = await this.prisma.client.findUnique({
        where: { email: data.email },
      });

      if (existingClient) {
        throw new Error("Client with this email already exists");
      }
    }

    return this.prisma.client.update({
      where: { id },
      data,
    });
  }

  async delete(id: number) {
    const client = await this.prisma.client.findUnique({
      where: { id },
    });

    if (!client) {
      throw new Error("Client not found");
    }

    return this.prisma.client.delete({
      where: { id },
    });
  }
}
