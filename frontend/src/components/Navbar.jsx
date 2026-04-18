import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Leaf, User, LogOut, PlusCircle, List } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="container navbar-container">
        <Link to="/" className="nav-brand">
          <Leaf size={24} />
          <span>FoodShare</span>
        </Link>
        <div className="nav-links">
          <Link to="/listings" className="nav-link">Browse Food</Link>
          {user ? (
            <>
              <Link to="/post-food" className="nav-link btn btn-primary" style={{color: 'white'}}>
                <PlusCircle size={16} style={{marginRight: '0.5rem'}}/> Post Food
              </Link>
              <Link to="/dashboard" className="nav-link" title="Dashboard">
                <User size={20} />
              </Link>
              <button onClick={handleLogout} className="btn btn-secondary" title="Logout">
                <LogOut size={16} />
              </button>
            </>
          ) : (
            <Link to="/auth" className="btn btn-primary">Login / Register</Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
