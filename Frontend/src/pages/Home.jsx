import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import FeaturedProducts from '../components/common/FeaturedProducts';
import LatestProducts from '../components/common/LatestProducts';
import StoreLocation from '../components/common/StoreLocation';
import banner from '../assets/Images/hero-wallpaper.jpg';

const Home = () => {
  const location = useLocation();

  useEffect(() => {
    if (location.hash === '#store-location' || location.search.includes('map=true')) {
      const el = document.getElementById('store-location');
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 150);
      }
    }
  }, [location]);

  return (
    <div className="purewear-page-wrapper">
      {/* 1 & 2. Announcement Bar & Navbar */}
      <Navbar />

      {/* 3. HERO SECTION */}
      <section className="purewear-hero">
        <div
          className="purewear-hero-bg"
          style={{ backgroundImage: `url(${banner})` }}
          aria-hidden="true"
        ></div>
        <div className="purewear-hero-overlay"></div>

        <div className="purewear-hero-container">
          <div className="purewear-hero-content">
            <h1 className="purewear-hero-headline">
              <span>Walls That</span>
              <span>Tell Your Story</span>
            </h1>

            <p className="purewear-hero-subline">
              Unique, Beautiful, Quality Wallpapers
            </p>

            <div className="purewear-hero-actions">
              <Link to="/shop" className="purewear-hero-btn">
                Shop Now
              </Link>
              <Link to="/visualizer" className="purewear-hero-btn-outline">
                Try It On Your Wall
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Connected Storefront Sections (Modules A-N, Steps 1-25) */}
      <main className="purewear-main-content">
        <FeaturedProducts />
        <LatestProducts />
        <StoreLocation />
      </main>

      {/* Footer */}
      <footer className="purewear-footer">
        <div className="container py-4 text-center">
          <p className="mb-1 text-white-50 small">
            © {new Date().getFullYear()} <strong>Wallpaper Homes Kenya</strong>. All rights reserved.
          </p>
          <p className="mb-0 text-white-50 small">
            Westlands Commercial Center, Ring Road, Nairobi • Delivery Across Kenya
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Home;
