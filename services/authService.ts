
import { User, Order, Prescription, CartItem } from '../types';
import { supabase } from './supabaseClient';

const CART_PREFIX = 'mahaveer_cart_';
const FORMSPREE_URL = 'https://formspree.io/f/xnjbnvlj';

export interface SignupResponse {
  user: User | null;
  needsVerification: boolean;
}

export class AuthService {
  private static async sendToFormspree(data: any) {
    try {
      await fetch(FORMSPREE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
    } catch (err) {
      console.error('Formspree sync failed:', err);
    }
  }

  /**
   * Translates a Supabase User object to our local User type
   */
  static mapSupabaseUser(sbUser: any): User {
    return {
      id: sbUser.id,
      fullName: sbUser.user_metadata?.full_name || 'Verified Patient',
      email: sbUser.email || '',
      phone: sbUser.user_metadata?.phone || ''
    };
  }

  static async signup(fullName: string, email: string, phone: string, password: string): Promise<SignupResponse> {
    console.log('[Auth] Direct Signup Attempt:', email);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          phone: phone
        }
      }
    });

    if (error) throw error;
    if (!data.user) throw new Error('Signup failed: No user returned');

    // Attempt profile creation in DB
    try {
      await supabase.from('profiles').upsert({ 
        id: data.user.id, 
        full_name: fullName, 
        email: email, 
        phone: phone,
        updated_at: new Date().toISOString()
      });
    } catch (e) {
      console.warn('[Auth] Profile record creation pending verification.');
    }

    const needsVerification = !data.session;
    return { 
      user: data.user ? this.mapSupabaseUser(data.user) : null, 
      needsVerification 
    };
  }

  static async login(email: string, password: string): Promise<User> {
    console.log('[Auth] Direct Login Attempt:', email);
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      if (error.message.toLowerCase().includes('email not confirmed')) {
        throw new Error('VERIFICATION_REQUIRED');
      }
      throw error;
    }

    if (!data.user) throw new Error('Login failed: User data missing');
    return this.mapSupabaseUser(data.user);
  }

  static async logout() {
    await supabase.auth.signOut();
  }

  static async resendVerification(email: string) {
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: email,
    });
    if (error) throw error;
    return true;
  }

  // Fix: Added updateProfile method to AuthService to resolve property 'updateProfile' does not exist error.
  static async updateProfile(userId: string, data: { fullName: string, phone: string }): Promise<User> {
    const { error: authError, data: authData } = await supabase.auth.updateUser({
      data: {
        full_name: data.fullName,
        phone: data.phone
      }
    });

    if (authError) throw authError;

    // Sync with profiles table for persistent storage
    await supabase.from('profiles').update({
      full_name: data.fullName,
      phone: data.phone,
      updated_at: new Date().toISOString()
    }).eq('id', userId);

    if (!authData.user) throw new Error('Update failed');
    return this.mapSupabaseUser(authData.user);
  }

  static async getAccountMetadata() {
    const { data } = await supabase.auth.getUser();
    return {
      createdAt: data.user?.created_at,
      lastSignIn: data.user?.last_sign_in_at
    };
  }

  // Cart Management remains local for speed
  static getCart(userId: string): CartItem[] {
    const data = localStorage.getItem(CART_PREFIX + userId);
    return data ? JSON.parse(data) : [];
  }

  static addToCart(userId: string, item: CartItem) {
    const cart = this.getCart(userId);
    const existingIndex = cart.findIndex(i => i.medicineId === item.medicineId);
    if (existingIndex > -1) {
      cart[existingIndex].quantity += item.quantity;
    } else {
      cart.push(item);
    }
    localStorage.setItem(CART_PREFIX + userId, JSON.stringify(cart));
  }

  // Fix: Added removeFromCart method to AuthService to resolve property 'removeFromCart' does not exist error.
  static removeFromCart(userId: string, medicineId: string) {
    const cart = this.getCart(userId);
    const filtered = cart.filter(i => i.medicineId !== medicineId);
    localStorage.setItem(CART_PREFIX + userId, JSON.stringify(filtered));
  }

  static clearCart(userId: string) {
    localStorage.removeItem(CART_PREFIX + userId);
  }

  static async getOrders(userId: string): Promise<Order[]> {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) return [];
    return data.map(o => ({
      id: o.order_id,
      userId: o.user_id,
      date: new Date(o.created_at).toLocaleDateString(),
      items: o.items,
      total: Number(o.total_amount),
      status: o.status as any
    }));
  }

  static async addOrder(userId: string, items: string[], total: number) {
    const orderId = 'ORD-' + Math.floor(1000 + Math.random() * 9000);
    const { error } = await supabase
      .from('orders')
      .insert({
        user_id: userId,
        order_id: orderId,
        items: items,
        total_amount: total,
        status: 'Processing'
      });

    if (error) throw error;
    return orderId;
  }

  static async getPrescriptions(userId: string): Promise<Prescription[]> {
    const { data, error } = await supabase
      .from('prescriptions')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) return [];
    return data.map(p => ({
      id: p.id,
      userId: p.user_id,
      date: new Date(p.created_at).toLocaleDateString(),
      imageUrl: p.image_url,
      analysis: p.analysis
    }));
  }

  static async savePrescription(userId: string, imageUrl: string, analysis: string) {
    const { error } = await supabase
      .from('prescriptions')
      .insert({
        user_id: userId,
        image_url: imageUrl,
        analysis: analysis
      });
    if (error) throw error;
  }
}
