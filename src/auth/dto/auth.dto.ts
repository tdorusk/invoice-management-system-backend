export interface RegisterDTO {
  email: string;
  password: string;
}

export interface VerifyEmailDTO {
  token: string;
}

export interface LoginDTO {
  email: string;
  password: string;
}

export interface UpdateProfileDTO {
  name?: string;
  phoneNumber?: string;
  address?: string;
  city?: string;
  country?: string;
  companyName?: string;
  profilePicture?: string;
}

export interface ChangePasswordDTO {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface UserResponseDTO {
  id: number;
  name?: string | null;
  email: string;
  role: string;
  isVerified: boolean;
  phoneNumber?: string | null;
  address?: string | null;
  city?: string | null;
  country?: string | null;
  companyName?: string | null;
  profilePicture?: string | null;
}