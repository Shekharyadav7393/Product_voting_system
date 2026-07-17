import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import API_URL from '../config';

const AdminPanel = ({ user, logout }) => {
  const navigate = useNavigate();
  const [tab, setTab] = useState('categories');
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [votes, setVotes] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [formData, setFormData] = useState({});
  const token = localStorage.getItem('token');
  const headers = { 'Content-Type':'application/json', 'Authorization':`Bearer ${token}` };

  // Admin-only protection
  useEffect(() => {
    if (!user || user.role !== 'admin') { navigate('/'); return; }
  }, [user, navigate]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (user?.role === 'admin') loadData(); }, [tab]);

  const loadData = async () => {
    setLoading(true);
    try {
      if (tab === 'categories') {
        const r = await fetch(`${API_URL}/api/categories`); setCategories(await r.json());
      } else if (tab === 'subcategories') {
        const [r1, r2] = await Promise.all([fetch(`${API_URL}/api/subcategories`), fetch(`${API_URL}/api/categories`)]);
        setSubcategories(await r1.json()); setCategories(await r2.json());
      } else if (tab === 'products') {
        const r = await fetch(`${API_URL}/api/products`); setProducts(await r.json());
      } else if (tab === 'comments') {
        const r = await fetch(`${API_URL}/api/products`);
        const prods = await r.json();
        const allVotes = [];
        for (const p of (Array.isArray(prods) ? prods.slice(0,20) : [])) {
          try {
            const vr = await fetch(`${API_URL}/api/votes/product/${p._id}`);
            const vd = await vr.json();
            if (vd.votes) allVotes.push(...vd.votes.map(v => ({...v, productName: p.name})));
          } catch {}
        }
        setVotes(allVotes);
      } else if (tab === 'suggestions') {
        try { const r = await fetch(`${API_URL}/api/suggestions`, { headers }); setSuggestions(Array.isArray(await r.clone().json()) ? await r.json() : []); } catch { setSuggestions([]); }
      } else if (tab === 'settings') {
        try { const r = await fetch(`${API_URL}/api/settings`); setSettings(await r.json()); } catch {}
      }
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const handleSave = async () => {
    try {
      if (tab === 'categories') {
        const url = editItem ? `${API_URL}/api/categories/${editItem._id}` : `${API_URL}/api/categories/create`;
        await fetch(url, { method: editItem?'PUT':'POST', headers, body: JSON.stringify(formData) });
      } else if (tab === 'subcategories') {
        const url = editItem ? `${API_URL}/api/subcategories/update/${editItem._id}` : `${API_URL}/api/subcategories/create`;
        await fetch(url, { method: editItem?'PUT':'POST', headers, body: JSON.stringify(formData) });
      } else if (tab === 'products' && editItem) {
        await fetch(`${API_URL}/api/products/${editItem._id}`, { method:'PUT', headers, body: JSON.stringify(formData) });
      }
      setShowForm(false); setEditItem(null); setFormData({}); loadData();
    } catch (e) { alert('Error: ' + e.message); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure?')) return;
    try {
      if (tab === 'categories') await fetch(`${API_URL}/api/categories/${id}`, { method:'DELETE', headers });
      else if (tab === 'subcategories') await fetch(`${API_URL}/api/subcategories/delete/${id}`, { method:'DELETE', headers });
      else if (tab === 'products') await fetch(`${API_URL}/api/products/${id}`, { method:'DELETE', headers });
      loadData();
    } catch (e) { alert('Error: ' + e.message); }
  };

  const handleSettingsSave = async () => {
    try {
      await fetch(`${API_URL}/api/settings`, { method:'PUT', headers, body: JSON.stringify(settings) });
      alert('Settings saved! Refresh to see changes.');
    } catch { alert('Failed to save settings'); }
  };

  const startEdit = (item) => { setEditItem(item); setFormData({...item}); setShowForm(true); };
  const startAdd = () => {
    setEditItem(null);
    if (tab === 'categories') setFormData({ title:'', description:'' });
    else if (tab === 'subcategories') setFormData({ title:'', description:'', categoryId:'' });
    setShowForm(true);
  };

  if (!user || user.role !== 'admin') return <div className="auth-container"><div className="auth-card"><h2>⛔ Access Denied</h2><p style={{textAlign:'center',color:'var(--text2)'}}>Only admins can access this panel.</p><Link to="/" className="btn-primary" style={{display:'block',textAlign:'center',marginTop:20}}>Go Home</Link></div></div>;

  return (
    <div className="admin-container">
      <Navbar user={user} logout={logout} />
      <div className="admin-header"><h1>🛡️ Admin Panel</h1><p>Manage your platform</p></div>
      <div className="admin-content">
        <div className="admin-tabs">
          {['categories','subcategories','products','comments','suggestions','settings'].map(t => (
            <button key={t} className={`admin-tab ${tab===t?'active':''}`} onClick={() => {setTab(t);setShowForm(false);}}>
              {t==='categories'?'📂 Categories':t==='subcategories'?'📁 Subcategories':t==='products'?'📦 Products':t==='comments'?'💬 Comments':t==='suggestions'?'💡 Suggestions':'⚙️ Settings'}
            </button>
          ))}
        </div>

        <div className="admin-section">
          {loading && <div className="loading">Loading...</div>}

          {tab === 'categories' && !loading && (<>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:20}}>
              <h2>Categories ({(Array.isArray(categories)?categories:[]).length})</h2>
              <button className="admin-btn add" onClick={startAdd}>+ Add Category</button>
            </div>
            {showForm && (
              <div className="admin-form">
                <input placeholder="Category Title" value={formData.title||''} onChange={e => setFormData({...formData,title:e.target.value})} />
                <textarea placeholder="Description" value={formData.description||''} onChange={e => setFormData({...formData,description:e.target.value})} rows={3} />
                <div className="admin-form-actions">
                  <button className="admin-btn add" onClick={handleSave}>{editItem?'Update':'Create'}</button>
                  <button className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                </div>
              </div>
            )}
            <div className="admin-table-wrapper"><table className="admin-table"><thead><tr><th>Title</th><th>Description</th><th>Created</th><th>Actions</th></tr></thead>
              <tbody>{(Array.isArray(categories)?categories:[]).map(c => (
                <tr key={c._id}><td style={{fontWeight:600,color:'var(--text)'}}>{c.title}</td><td>{c.description||'-'}</td><td>{new Date(c.createdAt).toLocaleDateString()}</td>
                  <td style={{display:'flex',gap:6}}><button className="admin-btn edit" onClick={() => startEdit(c)}>Edit</button><button className="admin-btn delete" onClick={() => handleDelete(c._id)}>Delete</button></td></tr>
              ))}</tbody></table></div>
          </>)}

          {tab === 'subcategories' && !loading && (<>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:20}}>
              <h2>Subcategories ({(Array.isArray(subcategories)?subcategories:[]).length})</h2>
              <button className="admin-btn add" onClick={startAdd}>+ Add Subcategory</button>
            </div>
            {showForm && (
              <div className="admin-form">
                <input placeholder="Title" value={formData.title||''} onChange={e => setFormData({...formData,title:e.target.value})} />
                <textarea placeholder="Description" value={formData.description||''} onChange={e => setFormData({...formData,description:e.target.value})} rows={2} />
                <select value={formData.categoryId||''} onChange={e => setFormData({...formData,categoryId:e.target.value})}>
                  <option value="">Select Category</option>
                  {(Array.isArray(categories)?categories:[]).map(c => <option key={c._id} value={c._id}>{c.title}</option>)}
                </select>
                <div className="admin-form-actions">
                  <button className="admin-btn add" onClick={handleSave}>{editItem?'Update':'Create'}</button>
                  <button className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                </div>
              </div>
            )}
            <div className="admin-table-wrapper"><table className="admin-table"><thead><tr><th>Title</th><th>Category</th><th>Description</th><th>Actions</th></tr></thead>
              <tbody>{(Array.isArray(subcategories)?subcategories:[]).map(s => (
                <tr key={s._id}><td style={{fontWeight:600,color:'var(--text)'}}>{s.title}</td><td>{s.categoryId?.title||'-'}</td><td>{s.description||'-'}</td>
                  <td style={{display:'flex',gap:6}}><button className="admin-btn edit" onClick={() => startEdit(s)}>Edit</button><button className="admin-btn delete" onClick={() => handleDelete(s._id)}>Delete</button></td></tr>
              ))}</tbody></table></div>
          </>)}

          {tab === 'products' && !loading && (<>
            <h2>Products ({(Array.isArray(products)?products:[]).length})</h2>
            {showForm && editItem && (
              <div className="admin-form">
                <input placeholder="Name" value={formData.name||''} onChange={e => setFormData({...formData,name:e.target.value})} />
                <textarea placeholder="Description" value={formData.description||''} onChange={e => setFormData({...formData,description:e.target.value})} rows={3} />
                <select value={formData.status||'voting'} onChange={e => setFormData({...formData,status:e.target.value})}>
                  <option value="draft">Draft</option><option value="voting">Voting</option><option value="launched">Launched</option><option value="cancelled">Cancelled</option>
                </select>
                <div className="admin-form-actions"><button className="admin-btn add" onClick={handleSave}>Update</button><button className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button></div>
              </div>
            )}
            <div className="admin-table-wrapper"><table className="admin-table"><thead><tr><th>Name</th><th>Category</th><th>Status</th><th>Votes</th><th>Actions</th></tr></thead>
              <tbody>{(Array.isArray(products)?products:[]).map(p => (
                <tr key={p._id}><td style={{fontWeight:600,color:'var(--text)'}}>{p.name}</td><td>{p.category?.title||'-'}</td><td><span className={`status ${p.status}`}>{p.status}</span></td><td>👍{p.upvotes} 👎{p.downvotes}</td>
                  <td style={{display:'flex',gap:6}}><button className="admin-btn edit" onClick={() => startEdit(p)}>Edit</button><button className="admin-btn delete" onClick={() => handleDelete(p._id)}>Delete</button></td></tr>
              ))}</tbody></table></div>
          </>)}

          {tab === 'comments' && !loading && (<>
            <h2>All Comments ({votes.filter(v=>v.comment).length})</h2>
            {votes.filter(v=>v.comment).length === 0 && <p style={{color:'var(--text2)'}}>No comments yet.</p>}
            {votes.filter(v=>v.comment).map((v,i) => (
              <div key={i} className="comment-card"><h4>{v.user?.name||'User'} on "{v.productName}"</h4><p>Vote: {v.voteType==='upvote'?'👍':'👎'} {v.rating?`⭐${v.rating}/5`:''}</p><p style={{fontStyle:'italic'}}>"{v.comment}"</p><p className="comment-meta">{new Date(v.createdAt).toLocaleDateString()}</p></div>
            ))}
          </>)}

          {tab === 'suggestions' && !loading && (<>
            <h2>Suggestions ({suggestions.length})</h2>
            {suggestions.length === 0 && <p style={{color:'var(--text2)'}}>No suggestions yet.</p>}
            {suggestions.map((s,i) => (
              <div key={i} className="suggestion-card"><h4>{s.title||'Suggestion'}</h4><p>{s.description||s.content||s.message||''}</p><p className="comment-meta">By: {s.user?.name||'Anonymous'}</p></div>
            ))}
          </>)}

          {tab === 'settings' && !loading && (<>
            <h2>⚙️ Site Settings</h2>
            <div className="admin-form">
              <label style={{color:'var(--text2)',fontSize:13,fontWeight:500}}>Site Name</label>
              <input value={settings.siteName||''} onChange={e => setSettings({...settings,siteName:e.target.value})} />
              <label style={{color:'var(--text2)',fontSize:13,fontWeight:500}}>Hero Title</label>
              <input value={settings.heroTitle||''} onChange={e => setSettings({...settings,heroTitle:e.target.value})} />
              <label style={{color:'var(--text2)',fontSize:13,fontWeight:500}}>Hero Subtitle</label>
              <textarea value={settings.heroSubtitle||''} onChange={e => setSettings({...settings,heroSubtitle:e.target.value})} rows={2} />
              <label style={{color:'var(--text2)',fontSize:13,fontWeight:500}}>Primary Color</label>
              <div style={{display:'flex',gap:12,alignItems:'center'}}>
                <input type="color" value={settings.primaryColor||'#8b5cf6'} onChange={e => setSettings({...settings,primaryColor:e.target.value})} style={{width:50,height:40,padding:2,cursor:'pointer'}} />
                <input value={settings.primaryColor||'#8b5cf6'} onChange={e => setSettings({...settings,primaryColor:e.target.value})} style={{flex:1}} />
              </div>
              <label style={{color:'var(--text2)',fontSize:13,fontWeight:500}}>Secondary Color</label>
              <div style={{display:'flex',gap:12,alignItems:'center'}}>
                <input type="color" value={settings.secondaryColor||'#6366f1'} onChange={e => setSettings({...settings,secondaryColor:e.target.value})} style={{width:50,height:40,padding:2,cursor:'pointer'}} />
                <input value={settings.secondaryColor||'#6366f1'} onChange={e => setSettings({...settings,secondaryColor:e.target.value})} style={{flex:1}} />
              </div>
              <label style={{color:'var(--text2)',fontSize:13,fontWeight:500}}>Background Color</label>
              <div style={{display:'flex',gap:12,alignItems:'center'}}>
                <input type="color" value={settings.bgColor||'#0a0e1a'} onChange={e => setSettings({...settings,bgColor:e.target.value})} style={{width:50,height:40,padding:2,cursor:'pointer'}} />
                <input value={settings.bgColor||'#0a0e1a'} onChange={e => setSettings({...settings,bgColor:e.target.value})} style={{flex:1}} />
              </div>
              <label style={{color:'var(--text2)',fontSize:13,fontWeight:500}}>Footer Text</label>
              <input value={settings.footerText||''} onChange={e => setSettings({...settings,footerText:e.target.value})} />
              <div className="admin-form-actions">
                <button className="admin-btn add" onClick={handleSettingsSave}>💾 Save Settings</button>
              </div>
            </div>
          </>)}
        </div>
      </div>
      <Footer />
    </div>
  );
};
export default AdminPanel;
