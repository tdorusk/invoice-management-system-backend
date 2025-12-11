import { Request, Response, NextFunction } from "express";
import { ClientService } from "../services/client.service";
import {
  CreateClientDTO,
  UpdateClientDTO,
  ClientQueryDTO,
} from "../dto/client.dto";

export class ClientController {
  private clientService: ClientService;

  constructor() {
    this.clientService = new ClientService();
  }

  createClient = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data: CreateClientDTO = req.body;
      const userId = (req as any).user.id;
      const result = await this.clientService.createClient(data, userId);

      res.status(201).json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  };

  getAllClients = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const userId = (req as any).user.id;
      const query: ClientQueryDTO = {
        search: req.query.search as string || "",
        city: req.query.city as string,
        country: req.query.country as string,
        take: req.query.take ? parseInt(req.query.take as string) : undefined,
        page: req.query.page ? parseInt(req.query.page as string) : undefined,
        sortBy: req.query.sortBy as string || 'createdAt',
        sortOrder: req.query.sortOrder as 'asc' | 'desc',
      };

      const result = await this.clientService.getAllClients(userId, query);

      res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  };

  getClientById = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const id = parseInt(req.params.id);
      const result = await this.clientService.getClientById(id);

      res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  };

  updateClient = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = parseInt(req.params.id);
      const data: UpdateClientDTO = req.body;
      const result = await this.clientService.updateClient(id, data);

      res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  };

  deleteClient = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = parseInt(req.params.id);
      const result = await this.clientService.deleteClient(id);

      res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  };
}
