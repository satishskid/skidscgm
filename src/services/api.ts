const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

class ApiClient {
  private baseUrl: string;
  private token: string | null = null;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
    this.token = localStorage.getItem('token');
  }

  setToken(token: string) {
    this.token = token;
    localStorage.setItem('token', token);
  }

  clearToken() {
    this.token = null;
    localStorage.removeItem('token');
  }

  private async request(endpoint: string, options: RequestInit = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    // Add any additional headers from options
    if (options.headers) {
      Object.assign(headers, options.headers);
    }

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  // Authentication
  async login(email: string, password: string) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async logout() {
    return this.request('/auth/logout', {
      method: 'POST',
    });
  }

  async getCurrentUser() {
    return this.request('/auth/me');
  }

  // Admin endpoints
  async getAdminStats() {
    return this.request('/admin/stats');
  }

  async getAdminMeasurements() {
    return this.request('/admin/measurements');
  }

  // Programs
  async getPrograms() {
    return this.request('/programs');
  }

  async createProgram(program: any) {
    return this.request('/programs', {
      method: 'POST',
      body: JSON.stringify(program),
    });
  }

  async updateProgram(id: string, program: any) {
    return this.request(`/programs/${id}`, {
      method: 'PUT',
      body: JSON.stringify(program),
    });
  }

  async deleteProgram(id: string) {
    return this.request(`/programs/${id}`, {
      method: 'DELETE',
    });
  }

  // Children
  async getChildren() {
    return this.request('/children');
  }

  async createChild(child: any) {
    return this.request('/children', {
      method: 'POST',
      body: JSON.stringify(child),
    });
  }

  async updateChild(id: string, child: any) {
    return this.request(`/children/${id}`, {
      method: 'PUT',
      body: JSON.stringify(child),
    });
  }

  async deleteChild(id: string) {
    return this.request(`/children/${id}`, {
      method: 'DELETE',
    });
  }

  // Measurements
  async getMeasurements() {
    return this.request('/measurements');
  }

  async createMeasurement(measurement: any) {
    return this.request('/measurements', {
      method: 'POST',
      body: JSON.stringify(measurement),
    });
  }

  async updateMeasurement(id: string, measurement: any) {
    return this.request(`/measurements/${id}`, {
      method: 'PUT',
      body: JSON.stringify(measurement),
    });
  }

  async deleteMeasurement(id: string) {
    return this.request(`/measurements/${id}`, {
      method: 'DELETE',
    });
  }
}

export const apiClient = new ApiClient(API_BASE_URL);