import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import LoginRegister from './pages/LoginRegister';
import FoodListings from './pages/FoodListings';
import PostFood from './pages/PostFood';
import UserDashboard from './pages/UserDashboard';
import './index.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="app">
          <Navbar />
          <div className="page-wrapper container">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/auth" element={<LoginRegister />} />
              <Route path="/listings" element={<FoodListings />} />
              <Route path="/post-food" element={<PostFood />} />
              <Route path="/dashboard" element={<UserDashboard />} />
            </Routes>
          </div>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
