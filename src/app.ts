import cors from "cors";
import express, { Express } from "express";
import { PORT, FRONTEND_URL } from "./config/env";
import { errorMiddleware } from "./middlewares/error.middleware";
import { AuthRouter } from "./auth/routers/auth.router";
import { ClientRouter } from "./client/routers/client.router";
import { InvoiceRouter } from "./invoice/routers/invoice.router";
import { ProductRouter } from "./product/routers/product.router";

export class App {
  app: Express;

  constructor() {
    this.app = express();
    this.configure();
    this.routes();
    this.handleError();
  }

  private configure() {
    this.app.use(
      cors({
        origin: FRONTEND_URL,
        credentials: true,
      })
    );
    this.app.use(express.json());
  }

  private routes() {
    const authRouter = new AuthRouter();
    const clientRouter = new ClientRouter();
    const invoiceRouter = new InvoiceRouter();
    const productRouter = new ProductRouter();

    this.app.get("/", (_req, res) => {
      res.json({
        message: "Invoice Management System API",
        version: "1.0.0",
        endpoints: {
          auth: "/api/auth",
          clients: "/api/clients",
          invoices: "/api/invoices",
          products: "/api/products",
        },
      });
    });

    this.app.use("/api/auth", authRouter.getRouter());
    this.app.use("/api/clients", clientRouter.getRouter());
    this.app.use("/api/invoices", invoiceRouter.getRouter());
    this.app.use("/api/products", productRouter.getRouter());
  }

  private handleError() {
    this.app.use(errorMiddleware);
  }

  public start() {
    this.app.listen(PORT, () => {
      console.log(`Server running on port: ${PORT}`);
      console.log(`Frontend URL: ${FRONTEND_URL}`);
    });
  }
}
