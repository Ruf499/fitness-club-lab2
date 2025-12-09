export interface Client {
  id: number;
  name: string;
  email: string;
  phone: string;
  join_date: string;
  membership_id: number | null;
}

export interface Membership {
  id: number;
  name: string;
  price: number;
  duration_days: number;
  description: string;
}

export interface Statistics {
  total_clients: number;
  active_memberships: number;
  total_revenue: number;
  monthly_clients: number;
  membership_stats: Record<string, {
    count: number;
    revenue: number;
  }>;
  timestamp: string;
}

export interface ApiResponse<T> {
  data: T;
  status: number;
  message?: string;
}