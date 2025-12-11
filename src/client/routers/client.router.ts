import { Router } from "express";
import { ClientController } from "../controllers/client.controller";
import { authenticateToken } from "../../middlewares/auth.middleware";

export class ClientRouter {
  private router: Router;
  private clientController: ClientController;

  constructor() {
    this.router = Router();
    this.clientController = new ClientController();
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.use(authenticateToken);

    this.router.post("/", this.clientController.createClient);
    this.router.get("/", this.clientController.getAllClients);
    this.router.get("/:id", this.clientController.getClientById);
    this.router.put("/:id", this.clientController.updateClient);
    this.router.delete("/:id", this.clientController.deleteClient);
  }

  getRouter = () => {
    return this.router;
  };
}
