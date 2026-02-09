
export enum AI_TAB {
  CHAT = 'chat',
  VISION = 'vision',
  VOICE = 'voice',
  CREATE = 'create',
  VEO = 'veo'
}

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
  maps?: {
    uri: string;
    title: string;
  };
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  groundingLinks?: GroundingChunk[];
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
}

export interface CartItem {
  medicineId: string;
  name: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  userId: string;
  date: string;
  items: string[];
  total: number;
  status: 'Delivered' | 'Processing' | 'Cancelled';
}

export interface Prescription {
  id: string;
  userId: string;
  date: string;
  imageUrl: string;
  analysis: string;
}

export interface Medicine {
  id: string;
  name: string;
  price: number;
  category: string;
  uses: string;
  howToUse: string;
  sideEffects: string;
  composition: string;
  imageUrl: string;
}

export interface LabTest {
  id: string;
  name: string;
  price: number;
  description: string;
  preparation: string;
}
