import { Router } from "express";
import { InvoiceController } from "../controllers/invoice.controller";
import { authenticateToken } from "../../middlewares/auth.middleware";

export class InvoiceRouter {
  private router: Router;
  private invoiceController: InvoiceController;

  constructor() {
    this.router = Router();
    this.invoiceController = new InvoiceController();
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.use(authenticateToken);

    this.router.post("/", this.invoiceController.createInvoice);
    this.router.get("/", this.invoiceController.getAllInvoices);
    this.router.get("/stats", this.invoiceController.getInvoiceStats);
    this.router.get("/:id", this.invoiceController.getInvoiceById);
    this.router.put("/:id", this.invoiceController.updateInvoice);
    this.router.patch("/:id/payment-status", this.invoiceController.updatePaymentStatus);
    this.router.post("/:id/send", this.invoiceController.sendInvoice);
    this.router.delete("/:id", this.invoiceController.deleteInvoice);
  }

  getRouter = () => {
    return this.router;
  };
}
