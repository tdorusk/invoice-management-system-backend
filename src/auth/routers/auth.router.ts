import { Router } from "express";
import { AuthController } from "../controllers/auth.controller";
import { authenticateToken } from "../../middlewares/auth.middleware";
import { upload } from "../../middlewares/upload.middleware";

export class AuthRouter {
  private router: Router;
  private authController: AuthController;

  constructor() {
    this.router = Router();
    this.authController = new AuthController();
    this.initializeRoutes();
  }

  private initializeRoutes() {
    // Public routes
    this.router.post("/register", this.authController.register);
    this.router.get("/verify-email", this.authController.verifyEmail);  // Changed to GET
    this.router.post("/resend-verification", this.authController.resendVerification);
    this.router.post("/login", this.authController.login);
    this.router.get("/validate", this.authController.validateToken);

    // Protected routes
    this.router.get("/profile", authenticateToken, this.authController.getProfile);
    this.router.put("/profile", authenticateToken, upload.single('profilePicture'), this.authController.updateProfile);
    this.router.put("/change-password", authenticateToken, this.authController.changePassword);
  }

  getRouter = () => {
    return this.router;
  };
}
