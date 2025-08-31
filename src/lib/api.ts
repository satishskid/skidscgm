const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

class ApiClient {
  private baseURL: string;
  private token: string | null = null;

  constructor(baseURL: string = API_BASE_URL) {
    this.baseURL = baseURL;
    this.token = localStorage.getItem('auth_token');
  }

  setToken(token: string) {
    this.token = token;
    localStorage.setItem('auth_token', token);
  }

  clearToken() {
    this.token = null;
    localStorage.removeItem('auth_token');
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Network error' }));
      throw new Error(error.message || `HTTP ${response.status}`);
    }

    return response.json();
  }

  // Authentication
  async login(email: string, password: string) {
    console.log('API: Making login request to:', `${this.baseURL}/auth/login`);
    const response = await this.request<{ token: string; user: any }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    console.log('API: Login response received:', response);
    this.setToken(response.token);
    return response;
  }

  async logout() {
    this.clearToken();
  }

  async refreshToken() {
    const response = await this.request<{ token: string }>('/auth/refresh', {
      method: 'POST',
    });
    this.setToken(response.token);
    return response;
  }

  // User Management
  async getUsers(params?: { page?: number; limit?: number; role?: string }) {
    const queryString = params ? '?' + new URLSearchParams(params as any).toString() : '';
    return this.request(`/admin/users${queryString}`);
  }

  async createUser(userData: any) {
    return this.request('/admin/users', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async updateUser(userId: string, userData: any) {
    return this.request(`/admin/users/${userId}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  }

  async deleteUser(userId: string) {
    return this.request(`/admin/users/${userId}`, {
      method: 'DELETE',
    });
  }

  // Program Management
  async getPrograms(params?: { page?: number; limit?: number }) {
    const queryString = params ? '?' + new URLSearchParams(params as any).toString() : '';
    return this.request(`/programs${queryString}`);
  }

  async createProgram(programData: any) {
    return this.request('/programs', {
      method: 'POST',
      body: JSON.stringify(programData),
    });
  }

  async updateProgram(programId: string, programData: any) {
    return this.request(`/programs/${programId}`, {
      method: 'PUT',
      body: JSON.stringify(programData),
    });
  }

  async deleteProgram(programId: string) {
    return this.request(`/programs/${programId}`, {
      method: 'DELETE',
    });
  }

  // Child Management
  async getChildren(params?: { page?: number; limit?: number; program_id?: string }) {
    const queryString = params ? '?' + new URLSearchParams(params as any).toString() : '';
    return this.request(`/children${queryString}`);
  }

  async createChild(childData: any) {
    return this.request('/children', {
      method: 'POST',
      body: JSON.stringify(childData),
    });
  }

  async updateChild(childId: string, childData: any) {
    return this.request(`/children/${childId}`, {
      method: 'PUT',
      body: JSON.stringify(childData),
    });
  }

  async deleteChild(childId: string) {
    return this.request(`/children/${childId}`, {
      method: 'DELETE',
    });
  }

  // Measurements
  async getMeasurements(params?: { page?: number; limit?: number; child_id?: string }) {
    const queryString = params ? '?' + new URLSearchParams(params as any).toString() : '';
    return this.request(`/measurements${queryString}`);
  }

  async createMeasurement(measurementData: any) {
    return this.request('/measurements', {
      method: 'POST',
      body: JSON.stringify(measurementData),
    });
  }

  async updateMeasurement(measurementId: string, measurementData: any) {
    return this.request(`/measurements/${measurementId}`, {
      method: 'PUT',
      body: JSON.stringify(measurementData),
    });
  }

  async deleteMeasurement(measurementId: string) {
    return this.request(`/measurements/${measurementId}`, {
      method: 'DELETE',
    });
  }

  // Admin Dashboard
  async getAdminStats() {
    return this.request('/admin/stats');
  }

  async getAdminMeasurements(params?: { page?: number; limit?: number; program_id?: string }) {
    const queryString = params ? '?' + new URLSearchParams(params as any).toString() : '';
    return this.request(`/admin/measurements${queryString}`);
  }
}

export const apiClient = new ApiClient();
export default apiClient;