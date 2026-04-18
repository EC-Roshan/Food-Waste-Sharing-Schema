import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { MapPin, Clock, Package } from 'lucide-react';

const FoodListings = () => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    const fetchListings = async () => {
      try {
        const res = await axios.get('/listings');
        setListings(res.data);
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };
    fetchListings();
  }, []);

  const handleRequest = async (listingId) => {
    if (!user) {
      alert("Please login to request food.");
      return;
    }
    try {
      await axios.post('/requests', { listing_id: listingId });
      alert("Request sent successfully! The owner will be notified.");
    } catch (err) {
      alert(err.response?.data?.msg || "Error sending request");
    }
  };

  if (loading) return <div>Loading available food...</div>;

  return (
    <div>
      <h2 style={{ marginBottom: '2rem', fontSize: '2rem', color: 'var(--text-primary)' }}>Available Food Near You</h2>
      
      {listings.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <p style={{ color: 'var(--text-secondary)' }}>No food listings available at the moment.</p>
        </div>
      ) : (
        <div className="grid grid-cols-3">
          {listings.map(listing => (
            <div key={listing.id} className="card" style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ marginBottom: '1rem' }}>
                <span className="badge badge-success" style={{ marginBottom: '0.5rem' }}>{listing.category_name || 'General'}</span>
                <h3 style={{ fontSize: '1.25rem' }}>{listing.title}</h3>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>Posted by {listing.user_name}</p>
              </div>
              
              <p style={{ flex: 1, marginBottom: '1.5rem', color: 'var(--text-primary)' }}>{listing.description}</p>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.5rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Package size={16}/> Quantity: {listing.quantity}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Clock size={16}/> Expires: {new Date(listing.expiry_date).toLocaleDateString()}</div>
              </div>

              <button 
                onClick={() => handleRequest(listing.id)} 
                className="btn btn-primary" 
                style={{ width: '100%' }}
                disabled={user && user.id === listing.user_id}
              >
                {user && user.id === listing.user_id ? "Your Listing" : "Request Food"}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FoodListings;
