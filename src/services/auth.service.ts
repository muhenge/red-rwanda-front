import api from "../lib/axios";

export interface User {
  id: number;
  email: string;
  firstname: string;
  lastname: string;
  username: string;
  bio: string;
  about: string;
  slug: string;
  created_at: string;
  updated_at: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignupData {
  firstname: string;
  lastname: string;
  username: string;
  email: string;
  password: string;
  bio?: string;
  about?: string;
}

export interface AuthResponse {
  message: string;
  data: User;
}

const authService = {

  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>("/auth/login", {
      user: credentials,
    });
    return response.data;
  },


  async signup(data: SignupData): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>("/auth/signup", {
      user: data,
    });
    return response.data;
  },


  async getCurrentUser(): Promise<User> {
    const response = await api.get<AuthResponse>("/auth/current_user");
    return response.data.data || (response.data as any);
  },


  async logout(): Promise<void> {
    try {
      await api.delete("/auth/logout");
    } catch (error) {
      console.error("Logout error:", error);
    }
  },


  async isAuthenticated(): Promise<boolean> {
    try {
      await this.getCurrentUser();
      return true;
    } catch {
      return false;
    }
  },
};

export default authService;
