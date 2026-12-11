import React from 'react';
import Navbar from '../layout/Navbar';
import Footer from './Footer';

const Layout = ({ children }) => {
  return (
    <div className="site-layout-wrapper d-flex flex-column min-vh-100 bg-white">
      <Navbar />
      <main className="flex-grow-1">
        {children}
      </main>
      <Footer />
    </div>
  );
};

export default Layout;
