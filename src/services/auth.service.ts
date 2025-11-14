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
  password_confirmation: string;
  bio?: string;
  about?: string;
  career_ids?: number[];
}

export interface Career {
  id: number;
  field: string;
  created_at: string;
  updated_at: string;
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
    // Token is automatically set in httpOnly cookie by backend
    return response.data;
  },

  async signup(data: SignupData): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>("/auth/signup", {
      user: data,
    });
    // Token is automatically set in httpOnly cookie by backend
    return response.data;
  },

  async getCurrentUser(): Promise<User> {
    const response = await api.get<AuthResponse>("/auth/current_user");
    return response.data.data || (response.data as any);
  },

  async logout(): Promise<void> {
    try {
      await api.delete("/auth/logout");
      // Backend clears the httpOnly cookie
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

  async getCareers(): Promise<Career[]> {
    const response = await api.get<{ careers: Career[] }>("/careers");
    return response.data.careers;
  },
};

export default authService;
