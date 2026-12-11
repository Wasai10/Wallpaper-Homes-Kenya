/**
 * Wallpaper Homes Kenya - API Service Layer
 * Centralized HTTP client communicating with Laravel API endpoints.
 */

import { DRIVE_WALLPAPERS } from '../data/catalogue';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api/v1';

// Real wallpaper catalogue directly from the Wallpaper Homes Kenya Google Drive catalogue
export const FALLBACK_WALLPAPERS = DRIVE_WALLPAPERS;

export const FALLBACK_CATEGORIES = [
  { id: 1, name: 'Floral Wallpapers', slug: 'floral', products_count: 25 },
  { id: 2, name: 'Textured Wallpapers', slug: 'textured', products_count: 12 },
  { id: 3, name: 'Plain & Soft Wallpapers', slug: 'soft', products_count: 8 },
  { id: 4, name: 'Luxury Marble Wallpapers', slug: 'luxury-marble', products_count: 4 },
  { id: 5, name: 'Victorian & Luxury Wallpapers', slug: 'victorian', products_count: 1 },
];

async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  try {
    const res = await fetch(url, {
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!res.ok) {
      throw new Error(`HTTP Error: ${res.status}`);
    }
    return await res.json();
  } catch (error) {
    // Return null so callers gracefully activate the robust offline fallback
    return null;
  }
}

export const api = {
  // Fetch products with optional filter query params
  async getProducts(params = {}) {
    const query = new URLSearchParams(params).toString();
    const endpoint = query ? `/products?${query}` : '/products';
    const res = await request(endpoint);
    if (res && res.success && Array.isArray(res.data)) {
      return res.data;
    }
    // Filter fallback data client-side if API is disconnected
    let filtered = [...FALLBACK_WALLPAPERS];
    if (params.category) {
      filtered = filtered.filter(p => 
        p.category?.slug === params.category || 
        p.category_key === params.category ||
        (params.category === 'luxury-marble' && (p.category_key === 'marble' || p.category?.slug === 'luxury-marble')) ||
        (params.category === 'marble' && (p.category_key === 'marble' || p.category?.slug === 'luxury-marble')) ||
        (params.category === 'victorian' && (p.category_key === 'victorian' || p.category?.slug === 'victorian')) ||
        (params.category === 'geometric' && (p.category_key === 'victorian' || p.category?.slug === 'victorian'))
      );
    }
    if (params.search) {
      const q = params.search.toLowerCase();
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.pattern.toLowerCase().includes(q)
      );
    }
    if (params.sort === 'price_asc') {
      filtered.sort((a, b) => a.price - b.price);
    } else if (params.sort === 'price_desc') {
      filtered.sort((a, b) => b.price - a.price);
    }
    return filtered;
  },

  // Fetch featured wallpapers
  async getFeaturedProducts() {
    const res = await request('/products/featured');
    if (res && res.success && Array.isArray(res.data) && res.data.length > 0) {
      return res.data;
    }
    return FALLBACK_WALLPAPERS.filter(p => p.is_featured);
  },

  // Fetch single product by slug
  async getProduct(slug) {
    const res = await request(`/products/${slug}`);
    if (res && res.success && res.data) {
      return { product: res.data, related: res.related || [] };
    }
    const found = FALLBACK_WALLPAPERS.find(p => p.slug === slug);
    const related = FALLBACK_WALLPAPERS.filter(p => p.slug !== slug && (p.category_key === found?.category_key || p.category?.slug === found?.category?.slug)).slice(0, 4);
    return { product: found || FALLBACK_WALLPAPERS[0], related };
  },

  // Fetch categories
  async getCategories() {
    const res = await request('/categories');
    if (res && res.success && Array.isArray(res.data)) {
      return res.data;
    }
    return FALLBACK_CATEGORIES;
  },
};
