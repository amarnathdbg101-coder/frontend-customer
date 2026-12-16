import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import bagImg from '../../assets/hero.png';

const SLIDES = [
  { id: 1, bg: '#dfd9cc', isRealBag: true },
  { id: 2, bg: '#cfe3d4', badge: 'Zero Plastic', title: '100% Eco Jute', subtitle: 'Biodegradable & Heavy-Duty Stitching', isRealBag: false },
  { id: 3, bg: '#d4e2f0', badge: 'Express Dispatch', title: 'Swift & Safe', subtitle: '24/7 Doorstep Delivery Across India', isRealBag: false },
];

const FEATURE_CARDS = [
  { id: 'eco', label: 'Eco Friendly', detail: '100% biodegradable, reusable, and sustainable packaging.' },
  { id: 'safe', label: 'Swift & Safe', detail: 'Tamper-proof packaging with fast doorstep delivery.' },
  { id: '247', label: '24/7 Support', detail: 'Round-the-clock live assistance whenever you need help.' },
];

const PRODUCTS = [
  { id: 'p1', name: 'Signature Teal Tote', tag: 'Bestseller', price: 299, material: 'Heavy Woven Jute', usesRealBag: true },
  { id: 'p2', name: 'Organic Cotton Pouch', tag: 'Eco Pick', price: 149, material: 'Unbleached Cotton', usesRealBag: false },
  { id: 'p3', name: 'Explore Plus Carry', tag: 'Limited', price: 399, material: 'Water-Resistant Canvas', usesRealBag: true },
  { id: 'p4', name: 'Daily Grocery Sack', tag: 'Value Pack', price: 199, material: 'Reinforced Kraft & Jute', usesRealBag: false },
];

const INITIAL_NOTIFICATIONS = [
  { id: 'n1', title: 'Explore Plus Offer', desc: 'Flat 20% off on Signature Teal Tote today!', time: '2m ago', unread: true },
  { id: 'n2', title: 'Eco Milestone', desc: 'Every ShopSilo bag replaces 50+ plastic bags.', time: '1h ago', unread: true },
];

