import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import API_URL from '../config';

const Register = ({ setUser }) => {
  const [formData, setFormData] = useState({ name:'', email:'', password:'', confirmPassword:'', role:'user', companyName:'' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const handleChange = e => setFormData({...formData, [e.target.name]: e.target.value});

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true); setError('');
    if (formData.password !== formData.confirmPassword) { setError('Passwords do not match'); setLoading(false); return; }
    try {
      const res = await fetch(`${API_URL}/api/users/register`, {
        method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ name:formData.name, email:formData.email, password:formData.password, role:formData.role, companyName:formData.role==='company'?formData.companyName:undefined }),
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        setUser(data.user);
        navigate('/dashboard');
      } else setError(data.message);
    } catch { setError('Registration failed.'); }
    finally { setLoading(false); }
  };

  return (
    <div>
      <Navbar />
      <div className="auth-container">
        <div className="auth-card">
          <h2>Create Account</h2>
          {error && <div className="error-message">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group"><label>Name</label><input type="text" name="name" value={formData.name} onChange={handleChange} required placeholder="Your name" /></div>
            <div className="form-group"><label>Email</label><input type="email" name="email" value={formData.email} onChange={handleChange} required placeholder="you@example.com" /></div>
            <div className="form-group"><label>Role</label>
              <select name="role" value={formData.role} onChange={handleChange}>
                <option value="user">User</option><option value="company">Company</option>
              </select>
            </div>
            {formData.role === 'company' && <div className="form-group"><label>Company Name</label><input type="text" name="companyName" value={formData.companyName} onChange={handleChange} required placeholder="Your company" /></div>}
            <div className="form-group"><label>Password</label><input type="password" name="password" value={formData.password} onChange={handleChange} required placeholder="••••••••" /></div>
            <div className="form-group"><label>Confirm Password</label><input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} required placeholder="••••••••" /></div>
            <button type="submit" disabled={loading} className="btn-primary" style={{width:'100%',justifyContent:'center'}}>{loading ? 'Creating...' : 'Register'}</button>
          </form>
          <p className="auth-link">Already have an account? <Link to="/login">Login here</Link></p>
        </div>
      </div>
      <Footer />
    </div>
  );
};
export default Register;
