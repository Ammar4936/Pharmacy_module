import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';

const CATEGORIES = ['Analgesic','Antibiotic','Antidiabetic','Antacid','Antihistamine','Anti-inflammatory','Cardiovascular','Supplement','Antiviral','Dermatology','Other'];

export default function Inventory() {
  const { inventory, addInventoryItem, updateInventoryItem, deleteInventoryItem, showToast } = useApp();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [stockFilter, setStockFilter] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [showBulk, setShowBulk] = useState(false);
  const [form, setForm] = useState({ name: '', category: 'Analgesic', price: '', stock: '', threshold: '', expiry: '', batch: '', supplier: '', unit: 'Tablets' });

  const filtered = useMemo(() => inventory.filter(i => {
    const matchSearch = i.name.toLowerCase().includes(search.toLowerCase()) || i.batch.toLowerCase().includes(search.toLowerCase());
    const matchCat = categoryFilter === 'All' || i.category === categoryFilter;
    const matchStock = stockFilter === 'All' || (stockFilter === 'Low' && i.stock <= i.threshold) || (stockFilter === 'Ok' && i.stock > i.threshold);
    return matchSearch && matchCat && matchStock;
  }), [inventory, search, categoryFilter, stockFilter]);

  const openAdd = () => { setEditItem(null); setForm({ name: '', category: 'Analgesic', price: '', stock: '', threshold: '', expiry: '', batch: '', supplier: '', unit: 'Tablets' }); setShowModal(true); };
  const openEdit = (item) => { setEditItem(item); setForm({ ...item }); setShowModal(true); };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editItem) {
      updateInventoryItem(editItem.id, { ...form, price: Number(form.price), stock: Number(form.stock), threshold: Number(form.threshold) });
    } else {
      addInventoryItem({ ...form, price: Number(form.price), stock: Number(form.stock), threshold: Number(form.threshold) });
    }
    setShowModal(false);
  };

  const handleDelete = (id) => {
    if (window.confirm('Remove this item?')) deleteInventoryItem(id);
  };

  const getExpiryStatus = (expiry) => {
    const days = Math.ceil((new Date(expiry) - new Date()) / (1000 * 60 * 60 * 24));
    if (days <= 0) return { label: 'Expired', cls: 'badge-danger' };
    if (days <= 30) return { label: `${days}d`, cls: 'badge-danger' };
    if (days <= 60) return { label: `${days}d`, cls: 'badge-warning' };
    return { label: expiry, cls: 'badge-success' };
  };

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const lowCount = inventory.filter(i => i.stock <= i.threshold).length;
  const expiredCount = inventory.filter(i => new Date(i.expiry) <= new Date()).length;

  return (
    <div>
      {/* Summary strip */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 24 }}>
        {[
          { label: 'Total SKUs', value: inventory.length, color: '#0d9488', bg: '#f0fdfa' },
          { label: 'Low Stock', value: lowCount, color: '#f59e0b', bg: '#fef3c7' },
          { label: 'Expired/Expiring', value: expiredCount, color: '#f43f5e', bg: '#fee2e2' },
          { label: 'Total Value', value: `PKR ${inventory.reduce((s, i) => s + i.price * i.stock, 0).toLocaleString()}`, color: '#10b981', bg: '#dcfce7' },
        ].map(s => (
          <div key={s.label} style={{ flex: 1, background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: '16px 18px' }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: .5, marginBottom: 6 }}>{s.label}</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: s.color, fontFamily: 'Sora,sans-serif' }}>{s.value}</div>
          </div>
        ))}
      </div>

      <div className="card">
        {/* Toolbar */}
        <div style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 12, borderBottom: '1px solid #f1f5f9', flexWrap: 'wrap' }}>
          <div className="search-bar" style={{ maxWidth: 280 }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            <input placeholder="Search medicine, batch..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select className="form-control" style={{ width: 160 }} value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}>
            <option value="All">All Categories</option>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
          <select className="form-control" style={{ width: 130 }} value={stockFilter} onChange={e => setStockFilter(e.target.value)}>
            <option value="All">All Stock</option>
            <option value="Low">Low Stock</option>
            <option value="Ok">Sufficient</option>
          </select>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
            <button className="btn btn-secondary btn-sm" onClick={() => setShowBulk(true)}>📤 Bulk Upload</button>
            <button className="btn btn-primary btn-sm" onClick={openAdd}>+ Add Medicine</button>
          </div>
        </div>

        {/* Table */}
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Medicine</th><th>Category</th><th>Price (PKR)</th><th>Stock</th><th>Threshold</th><th>Expiry</th><th>Batch</th><th>Status</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan={9}><div className="empty-state"><svg width={48} height={48} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/></svg><p>No medicines found</p></div></td></tr>
              )}
              {filtered.map(item => {
                const expStatus = getExpiryStatus(item.expiry);
                const isLow = item.stock <= item.threshold;
                return (
                  <tr key={item.id}>
                    <td>
                      <div style={{ fontWeight: 600, color: '#1e293b', fontSize: 13.5 }}>{item.name}</div>
                      <div style={{ fontSize: 11, color: '#94a3b8' }}>{item.supplier} · {item.unit}</div>
                    </td>
                    <td><span className="badge badge-teal">{item.category}</span></td>
                    <td style={{ fontWeight: 600, color: '#0f766e' }}>{item.price.toLocaleString()}</td>
                    <td>
                      <span style={{ fontWeight: 700, color: isLow ? '#f43f5e' : '#1e293b' }}>{item.stock}</span>
                      {isLow && <span style={{ marginLeft: 6, fontSize: 11, color: '#f43f5e' }}>⚠️ Low</span>}
                    </td>
                    <td style={{ color: '#64748b' }}>{item.threshold}</td>
                    <td><span className={`badge ${expStatus.cls}`}>{expStatus.label}</span></td>
                    <td style={{ fontSize: 12, color: '#64748b', fontFamily: 'monospace' }}>{item.batch}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                        <div style={{ width: 56, height: 6, borderRadius: 99, background: '#f1f5f9', overflow: 'hidden' }}>
                          <div style={{ width: `${Math.min(100, (item.stock / (item.threshold * 3)) * 100)}%`, height: '100%', background: isLow ? '#f43f5e' : '#10b981', borderRadius: 99 }} />
                        </div>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-secondary btn-xs" onClick={() => openEdit(item)}>Edit</button>
                        <button className="btn btn-danger btn-xs" onClick={() => handleDelete(item.id)}>Del</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div style={{ padding: '12px 20px', fontSize: 12, color: '#94a3b8', borderTop: '1px solid #f1f5f9' }}>
          Showing {filtered.length} of {inventory.length} items
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">{editItem ? 'Edit Medicine' : 'Add New Medicine'}</span>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-row">
                  <div className="form-group"><label className="form-label">Medicine Name *</label><input className="form-control" required value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Paracetamol 500mg" /></div>
                  <div className="form-group"><label className="form-label">Category *</label><select className="form-control" value={form.category} onChange={e => set('category', e.target.value)}>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select></div>
                </div>
                <div className="form-row-3">
                  <div className="form-group"><label className="form-label">Price (PKR) *</label><input className="form-control" type="number" required value={form.price} onChange={e => set('price', e.target.value)} placeholder="0" /></div>
                  <div className="form-group"><label className="form-label">Stock Qty *</label><input className="form-control" type="number" required value={form.stock} onChange={e => set('stock', e.target.value)} placeholder="0" /></div>
                  <div className="form-group"><label className="form-label">Low Stock Alert</label><input className="form-control" type="number" value={form.threshold} onChange={e => set('threshold', e.target.value)} placeholder="20" /></div>
                </div>
                <div className="form-row">
                  <div className="form-group"><label className="form-label">Expiry Date *</label><input className="form-control" type="date" required value={form.expiry} onChange={e => set('expiry', e.target.value)} /></div>
                  <div className="form-group"><label className="form-label">Batch Number *</label><input className="form-control" required value={form.batch} onChange={e => set('batch', e.target.value)} placeholder="B2024-XXX" /></div>
                </div>
                <div className="form-row">
                  <div className="form-group"><label className="form-label">Supplier</label><input className="form-control" value={form.supplier} onChange={e => set('supplier', e.target.value)} placeholder="Supplier name" /></div>
                  <div className="form-group"><label className="form-label">Unit</label><select className="form-control" value={form.unit} onChange={e => set('unit', e.target.value)}><option>Tablets</option><option>Capsules</option><option>Syrup (ml)</option><option>Injection</option><option>Drops</option><option>Cream (g)</option><option>Sachets</option></select></div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editItem ? 'Update Medicine' : 'Add Medicine'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk Upload Modal */}
      {showBulk && (
        <div className="modal-overlay" onClick={() => setShowBulk(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">Bulk Upload Medicines</span>
              <button className="modal-close" onClick={() => setShowBulk(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="alert alert-info">Upload a CSV file with columns: name, category, price, stock, threshold, expiry, batch, supplier, unit</div>
              <div style={{ border: '2px dashed #cbd5e1', borderRadius: 12, padding: '40px 20px', textAlign: 'center', color: '#94a3b8', marginBottom: 16 }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>📂</div>
                <div style={{ fontWeight: 600, marginBottom: 8 }}>Drag & Drop CSV File</div>
                <div style={{ fontSize: 13 }}>or click to browse</div>
                <input type="file" accept=".csv" style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer' }} onChange={() => { showToast('CSV uploaded! Processing...'); setShowBulk(false); }} />
              </div>
              <button className="btn btn-secondary btn-sm" onClick={() => {
                const csv = 'name,category,price,stock,threshold,expiry,batch,supplier,unit\nParacetamol 500mg,Analgesic,85,100,20,2026-12-31,B001,PharmaCo,Tablets';
                const blob = new Blob([csv], { type: 'text/csv' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a'); a.href = url; a.download = 'medicine_template.csv'; a.click();
              }}>⬇ Download Template</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
