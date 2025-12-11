import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { PrismaService } from "../../modules/prisma/prisma.service";
import { JWT_SECRET_KEY } from "../../config/env";
import { LoginDTO, RegisterDTO, UpdateProfileDTO } from "../dto/auth.dto";
import { ApiError } from "../../utils/api-error";

export class AuthRepository {
  private prisma: PrismaService;

  constructor() {
    this.prisma = new PrismaService();
  }

  async create(data: RegisterDTO) {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      throw new ApiError("Account with this email already exists", 400);
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);
    const { token, expiry } = this.generateVerificationToken();

    return this.prisma.user.create({
      data: {
        email: data.email,
        password: hashedPassword,
        verificationToken: token,
        verificationExpiry: expiry,
        isVerified: false,
      },
    });
  }

  async verifyEmail(token: string) {

    const user = await this.prisma.user.findUnique({
      where: { verificationToken: token },
    });

    if (!user) {
      // Check if user already verified
      const verifiedUser = await this.prisma.user.findFirst({
        where: { isVerified: true },
        orderBy: { createdAt: 'desc' }
      });

      if (verifiedUser && !verifiedUser.verificationToken) {
        throw new ApiError("Email already verified. You can login now.", 400);
      }

      throw new ApiError("Invalid verification token", 400);
    }

    if (!user.verificationExpiry || user.verificationExpiry < new Date()) {
      throw new ApiError("Verification token has expired. Please request a new one.", 400);
    }

    return this.prisma.user.update({
      where: { id: user.id },
      data: {
        isVerified: true,
        verificationToken: null,
        verificationExpiry: null,
      },
    });
  }

  async resendVerification(email: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new ApiError("User not found", 404);
    }

    if (user.isVerified) {
      throw new ApiError("Email already verified. You can login.", 400);
    }

    const { token, expiry } = this.generateVerificationToken();

    return this.prisma.user.update({
      where: { id: user.id },
      data: {
        verificationToken: token,
        verificationExpiry: expiry,
      },
    });
  }

  async login(data: LoginDTO) {
    const user = await this.prisma.user.findUnique({
      where: { email: data.email },
    });

    if (!user || !user.password) {
      throw new ApiError("Invalid email or password", 401);
    }

    const isPasswordValid = await bcrypt.compare(data.password, user.password);

    if (!isPasswordValid) {
      throw new ApiError("Invalid email or password", 401);
    }

    if (!user.isVerified) {
      throw new ApiError("Please verify your email before logging in", 401);
    }

    if (!JWT_SECRET_KEY) {
      throw new ApiError("Server configuration error", 500);
    }

    const accessToken = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,
      },
      JWT_SECRET_KEY,
      { expiresIn: "24h" }
    );

    return {
      accessToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
      },
    };
  }

  async validateToken(token: string) {
    if (!token || typeof token !== "string") {
      throw new ApiError("Invalid or expired token", 401);
    }

    if (!JWT_SECRET_KEY) {
      throw new ApiError("Server configuration error", 500);
    }

    try {
      const decoded = jwt.verify(token, JWT_SECRET_KEY) as {
        id: number;
        email: string;
        role: string;
      };

      const user = await this.prisma.user.findUnique({
        where: { email: decoded.email },
      });

      if (!user) {
        throw new ApiError("Invalid or expired token", 401);
      }

      return user;
    } catch (error) {
      throw new ApiError("Invalid or expired token", 401);
    }
  }

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }

  async findById(id: number) {
    return this.prisma.user.findUnique({
      where: { id },
    });
  }

  async updateProfile(userId: number, data: UpdateProfileDTO) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new ApiError("User not found", 404);
    }

    return this.prisma.user.update({
      where: { id: userId },
      data: {
        name: data.name,
        phoneNumber: data.phoneNumber,
        address: data.address,
        city: data.city,
        country: data.country,
        companyName: data.companyName,
        profilePicture: data.profilePicture,
      },
    });
  }

  async changePassword(userId: number, currentPassword: string, newPassword: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || !user.password) {
      throw new ApiError("User not found", 404);
    }

    const isPasswordValid = await bcrypt.compare(currentPassword, user.password);

    if (!isPasswordValid) {
      throw new ApiError("Current password is incorrect", 401);
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    return this.prisma.user.update({
      where: { id: userId },
      data: {
        password: hashedPassword,
      },
    });
  }

  async getAll() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phoneNumber: true,
        address: true,
        city: true,
        country: true,
        companyName: true,
        isVerified: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  private generateVerificationToken() {
    const token = crypto.randomBytes(32).toString("hex");
    const expiry = new Date();
    expiry.setHours(expiry.getHours() + 2);

    return { token, expiry };
  }
}