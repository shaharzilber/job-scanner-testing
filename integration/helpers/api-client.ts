import axios, { AxiosInstance } from 'axios';
import dotenv from 'dotenv';

dotenv.config();

export class JobScannerAPIClient {
  private client: AxiosInstance;
  private accessToken: string | null = null;

  constructor() {
    this.client = axios.create({
      baseURL: process.env.BACKEND_API_URL || 'http://localhost:5000/api',
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add auth interceptor
    this.client.interceptors.request.use((config) => {
      if (this.accessToken) {
        config.headers.Authorization = `Bearer ${this.accessToken}`;
      }
      return config;
    });
  }

  async login(username: string, password: string): Promise<void> {
    const response = await this.client.post('/auth/login', {
      username,
      password,
    });
    this.accessToken = response.data.data.access_token;
  }

  async updateJobStatus(
    jobKey: string,
    status: 'all' | 'favorite' | 'applied' | 'archive',
    details?: Record<string, any>
  ): Promise<any> {
    const response = await this.client.put(`/jobs/${encodeURIComponent(jobKey)}/status`, {
      status,
      details,
    });
    return response.data;
  }

  async getJobs(params?: Record<string, any>): Promise<any> {
    const response = await this.client.get('/jobs', { params });
    return response.data;
  }

  async getStatusCounts(): Promise<any> {
    const response = await this.client.get('/jobs/status/counts');
    return response.data;
  }

  async getJobByKey(jobKey: string): Promise<any> {
    const jobs = await this.getJobs();
    return jobs.data.find((job: any) =>
      `${job.company}|${job.position}`.toLowerCase() === jobKey
    );
  }
}

export const apiClient = new JobScannerAPIClient();
