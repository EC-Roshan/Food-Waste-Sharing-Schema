import React from 'react';
import { Link } from 'react-router-dom';
import { HeartHandshake, Utensils, Globe } from 'lucide-react';

const Home = () => {
  return (
    <div>
      <div className="hero">
        <h1>Share Food, Save the Planet.</h1>
        <p>Join our community platform to reduce food waste by sharing surplus food with neighbors and local organizations.</p>
        <Link to="/listings" className="btn btn-secondary" style={{ backgroundColor: 'white', color: 'var(--primary-color)', fontSize: '1.125rem', padding: '0.75rem 1.5rem' }}>
          Explore Available Food
        </Link>
      </div>

      <div className="grid grid-cols-3" style={{ marginTop: '4rem', marginBottom: '4rem' }}>
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem', color: 'var(--primary-color)' }}>
            <Utensils size={48} />
          </div>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>List Surplus Food</h3>
          <p style={{ color: 'var(--text-secondary)' }}>Have extra food from an event or overcooking? List it easily and let others request it.</p>
        </div>
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem', color: 'var(--secondary-color)' }}>
            <HeartHandshake size={48} />
          </div>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Help the Community</h3>
          <p style={{ color: 'var(--text-secondary)' }}>Provide food to those who need it or simply share a meal with a neighbor to build connections.</p>
        </div>
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem', color: 'var(--success-color)' }}>
            <Globe size={48} />
          </div>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Reduce Waste</h3>
          <p style={{ color: 'var(--text-secondary)' }}>Every meal shared is a meal saved from the landfill. Help us build a sustainable future.</p>
        </div>
      </div>
    </div>
  );
};

export default Home;
