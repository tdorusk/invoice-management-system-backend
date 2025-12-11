import { Request, Response, NextFunction } from "express";
import { ProductService } from "../services/product.service";
import {
  CreateProductDTO,
  UpdateProductDTO,
  ProductQueryDTO,
} from "../dto/product.dto";

export class ProductController {
  private productService: ProductService;

  constructor() {
    this.productService = new ProductService();
  }

  createProduct = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data: CreateProductDTO = req.body;
      const userId = (req as any).user.id;

      const result = await this.productService.createProduct(data, userId);

      res.status(201).json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  };

  getAllProducts = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const query: ProductQueryDTO = {
        category: req.query.category as string,
        isActive:
          req.query.isActive === "true"
            ? true
            : req.query.isActive === "false"
            ? false
            : undefined,
        minPrice: req.query.minPrice
          ? parseFloat(req.query.minPrice as string)
          : undefined,
        maxPrice: req.query.maxPrice
          ? parseFloat(req.query.maxPrice as string)
          : undefined,
        search: req.query.search as string || "",
        take: req.query.take ? parseInt(req.query.take as string) : undefined,
        page: req.query.page ? parseInt(req.query.page as string) : undefined,
        sortBy: req.query.sortBy as string || "createdAt",
        sortOrder: req.query.sortOrder as 'asc' | 'desc',
      };

      const result = await this.productService.getAllProducts(query);

      res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  };

  getProductById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = parseInt(req.params.id);
      const result = await this.productService.getProductById(id);

      res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  };

  getProductBySku = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const sku = req.params.sku;
      const result = await this.productService.getProductBySku(sku);

      res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  };

  updateProduct = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = parseInt(req.params.id);
      const data: UpdateProductDTO = req.body;
      const result = await this.productService.updateProduct(id, data);

      res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  };

  deleteProduct = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = parseInt(req.params.id);
      const result = await this.productService.deleteProduct(id);

      res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  };

  updateStock = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = parseInt(req.params.id);
      const { quantity } = req.body;

      if (quantity === undefined) {
        return res.status(400).json({
          success: false,
          message: "Quantity is required",
        });
      }

      const result = await this.productService.updateStock(id, quantity);

      res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  };

  getCategories = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await this.productService.getCategories();

      res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  };
}
