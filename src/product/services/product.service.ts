import { ApiError } from "../../utils/api-error";
import {
  CreateProductDTO,
  UpdateProductDTO,
  ProductQueryDTO,
} from "../dto/product.dto";
import { ProductRepository } from "../repositories/product.repository";

export class ProductService {
  private productRepository: ProductRepository;

  constructor() {
    this.productRepository = new ProductRepository();
  }

  async createProduct(data: CreateProductDTO, userId: number) {
    if (!data.name) {
      throw new ApiError("Product name is required", 400);
    }

    if (!data.price || data.price <= 0) {
      throw new ApiError("Product price must be greater than 0", 400);
    }

    try {
      const product = await this.productRepository.create(data, userId);

      return {
        message: "Product created successfully",
        product,
      };
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === "Product with this SKU already exists") {
          throw new ApiError(error.message, 400);
        }
      }
      throw error;
    }
  }

  async getAllProducts(query?: ProductQueryDTO) {
    const products = await this.productRepository.findAll({
      // Filter
      category: query?.category,
      isActive: query?.isActive,
      search: query?.search,
      minPrice: query?.minPrice,
      maxPrice: query?.maxPrice,
      // Pagination
      take: query?.take || 10,
      page: query?.page || 1,
      sortBy: query?.sortBy,
      sortOrder: query?.sortOrder,
    });

    return {
      message: "Products retrieved successfully",
      products,
      count: products.length,
    };
  }

  async getProductById(id: number) {
    const product = await this.productRepository.findById(id);

    if (!product) {
      throw new ApiError("Product not found", 404);
    }

    return {
      message: "Product retrieved successfully",
      product,
    };
  }

  async getProductBySku(sku: string) {
    const product = await this.productRepository.findBySku(sku);

    if (!product) {
      throw new ApiError("Product not found", 404);
    }

    return {
      message: "Product retrieved successfully",
      product,
    };
  }

  async updateProduct(id: number, data: UpdateProductDTO) {
    if (data.price !== undefined && data.price <= 0) {
      throw new ApiError("Product price must be greater than 0", 400);
    }

    try {
      const product = await this.productRepository.update(id, data);

      return {
        message: "Product updated successfully",
        product,
      };
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === "Product not found") {
          throw new ApiError(error.message, 404);
        }
        if (error.message === "Product with this SKU already exists") {
          throw new ApiError(error.message, 400);
        }
      }
      throw error;
    }
  }

  async deleteProduct(id: number) {
    try {
      await this.productRepository.delete(id);

      return {
        message: "Product deleted successfully",
      };
    } catch (error) {
      if (error instanceof Error && error.message === "Product not found") {
        throw new ApiError(error.message, 404);
      }
      throw error;
    }
  }

  async updateStock(id: number, quantity: number) {
    if (quantity === 0) {
      throw new ApiError("Quantity cannot be zero", 400);
    }

    try {
      const product = await this.productRepository.updateQuantity(id, quantity);

      return {
        message: "Quantity updated successfully",
        product,
      };
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === "Product not found") {
          throw new ApiError(error.message, 404);
        }
        if (error.message === "Insufficient stock") {
          throw new ApiError(error.message, 400);
        }
      }
      throw error;
    }
  }

  async getCategories() {
    const categories = await this.productRepository.getCategories();

    return {
      message: "Categories retrieved successfully",
      categories,
    };
  }
}
