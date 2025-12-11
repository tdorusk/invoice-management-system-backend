import { PrismaService } from "../../modules/prisma/prisma.service";
import {
  CreateProductDTO,
  UpdateProductDTO,
  ProductQueryDTO,
} from "../dto/product.dto";

export class ProductRepository {
  private prisma: PrismaService;

  constructor() {
    this.prisma = new PrismaService();
  }

  async create(data: CreateProductDTO, userId: number) {
    // Check if SKU already exists
    if (data.sku) {
      const existingProduct = await this.prisma.product.findUnique({
        where: { sku: data.sku },
      });

      if (existingProduct) {
        throw new Error("Product with this SKU already exists");
      }
    }

    return this.prisma.product.create({
      data: {
        name: data.name,
        description: data.description,
        price: data.price,
        unit: data.unit,
        sku: data.sku,
        category: data.category,
        quantity: data.quantity || 0,
        userId: userId,
      },
    });
  }

  async findAll(query?: ProductQueryDTO) {
    const where: any = {};

    // Filters
    if (query?.category) {
      where.category = query.category;
    }

    if (query?.isActive !== undefined) {
      where.isActive = query.isActive;
    }

    if (query?.minPrice !== undefined || query?.maxPrice !== undefined) {
      where.price = {};
      if (query.minPrice !== undefined) {
        where.price.gte = query.minPrice;
      }
      if (query.maxPrice !== undefined) {
        where.price.lte = query.maxPrice;
      }
    }

    if (query?.search) {
      where.OR = [
        { name: { contains: query.search, mode: "insensitive" } },
        { description: { contains: query.search, mode: "insensitive" } },
        { sku: { contains: query.search, mode: "insensitive" } },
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

    return this.prisma.product.findMany({
      where,
      take,
      skip,
      orderBy,
    });
  }

  async findById(id: number) {
    return this.prisma.product.findUnique({
      where: { id },
      include: {
        invoiceItems: {
          select: {
            id: true,
            invoiceId: true,
            quantity: true,
            unitPrice: true,
          },
          take: 10,
          orderBy: {
            createdAt: "desc",
          },
        },
      },
    });
  }

  async findBySku(sku: string) {
    return this.prisma.product.findUnique({
      where: { sku },
    });
  }

  async update(id: number, data: UpdateProductDTO) {
    const product = await this.prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      throw new Error("Product not found");
    }

    // Check SKU uniqueness if updating
    if (data.sku && data.sku !== product.sku) {
      const existingProduct = await this.prisma.product.findUnique({
        where: { sku: data.sku },
      });

      if (existingProduct) {
        throw new Error("Product with this SKU already exists");
      }
    }

    return this.prisma.product.update({
      where: { id },
      data,
    });
  }

  async delete(id: number) {
    const product = await this.prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      throw new Error("Product not found");
    }

    return this.prisma.product.delete({
      where: { id },
    });
  }

  async updateQuantity(id: number, qty: number) {
    const product = await this.prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      throw new Error("Product not found");
    }

    const newQuantity = product.quantity + qty;

    if (newQuantity < 0) {
      throw new Error("Insufficient stock");
    }

    return this.prisma.product.update({
      where: { id },
      data: {
        quantity: newQuantity,
      },
    });
  }

  async getCategories() {
    const products = await this.prisma.product.findMany({
      where: {
        category: {
          not: null,
        },
      },
      select: {
        category: true,
      },
      distinct: ["category"],
    });

    return products
      .map((p) => p.category)
      .filter((c): c is string => c !== null);
  }
}
