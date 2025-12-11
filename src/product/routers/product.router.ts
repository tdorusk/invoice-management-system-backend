import { Router } from "express";
import { ProductController } from "../controllers/product.controller";
import { authenticateToken } from "../../middlewares/auth.middleware";

export class ProductRouter {
  private router: Router;
  private productController: ProductController;

  constructor() {
    this.router = Router();
    this.productController = new ProductController();
    this.initializeRoutes();
  }

  private initializeRoutes() {
    // All product routes require authentication
    this.router.use(authenticateToken);

    // Get all categories
    this.router.get("/categories", this.productController.getCategories);

    // CRUD routes
    this.router.post("/", this.productController.createProduct);
    this.router.get("/", this.productController.getAllProducts);
    this.router.get("/sku/:sku", this.productController.getProductBySku);
    this.router.get("/:id", this.productController.getProductById);
    this.router.put("/:id", this.productController.updateProduct);
    this.router.delete("/:id", this.productController.deleteProduct);

    // Stock management
    this.router.patch("/:id/stock", this.productController.updateStock);
  }

  getRouter = () => {
    return this.router;
  };
}
