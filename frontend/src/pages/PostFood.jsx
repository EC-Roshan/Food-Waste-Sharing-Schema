import React, { useState, useContext } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const PostFood = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    quantity: '',
    expiry_date: '',
    category_id: '1'
  });

  if (!user) {
    return <Navigate to="/auth" />;
  }

  const onChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/listings', formData);
      navigate('/dashboard');
    } catch (err) {
      alert('Error posting food listing');
    }
  };

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <h2 style={{ marginBottom: '1.5rem', color: 'var(--text-primary)' }}>Post Surplus Food</h2>
      <div className="card">
        <form onSubmit={onSubmit}>
          <div className="form-group">
            <label className="form-label">Food Title</label>
            <input type="text" name="title" className="form-control" value={formData.title} onChange={onChange} required placeholder="e.g., 3 Loaves of Bread" />
          </div>
          
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea name="description" className="form-control" rows="4" value={formData.description} onChange={onChange} required placeholder="Describe the condition, dietary info, etc."></textarea>
          </div>
          
          <div className="grid grid-cols-2" style={{ gap: '1rem', marginBottom: '1rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Quantity</label>
              <input type="text" name="quantity" className="form-control" value={formData.quantity} onChange={onChange} required placeholder="e.g., 2 kg, 5 boxes" />
            </div>
            
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Category</label>
              <select name="category_id" className="form-control" value={formData.category_id} onChange={onChange}>
                <option value="1">Produce</option>
                <option value="2">Bakery</option>
                <option value="3">Dairy</option>
                <option value="4">Prepared Meals</option>
                <option value="5">Pantry</option>
              </select>
            </div>
          </div>
          
          <div className="form-group">
            <label className="form-label">Expiry Date</label>
            <input type="date" name="expiry_date" className="form-control" value={formData.expiry_date} onChange={onChange} required />
          </div>
          
          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>List Food for Sharing</button>
        </form>
      </div>
    </div>
  );
};

export default PostFood;
