import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from '../../context/ThemeContext';
import { CartProvider } from '../../context/CartContext';
import { SavedProvider } from '../../context/SavedContext';
import { LanguageProvider } from '../../context/LanguageContext';
import { AuthProvider } from '../../context/AuthContext';
import { LocationProvider } from '../../context/LocationContext';
import { productApi } from '../../api/product.api';
import { shopApi } from '../../api/shop.api';
import { ExploreShopsScreen } from './ExploreShopsScreen';

vi.mock('../../api/product.api', () => ({
  productApi: {
    getById: vi.fn(),
    listProducts: vi.fn().mockResolvedValue({ products: [], total_count: 0 }),
    findNearbyProducts: vi.fn().mockResolvedValue({ products: [], total_count: 0 }),
    getSearchSuggestions: vi.fn().mockResolvedValue([]),
  },
}));

vi.mock('../../api/shop.api', () => ({
  shopApi: {
    listPublicShops: vi.fn().mockResolvedValue({ shops: [] }),
  },
}));

const renderExploreScreen = (initialEntries = ['/explore']) => {
  return render(
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <LocationProvider>
            <SavedProvider>
              <CartProvider>
                <MemoryRouter initialEntries={initialEntries}>
                  <Routes>
                    <Route path="/explore" element={<ExploreShopsScreen />} />
                  </Routes>
                </MemoryRouter>
              </CartProvider>
            </SavedProvider>
          </LocationProvider>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
};

describe('ExploreShopsScreen Unit & Mounting Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    productApi.listProducts.mockReset().mockResolvedValue({ products: [], total_count: 0 });
    productApi.findNearbyProducts.mockReset().mockResolvedValue({ products: [], total_count: 0 });
    shopApi.listPublicShops.mockReset().mockResolvedValue({ shops: [] });
  });

  it('mounts cleanly without throwing TDZ or initialization errors', async () => {
    const { container } = renderExploreScreen(['/explore']);
    await waitFor(() => {
      expect(container).toBeTruthy();
    });
  });

  it('mounts with URL search query parameter ?q=biscuits without crashing', async () => {
    const { container } = renderExploreScreen(['/explore?q=biscuits']);
    await waitFor(() => {
      expect(container).toBeTruthy();
    });
  });

  it('keeps missing inventory unknown instead of treating it as out of stock', async () => {
    const response = {
      products: [{ id: 'product-1', name: 'Rice', price: 50 }],
      total_count: 1,
    };
    productApi.listProducts.mockResolvedValue(response);
    productApi.findNearbyProducts.mockResolvedValue(response);

    renderExploreScreen(['/explore?q=rice']);

    expect(await screen.findByText(/स्टॉक की पुष्टि करें|Check availability/)).toBeInTheDocument();
    expect(screen.queryByText(/स्टॉक खत्म|Out of stock/)).not.toBeInTheDocument();
  });

  it('shows a retry action when marketplace requests fail instead of reporting no results', async () => {
    productApi.listProducts.mockRejectedValue(new Error('Product service unavailable'));
    productApi.findNearbyProducts.mockRejectedValue(new Error('Product service unavailable'));
    shopApi.listPublicShops.mockRejectedValue(new Error('Shop service unavailable'));

    renderExploreScreen();

    expect(await screen.findByText(/सामान लोड नहीं हो सका|Could not load products/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /फिर कोशिश करें|Try again/ })).toBeInTheDocument();
  });
});
