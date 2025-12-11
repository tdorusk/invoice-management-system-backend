import { ApiError } from "../../utils/api-error";
import {
  CreateClientDTO,
  UpdateClientDTO,
  ClientQueryDTO,
} from "../dto/client.dto";
import { ClientRepository } from "../repositories/client.repository";

export class ClientService {
  private clientRepository: ClientRepository;

  constructor() {
    this.clientRepository = new ClientRepository();
  }

  async createClient(data: CreateClientDTO, userId: number) {
    if (!data.name) {
      throw new ApiError("Name is required", 400);
    }

    if (!data.email) {
      throw new ApiError("Email is required", 400);
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.email)) {
      throw new ApiError("Invalid email format", 400);
    }

    try {
      const client = await this.clientRepository.create(data, userId);

      return {
        message: "Client created successfully",
        client,
      };
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === "Client with this email already exists") {
          throw new ApiError(error.message, 400);
        }
      }
      throw error;
    }
  }

  async getAllClients(userId: number, query?: ClientQueryDTO) {
    const clients = await this.clientRepository.findAll(userId, query);

    return {
      message: "Clients retrieved successfully",
      clients,
      count: clients.length,
    };
  }

  async getClientById(id: number) {
    const client = await this.clientRepository.findById(id);

    if (!client) {
      throw new ApiError("Client not found", 404);
    }

    return {
      message: "Client retrieved successfully",
      client,
    };
  }

  async updateClient(id: number, data: UpdateClientDTO) {
    if (data.email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(data.email)) {
        throw new ApiError("Invalid email format", 400);
      }
    }

    try {
      const client = await this.clientRepository.update(id, data);

      return {
        message: "Client updated successfully",
        client,
      };
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === "Client not found") {
          throw new ApiError(error.message, 404);
        }
        if (error.message === "Client with this email already exists") {
          throw new ApiError(error.message, 400);
        }
      }
      throw error;
    }
  }

  async deleteClient(id: number) {
    try {
      await this.clientRepository.delete(id);

      return {
        message: "Client deleted successfully",
      };
    } catch (error) {
      if (error instanceof Error && error.message === "Client not found") {
        throw new ApiError(error.message, 404);
      }
      throw error;
    }
  }
}
