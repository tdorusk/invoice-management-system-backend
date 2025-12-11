import { Response, NextFunction } from "express";
import { InvoiceService } from "../services/invoice.service";
import {
  CreateInvoiceDTO,
  UpdateInvoiceDTO,
  InvoiceQueryDTO,
} from "../dto/invoice.dto";
import { AuthRequest } from "../../middlewares/auth.middleware";

export class InvoiceController {
  private invoiceService: InvoiceService;

  constructor() {
    this.invoiceService = new InvoiceService();
  }

  createInvoice = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized",
        });
      }

      // Only extract allowed fields for CreateInvoiceDTO
      const data: CreateInvoiceDTO = {
        clientId: req.body.clientId,
        dueDate: req.body.dueDate,
        items: req.body.items,
        tax: req.body.tax,
        discount: req.body.discount,
        notes: req.body.notes,
      };

      const result = await this.invoiceService.createInvoice(userId, data);

      res.status(201).json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  };

  getAllInvoices = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized",
        });
      }

      const query: InvoiceQueryDTO = {
        search: req.query.search as string || "",
        status: req.query.status as string,
        paymentStatus: req.query.paymentStatus as string,
        clientId: req.query.clientId ? parseInt(req.query.clientId as string) : undefined,
        startDate: req.query.startDate as string,
        endDate: req.query.endDate as string,
        take: req.query.take ? parseInt(req.query.take as string) : undefined,
        page: req.query.page ? parseInt(req.query.page as string) : undefined,
        sortBy: req.query.sortBy as string || 'createdAt',
        sortOrder: req.query.sortOrder as 'asc' | 'desc',
      };

      const result = await this.invoiceService.getAllInvoices(userId, query);

      res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  };

  getInvoiceById = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized",
        });
      }

      const id = parseInt(req.params.id);
      const result = await this.invoiceService.getInvoiceById(id, userId);

      res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  };

  updateInvoice = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized",
        });
      }

      const id = parseInt(req.params.id);
      const data: UpdateInvoiceDTO = req.body;
      const result = await this.invoiceService.updateInvoice(id, userId, data);

      res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  };

  updatePaymentStatus = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized",
        });
      }

      const id = parseInt(req.params.id);
      const { paymentStatus } = req.body;

      if (!paymentStatus) {
        return res.status(400).json({
          success: false,
          message: "Payment status is required",
        });
      }

      const result = await this.invoiceService.updatePaymentStatus(id, userId, paymentStatus);

      res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  };

  sendInvoice = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized",
        });
      }

      const id = parseInt(req.params.id);
      const result = await this.invoiceService.sendInvoiceEmail(id, userId);

      res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  };

  deleteInvoice = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized",
        });
      }

      const id = parseInt(req.params.id);
      const result = await this.invoiceService.deleteInvoice(id, userId);

      res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  };

  getInvoiceStats = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized",
        });
      }

      const result = await this.invoiceService.getInvoiceStats(userId);

      res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  };
}
