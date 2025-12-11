import { ApiError } from "../../utils/api-error";
import { LoginDTO, RegisterDTO, VerifyEmailDTO, UpdateProfileDTO, ChangePasswordDTO } from "../dto/auth.dto";
import { AuthRepository } from "../repositories/auth.repository";
import { MailService } from "../../mail/mail service";

export class AuthService {
  private authRepository: AuthRepository;
  private mailService: MailService;

  constructor() {
    this.authRepository = new AuthRepository();
    this.mailService = new MailService();
  }

  async register(data: RegisterDTO) {
    this.validateEmail(data.email);

    if (!data.password || data.password.length < 6) {
      throw new ApiError("Password must be at least 6 characters", 400);
    }

    const user = await this.authRepository.create(data);
    await this.sendVerificationEmail(user.email, user.verificationToken!);

    return {
      message: "Registration successful. Please check your email to verify your account.",
      email: user.email,
    };
  }

  async verifyEmail(data: VerifyEmailDTO) {
    const user = await this.authRepository.verifyEmail(data.token);

    return {
      message: "Email verified successfully. You can now login.",
      user: {
        id: user.id,
        email: user.email,
        isVerified: user.isVerified,
      },
    };
  }

  async resendVerification(email: string) {
    this.validateEmail(email);

    const user = await this.authRepository.resendVerification(email);
    await this.sendVerificationEmail(user.email, user.verificationToken!);

    return {
      message: "Verification email sent successfully. Please check your email.",
    };
  }

  async updateProfile(userId: number, data: UpdateProfileDTO) {
    const user = await this.authRepository.updateProfile(userId, data);

    return {
      message: "Profile updated successfully",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phoneNumber: user.phoneNumber,
        address: user.address,
        city: user.city,
        country: user.country,
        companyName: user.companyName,
        profilePicture: user.profilePicture,
      },
    };
  }

  async getProfile(userId: number) {
    const user = await this.authRepository.findById(userId);

    if (!user) {
      throw new ApiError("User not found", 404);
    }

    return {
      message: "Profile retrieved successfully",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        phoneNumber: user.phoneNumber,
        address: user.address,
        city: user.city,
        country: user.country,
        companyName: user.companyName,
        isVerified: user.isVerified,
        profilePicture: user.profilePicture,
      },
    };
  }

  private validateEmail(email: string): void {
    if (!email) {
      throw new ApiError("Email is required", 400);
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new ApiError("Invalid email format", 400);
    }
  }

  private async sendVerificationEmail(email: string, token: string): Promise<void> {
    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:3000";
    const verificationLink = `${frontendUrl}/verify-email?token=${token}`;

    await this.mailService.sendMail(
      email,
      "Verify Your Email - InvoiMate",
      "welcome-verify",
      {
        name: email,
        companyName: "InvoiMate",
        verificationLink,
        expiryHours: 2,
        supportEmail: process.env.MAIL_USER || "tdoruskurnia@gmail.com",
        year: new Date().getFullYear(),
      }
    );
  }

  async login(data: LoginDTO) {
    this.validateEmail(data.email);

    if (!data.password) {
      throw new ApiError("Password is required", 400);
    }

    const result = await this.authRepository.login(data);

    return {
      message: "Login successful",
      ...result,
    };
  }

  async validateToken(token: string) {
    if (!token) {
      throw new ApiError("Token is required", 400);
    }

    const user = await this.authRepository.validateToken(token);

    return {
      message: "Token is valid",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  }

  async changePassword(userId: number, data: ChangePasswordDTO) {
    if (!data.currentPassword) {
      throw new ApiError("Current password is required", 400);
    }

    if (!data.newPassword || data.newPassword.length < 6) {
      throw new ApiError("New password must be at least 6 characters", 400);
    }

    if (!data.confirmPassword) {
      throw new ApiError("Confirm password is required", 400);
    }

    if (data.newPassword !== data.confirmPassword) {
      throw new ApiError("New password and confirm password do not match", 400);
    }

    if (data.currentPassword === data.newPassword) {
      throw new ApiError("New password must be different from current password", 400);
    }

    await this.authRepository.changePassword(userId, data.currentPassword, data.newPassword);

    return {
      message: "Password changed successfully",
    };
  }

}
