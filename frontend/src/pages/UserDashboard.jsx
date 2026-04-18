import React, { useState, useEffect, useContext } from 'react';
import { Navigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Check, X, Trash2, Bell } from 'lucide-react';

const UserDashboard = () => {
  const { user } = useContext(AuthContext);
  const [myListings, setMyListings] = useState([]);
  const [requestsReceived, setRequestsReceived] = useState([]);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (!user) return;
    
    const fetchData = async () => {
      try {
        const [listingsRes, requestsRes, notifRes] = await Promise.all([
          axios.get('/listings/user/me'),
          axios.get('/requests/received'),
          axios.get('/notifications')
        ]);
        setMyListings(listingsRes.data);
        setRequestsReceived(requestsRes.data);
        setNotifications(notifRes.data);
      } catch (err) {
        console.error("Error fetching dashboard data", err);
      }
    };
    fetchData();
  }, [user]);

  if (!user) return <Navigate to="/auth" />;

  const handleRequestStatus = async (reqId, status) => {
    try {
      await axios.put(`/requests/${reqId}/status`, { status });
      setRequestsReceived(requestsReceived.map(r => r.id === reqId ? { ...r, status } : r));
      // Refresh listings if accepted (to show claimed)
      if (status === 'accepted') {
        const listingsRes = await axios.get('/listings/user/me');
        setMyListings(listingsRes.data);
      }
    } catch (err) {
      alert("Error updating request status");
    }
  };

  const markNotifRead = async (notifId) => {
    try {
      await axios.put(`/notifications/${notifId}/read`);
      setNotifications(notifications.map(n => n.id === notifId ? { ...n, is_read: true } : n));
    } catch (err) {}
  };

  const deleteListing = async (listingId) => {
    if (!window.confirm("Are you sure you want to delete this listing?")) return;
    try {
      await axios.delete(`/listings/${listingId}`);
      setMyListings(myListings.filter(l => l.id !== listingId));
    } catch (err) {
      alert("Error deleting listing");
    }
  };

  return (
    <div>
      <h2 style={{ marginBottom: '2rem', fontSize: '2rem' }}>Welcome, {user.name}</h2>
      
      <div className="grid grid-cols-3">
        {/* Left Column: Listings */}
        <div style={{ gridColumn: 'span 2' }}>
          <h3 style={{ marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>Your Food Listings</h3>
          {myListings.length === 0 ? <p>You have not posted any food yet.</p> : (
            <div className="grid grid-cols-2">
              {myListings.map(listing => (
                <div key={listing.id} className="card" style={{ position: 'relative' }}>
                  <button onClick={() => deleteListing(listing.id)} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', color: 'var(--danger-color)', cursor: 'pointer' }}>
                    <Trash2 size={18} />
                  </button>
                  <span className={`badge ${listing.status === 'available' ? 'badge-success' : 'badge-warning'}`} style={{ marginBottom: '0.5rem' }}>
                    {listing.status}
                  </span>
                  <h4>{listing.title}</h4>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Expires: {new Date(listing.expiry_date).toLocaleDateString()}</p>
                </div>
              ))}
            </div>
          )}

          <h3 style={{ marginTop: '3rem', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>Requests for Your Food</h3>
          {requestsReceived.length === 0 ? <p>No one has requested your food yet.</p> : (
            <div className="grid grid-cols-1" style={{ gap: '1rem' }}>
              {requestsReceived.map(req => (
                <div key={req.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem' }}>
                  <div>
                    <strong>{req.requester_name}</strong> requested <strong>{req.listing_title}</strong>
                    <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Status: {req.status}</div>
                  </div>
                  {req.status === 'pending' && (
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button onClick={() => handleRequestStatus(req.id, 'accepted')} className="btn btn-primary" style={{ padding: '0.5rem' }}><Check size={16}/></button>
                      <button onClick={() => handleRequestStatus(req.id, 'rejected')} className="btn btn-danger" style={{ padding: '0.5rem' }}><X size={16}/></button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Notifications */}
        <div>
          <h3 style={{ marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Bell size={20} /> Notifications
          </h3>
          {notifications.length === 0 ? <p>No notifications.</p> : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {notifications.map(notif => (
                <div key={notif.id} className="card" style={{ padding: '1rem', backgroundColor: notif.is_read ? 'var(--bg-color)' : 'var(--surface-color)', borderLeft: notif.is_read ? 'none' : '4px solid var(--primary-color)' }}>
                  <p style={{ fontSize: '0.875rem' }}>{notif.message}</p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                    <span>{new Date(notif.created_at).toLocaleDateString()}</span>
                    {!notif.is_read && (
                      <button onClick={() => markNotifRead(notif.id)} style={{ background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: '0.75rem' }}>Mark Read</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
