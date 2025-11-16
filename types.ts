
export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string; // In a real app, never store plain text passwords
}

export interface Sale {
  id: string;
  amount: number;
  description?: string;
  date: Date;
}

export interface Delivery {
  id: string;
  clientName: string;
  clientContact: string;
  productName: string;
  productPrice: number;
  deliveryLocation: string;
  deliveryDateTime: Date;
  status: 'scheduled' | 'completed' | 'cancelled';
}