export const ExploreShopsScreen = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();

  const [searchQuery, setSearchQuery] = useState('');
  const [currentSlide, setCurrentSlide] = useState(0);
  const [activeCard, setActiveCard] = useState(null);
  const [activeTab, setActiveTab] = useState('home');
  const [cart, setCart] = useState({});
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);

  const userEmail = user?.email || user?.full_name || 'Guest User';
  const unreadCount = notifications.filter((n) => n.unread).length;

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % SLIDES.length);
  };

  const addToCart = (productId) => {
    setOrderPlaced(false);
    setCart((prev) => ({ ...prev, [productId]: (prev[productId] || 0) + 1 }));
  };

  const updateQty = (productId, delta) => {
    setCart((prev) => {
      const nextQty = (prev[productId] || 0) + delta;
      if (nextQty <= 0) {
        const copy = { ...prev };
        delete copy[productId];
        return copy;
      }
      return { ...prev, [productId]: nextQty };
    });
  };

  const handleAuthAction = async () => {
    if (isAuthenticated) {
      await logout();
      navigate('/login');
    } else {
      navigate('/login');
    }
  };

  const totalItems = Object.values(cart).reduce((sum, qty) => sum + qty, 0);
  const cartTotal = PRODUCTS.reduce((sum, p) => sum + (cart[p.id] || 0) * p.price, 0);

  const filteredProducts = PRODUCTS.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.material.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div style={{ minHeight: '100vh', background: '#f1f5f9', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '16px', fontFamily: "'Inter', system-ui, sans-serif" }}>
      {/* Top User & Sign Out Bar */}
      <div style={{ width: '100%', maxWidth: '390px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px', padding: '0 4px' }}>
        <span style={{ fontSize: '12px', fontWeight: 500, color: '#64748b', maxWidth: '210px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {userEmail}
        </span>
        <button
          onClick={handleAuthAction}
          style={{ padding: '5px 12px', borderRadius: '8px', fontSize: '12px', fontWeight: 600, color: '#334155', background: '#ffffff', border: '1px solid #e2e8f0', cursor: 'pointer', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}
        >
          {isAuthenticated ? 'Sign out' : 'Sign in'}
        </button>
      </div>

      {/* Main Mobile Frame */}
      <div style={{ position: 'relative', width: '100%', maxWidth: '390px', height: '740px', background: '#ffffff', borderRadius: '36px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)', border: '6px solid #0f172a', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        {/* Top White Header */}
        <div style={{ background: '#ffffff', padding: '16px 16px 12px', boxShadow: '0 4px 12px rgba(0,0,0,0.06)', zIndex: 30, flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: activeTab === 'home' ? '10px' : 0, padding: '0 4px' }}>
            {/* Geometric S Emblem + ShopSilo Text */}
            <div
              onClick={() => { setActiveTab('home'); setShowNotifications(false); }}
              style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
            >
              <div style={{ width: '34px', height: '34px', borderRadius: '10px', background: 'linear-gradient(135deg, #0f172a, #082f49)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="20" height="20" viewBox="0 0 48 48" fill="none">
                  <path d="M34 13.5C34 10.4624 31.5376 8 28.5 8H19.5C15.3579 8 12 11.3579 12 15.5C12 19.6421 15.3579 23 19.5 23H28.5C30.433 23 32 24.567 32 26.5" stroke="#38bdf8" strokeWidth="5.2" strokeLinecap="round" />
                  <path d="M14 34.5C14 37.5376 16.4624 40 19.5 40H28.5C32.6421 40 36 36.6421 36 32.5C36 28.3579 32.6421 25 28.5 25H19.5C17.567 25 16 23.433 16 21.5" stroke="#14b8a6" strokeWidth="5.2" strokeLinecap="round" />
                </svg>
              </div>
              <div style={{ fontSize: '24px', fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1 }}>
                <span style={{ color: '#115e59' }}>Shop</span>
                <span style={{ color: '#d97706' }}>Silo</span>
              </div>
            </div>

            {/* Right Icons: Notification Bell + Cart */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                type="button"
                onClick={() => setShowNotifications((prev) => !prev)}
                aria-label="Notifications"
                style={{ position: 'relative', width: '36px', height: '36px', borderRadius: '9999px', background: '#f4f4f5', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#292524', cursor: 'pointer' }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2a7 7 0 00-7 7v4.586l-1.707 1.707A1 1 0 004 17h16a1 1 0 00.707-1.707L19 13.586V9a7 7 0 00-7-7zm0 20a3 3 0 01-2.83-2h5.66A3 3 0 0112 22z" />
                </svg>
                {unreadCount > 0 && (
                  <span style={{ position: 'absolute', top: '6px', right: '6px', width: '8px', height: '8px', borderRadius: '9999px', background: '#dc2626', border: '2px solid #fff' }} />
                )}
              </button>

              <button
                type="button"
                onClick={() => { setActiveTab('cart'); setShowNotifications(false); }}
                aria-label="Open Cart"
                style={{ position: 'relative', width: '36px', height: '36px', borderRadius: '9999px', background: '#f0fdfa', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#115e59', cursor: 'pointer' }}
              >
                <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
                {totalItems > 0 && (
                  <span style={{ position: 'absolute', top: '-4px', right: '-4px', width: '16px', height: '16px', borderRadius: '9999px', background: '#d97706', color: '#fff', fontSize: '10px', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {totalItems}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Search Bar */}
          {activeTab === 'home' && (
            <div style={{ position: 'relative' }}>
              <svg
                width="16"
                height="16"
                style={{ color: '#57534e', position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2.2"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 104.5 4.5a7.5 7.5 0 0012.15 12.15z" />
              </svg>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search eco bags, totes..."
                style={{ width: '100%', height: '40px', paddingLeft: '38px', paddingRight: '30px', background: '#f4f4f5', borderRadius: '16px', border: '1px solid #d6d3d1', fontSize: '14px', color: '#1c1917', boxSizing: 'border-box', outline: 'none' }}
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', fontSize: '14px', fontWeight: 700, color: '#78716c', cursor: 'pointer' }}
                >
                  ×
                </button>
              )}
            </div>
          )}
        </div>

        {/* Dropdown Notification Panel */}
        {showNotifications && (
          <div style={{ position: 'absolute', top: '74px', right: '12px', left: '12px', background: '#ffffff', borderRadius: '16px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.15)', border: '1px solid #e7e5e4', padding: '12px', zIndex: 40 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '8px', marginBottom: '8px', borderBottom: '1px solid #f5f5f4' }}>
              <span style={{ fontSize: '12px', fontWeight: 700, color: '#1c1917' }}>Notifications ({unreadCount})</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {unreadCount > 0 && (
                  <button onClick={markAllRead} style={{ background: 'none', border: 'none', fontSize: '11px', fontWeight: 600, color: '#115e59', cursor: 'pointer' }}>
                    Mark all read
                  </button>
                )}
                <button onClick={() => setShowNotifications(false)} style={{ background: 'none', border: 'none', fontSize: '14px', fontWeight: 700, color: '#a8a29e', cursor: 'pointer' }}>
                  ×
                </button>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '190px', overflowY: 'auto' }}>
              {notifications.map((item) => (
                <div key={item.id} style={{ padding: '10px', borderRadius: '12px', fontSize: '12px', background: item.unread ? '#f0fdfa' : '#fafaf9', border: item.unread ? '1px solid #ccfbf1' : 'none' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontWeight: 700, color: '#1c1917' }}>{item.title}</span>
                    <span style={{ fontSize: '10px', color: '#a8a29e' }}>{item.time}</span>
                  </div>
                  <p style={{ fontSize: '11px', color: '#57534e', margin: '4px 0 0' }}>{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Scrollable Content Area */}
        <div style={{ flex: 1, overflowY: 'auto', background: '#fafaf9' }}>
          {activeTab === 'home' && (
            <>
              {/* Hero Carousel */}
              <div style={{ position: 'relative', height: '250px', background: '#dfd9cc', overflow: 'hidden', userSelect: 'none' }}>
                <button
                  type="button"
                  onClick={nextSlide}
                  aria-label="Slide next"
                  style={{ position: 'absolute', left: '-56px', top: '50%', transform: 'translateY(-50%) rotate(45deg)', width: '112px', height: '112px', background: 'rgba(168, 162, 158, 0.9)', border: '6px solid #000', boxShadow: '0 4px 6px rgba(0,0,0,0.15)', cursor: 'pointer', zIndex: 20, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <span style={{ transform: 'rotate(-45deg) translate(20px, -20px)', color: '#fff', fontWeight: 700, fontSize: '16px' }}>›</span>
                </button>

                <div style={{ display: 'flex', height: '100%', transition: 'transform 0.5s ease-out', transform: `translateX(-${currentSlide * 85}%)` }}>
                  {SLIDES.map((slide, idx) => (
                    <div
                      key={slide.id}
                      onClick={() => setCurrentSlide(idx)}
                      style={{ width: '85%', flexShrink: 0, height: '100%', background: slide.bg, borderRight: '2px solid rgba(255,255,255,0.6)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', cursor: 'pointer', overflow: 'hidden' }}
                    >
                      {slide.isRealBag ? (
                        <img src={bagImg} alt="ShopSilo Explore Plus Bag" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <div style={{ padding: '0 24px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                          <span style={{ padding: '2px 10px', borderRadius: '9999px', background: 'rgba(0,0,0,0.1)', fontSize: '10px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#292524' }}>
                            {slide.badge}
                          </span>
                          <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#1c1917', margin: '8px 0 4px' }}>{slide.title}</h2>
                          <p style={{ fontSize: '12px', color: '#44403c', margin: 0 }}>{slide.subtitle}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div style={{ position: 'absolute', bottom: '10px', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '6px', zIndex: 20 }}>
                  {SLIDES.map((s, idx) => (
                    <button
                      key={s.id}
                      onClick={() => setCurrentSlide(idx)}
                      style={{ height: '6px', width: idx === currentSlide ? '20px' : '6px', borderRadius: '9999px', border: 'none', background: idx === currentSlide ? '#1c1917' : 'rgba(28,25,23,0.35)', cursor: 'pointer', padding: 0, transition: 'all 0.2s' }}
                    />
                  ))}
                </div>
              </div>

              {/* Why ShopSilo ? Section */}
              <div style={{ background: '#44403c', padding: '12px 14px' }}>
                <h3 style={{ color: '#fef9c3', fontSize: '16px', fontWeight: 500, margin: '0 0 8px 2px' }}>Why ShopSilo ?</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={() => setActiveCard(activeCard?.id === 'eco' ? null : FEATURE_CARDS[0])}
                    style={{ height: '80px', borderRadius: '12px', background: '#ffffff', padding: '6px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', border: activeCard?.id === 'eco' ? '2px solid #fbbf24' : 'none', cursor: 'pointer' }}
                  >
                    <span style={{ fontSize: '18px' }}>🌿</span>
                    <span style={{ fontSize: '10px', fontWeight: 600, color: '#292524', marginTop: '2px' }}>Eco Friendly</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveCard(activeCard?.id === 'safe' ? null : FEATURE_CARDS[1])}
                    style={{ height: '80px', borderRadius: '12px', background: '#115e59', padding: '6px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', border: activeCard?.id === 'safe' ? '2px solid #fbbf24' : 'none', cursor: 'pointer' }}
                  >
                    <span style={{ fontSize: '18px' }}>🛡️</span>
                    <span style={{ fontSize: '10px', fontWeight: 600, color: '#ffffff', marginTop: '2px' }}>Swift & Safe</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveCard(activeCard?.id === '247' ? null : FEATURE_CARDS[2])}
                    style={{ height: '80px', borderRadius: '12px', background: 'rgba(28,25,23,0.7)', border: activeCard?.id === '247' ? '2px solid #fbbf24' : '1px solid rgba(255,255,255,0.15)', padding: '6px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                  >
                    <span style={{ fontSize: '11px', fontWeight: 700, color: '#fcd34d', border: '1px solid rgba(252,211,77,0.6)', borderRadius: '9999px', padding: '2px 6px' }}>24/7</span>
                    <span style={{ fontSize: '10px', fontWeight: 600, color: '#fef9c3', marginTop: '4px' }}>Always Open</span>
                  </button>
                </div>

                {activeCard && (
                  <div style={{ marginTop: '8px', padding: '6px 12px', borderRadius: '8px', background: 'rgba(255,255,255,0.95)', fontSize: '11px', color: '#292524', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span>{activeCard.detail}</span>
                    <button onClick={() => setActiveCard(null)} style={{ marginLeft: '8px', background: 'none', border: 'none', fontWeight: 700, color: '#78716c', cursor: 'pointer' }}>×</button>
                  </div>
                )}
              </div>

              {/* Featured Carry Collection */}
              <div style={{ padding: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                  <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#1c1917', margin: 0 }}>Featured Carry Collection</h3>
                  <span style={{ fontSize: '11px', fontWeight: 500, color: '#115e59' }}>{filteredProducts.length} items</span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
                  {filteredProducts.map((product) => {
                    const qty = cart[product.id] || 0;
                    return (
                      <div key={product.id} style={{ background: '#ffffff', borderRadius: '16px', border: '1px solid #e7e5e4', padding: '10px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                        <div>
                          <div style={{ position: 'relative', height: '96px', borderRadius: '12px', background: 'rgba(223,217,204,0.7)', overflow: 'hidden', marginBottom: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            {product.usesRealBag ? (
                              <img src={bagImg} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            ) : (
                              <div style={{ textAlign: 'center', padding: '0 8px' }}>
                                <span style={{ fontSize: '24px' }}>🛍️</span>
                                <p style={{ fontSize: '9px', fontWeight: 600, color: '#57534e', margin: '2px 0 0' }}>{product.material}</p>
                              </div>
                            )}
                            <span style={{ position: 'absolute', top: '6px', left: '6px', padding: '2px 6px', borderRadius: '6px', background: '#115e59', color: '#fff', fontSize: '9px', fontWeight: 600 }}>
                              {product.tag}
                            </span>
                          </div>
                          <h4 style={{ fontSize: '12px', fontWeight: 700, color: '#1c1917', margin: 0 }}>{product.name}</h4>
                          <p style={{ fontSize: '10px', color: '#78716c', margin: '2px 0 0' }}>{product.material}</p>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '10px', paddingTop: '8px', borderTop: '1px solid #f5f5f4' }}>
                          <span style={{ fontSize: '14px', fontWeight: 700, color: '#115e59' }}>₹{product.price}</span>
                          {qty === 0 ? (
                            <button
                              type="button"
                              onClick={() => addToCart(product.id)}
                              style={{ padding: '4px 10px', borderRadius: '8px', border: 'none', background: '#d97706', color: '#fff', fontSize: '11px', fontWeight: 600, cursor: 'pointer' }}
                            >
                              + Add
                            </button>
                          ) : (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: '#f0fdfa', border: '1px solid rgba(17,94,89,0.3)', borderRadius: '8px', padding: '2px 6px' }}>
                              <button onClick={() => updateQty(product.id, -1)} style={{ background: 'none', border: 'none', fontSize: '12px', fontWeight: 700, color: '#115e59', cursor: 'pointer', padding: '0 2px' }}>−</button>
                              <span style={{ fontSize: '12px', fontWeight: 700, color: '#1c1917' }}>{qty}</span>
                              <button onClick={() => updateQty(product.id, 1)} style={{ background: 'none', border: 'none', fontSize: '12px', fontWeight: 700, color: '#115e59', cursor: 'pointer', padding: '0 2px' }}>+</button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {/* CART TAB */}
          {activeTab === 'cart' && (
            <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', height: '100%', boxSizing: 'border-box' }}>
              <h2 style={{ fontSize: '16px', fontWeight: 700, color: '#1c1917', margin: '0 0 12px' }}>Your Shopping Bag ({totalItems})</h2>
              {orderPlaced ? (
                <div style={{ margin: 'auto 0', textAlign: 'center', background: '#f0fdfa', border: '1px solid #99f6e4', borderRadius: '16px', padding: '20px' }}>
                  <div style={{ fontSize: '28px', marginBottom: '8px' }}>✅</div>
                  <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#115e59', margin: 0 }}>Order Confirmed!</h3>
                  <p style={{ fontSize: '12px', color: '#57534e', margin: '6px 0 16px' }}>Your eco-friendly ShopSilo package is being prepared for swift dispatch.</p>
                  <button onClick={() => { setOrderPlaced(false); setActiveTab('home'); }} style={{ padding: '8px 16px', borderRadius: '12px', border: 'none', background: '#115e59', color: '#fff', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>
                    Continue Shopping
                  </button>
                </div>
              ) : totalItems === 0 ? (
                <div style={{ margin: 'auto 0', textAlign: 'center', padding: '40px 0' }}>
                  <p style={{ fontSize: '14px', fontWeight: 600, color: '#57534e', margin: 0 }}>Your bag is empty</p>
                  <p style={{ fontSize: '12px', color: '#a8a29e', margin: '4px 0 16px' }}>Add sustainable totes and carry bags from Home.</p>
                  <button onClick={() => setActiveTab('home')} style={{ padding: '8px 16px', borderRadius: '12px', border: 'none', background: '#d97706', color: '#fff', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>
                    Browse Products
                  </button>
                </div>
              ) : (
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {PRODUCTS.filter((p) => cart[p.id] > 0).map((item) => (
                      <div key={item.id} style={{ background: '#ffffff', borderRadius: '12px', border: '1px solid #e7e5e4', padding: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div>
                          <h4 style={{ fontSize: '12px', fontWeight: 700, color: '#1c1917', margin: 0 }}>{item.name}</h4>
                          <p style={{ fontSize: '11px', color: '#115e59', fontWeight: 600, margin: '2px 0 0' }}>₹{item.price} × {cart[item.id]}</p>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#f5f5f4', borderRadius: '8px', padding: '4px 8px' }}>
                          <button onClick={() => updateQty(item.id, -1)} style={{ background: 'none', border: 'none', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}>−</button>
                          <span style={{ fontSize: '12px', fontWeight: 700 }}>{cart[item.id]}</span>
                          <button onClick={() => updateQty(item.id, 1)} style={{ background: 'none', border: 'none', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}>+</button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div style={{ background: '#ffffff', borderRadius: '16px', border: '1px solid #e7e5e4', padding: '14px', marginTop: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#57534e', marginBottom: '4px' }}>
                      <span>Eco Packaging</span>
                      <span style={{ color: '#047857', fontWeight: 600 }}>FREE</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', fontWeight: 700, color: '#1c1917', paddingTop: '8px', borderTop: '1px solid #f5f5f4' }}>
                      <span>Total</span>
                      <span style={{ color: '#115e59' }}>₹{cartTotal}</span>
                    </div>
                    <button
                      onClick={() => { setCart({}); setOrderPlaced(true); }}
                      style={{ width: '100%', marginTop: '12px', padding: '10px', borderRadius: '12px', border: 'none', background: '#115e59', color: '#fff', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}
                    >
                      Checkout Now • ₹{cartTotal}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* PROFILE TAB */}
          {activeTab === 'profile' && (
            <div style={{ padding: '16px' }}>
              <div style={{ background: '#ffffff', borderRadius: '16px', border: '1px solid #e7e5e4', padding: '16px', textAlign: 'center' }}>
                <div style={{ width: '56px', height: '56px', borderRadius: '9999px', background: '#f0fdfa', border: '2px solid #115e59', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', fontWeight: 700, color: '#115e59' }}>
                  {(userEmail?.[0] || 'S').toUpperCase()}
                </div>
                <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#1c1917', margin: '10px 0 4px' }}>{userEmail}</h3>
                <span style={{ display: 'inline-block', padding: '2px 10px', borderRadius: '9999px', background: '#fef3c7', color: '#d97706', fontSize: '10px', fontWeight: 700 }}>
                  Explore Plus Member
                </span>
              </div>
              <div style={{ marginTop: '12px', background: '#ffffff', borderRadius: '16px', border: '1px solid #e7e5e4', fontSize: '12px' }}>
                <div style={{ padding: '12px', display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f5f5f4' }}>
                  <span style={{ color: '#57534e' }}>Eco Plastic Saved</span>
                  <span style={{ fontWeight: 700, color: '#047857' }}>1.4 kg</span>
                </div>
                <div style={{ padding: '12px', display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#57534e' }}>24/7 Support</span>
                  <span style={{ fontWeight: 600, color: '#115e59' }}>Active</span>
                </div>
              </div>
              <button
                onClick={handleAuthAction}
                style={{ width: '100%', marginTop: '16px', padding: '10px', borderRadius: '12px', border: 'none', background: '#1c1917', color: '#fff', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
              >
                {isAuthenticated ? 'Sign Out' : 'Sign In'}
              </button>
            </div>
          )}
        </div>

        {/* Bottom Mobile Navigation Bar */}
        <div style={{ background: '#ffffff', borderTop: '1px solid #e7e5e4', padding: '8px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
          <button
            type="button"
            onClick={() => { setActiveTab('home'); setShowNotifications(false); }}
            style={{ background: 'none', border: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px', fontSize: '10px', fontWeight: 600, color: activeTab === 'home' ? '#115e59' : '#a8a29e', cursor: 'pointer' }}
          >
            <span style={{ fontSize: '16px' }}>🏠</span>
            <span>Home</span>
          </button>

          <button
            type="button"
            onClick={() => { setActiveTab('cart'); setShowNotifications(false); }}
            style={{ background: 'none', border: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px', fontSize: '10px', fontWeight: 600, color: activeTab === 'cart' ? '#115e59' : '#a8a29e', cursor: 'pointer' }}
          >
            <span style={{ fontSize: '16px' }}>🛍️</span>
            <span>Cart {totalItems > 0 ? `(${totalItems})` : ''}</span>
          </button>

          <button
            type="button"
            onClick={() => { setActiveTab('profile'); setShowNotifications(false); }}
            style={{ background: 'none', border: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px', fontSize: '10px', fontWeight: 600, color: activeTab === 'profile' ? '#115e59' : '#a8a29e', cursor: 'pointer' }}
          >
            <span style={{ fontSize: '16px' }}>👤</span>
            <span>Profile</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExploreShopsScreen;
