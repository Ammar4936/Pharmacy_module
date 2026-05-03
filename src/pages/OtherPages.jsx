import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

export function ProfilePage() {
  const { pharmacyProfile, setPharmacyProfile, showToast } = useApp();
  const [form, setForm] = useState({ ...pharmacyProfile });
  const [tab, setTab] = useState('general');
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSave = (e) => {
    e.preventDefault();
    setPharmacyProfile(form);
    showToast('Profile updated successfully');
  };

  return (
    <div className="grid-2" style={{ alignItems: 'start' }}>
      <div>
        {/* Profile Card */}
        <div className="card" style={{ marginBottom: 20 }}>
          <div style={{ padding: '30px 24px', textAlign: 'center', background: 'linear-gradient(135deg, #0d9488, #0f766e)', borderRadius: '12px 12px 0 0' }}>
            <div style={{ fontSize: 52, marginBottom: 12 }}>{form.logo}</div>
            <div style={{ color: '#fff', fontWeight: 800, fontSize: 20, fontFamily: 'Sora,sans-serif' }}>{form.name}</div>
            <div style={{ color: 'rgba(255,255,255,.7)', fontSize: 13, marginTop: 4 }}>{form.address}</div>
            <span style={{ display: 'inline-block', marginTop: 10, padding: '4px 14px', borderRadius: 99, background: form.status === 'Open' ? '#10b981' : '#f43f5e', color: '#fff', fontSize: 12, fontWeight: 700 }}>● {form.status}</span>
          </div>
          <div style={{ padding: '16px 24px' }}>
            {[
              ['📞', form.phone],
              ['📧', form.email],
              ['🕐', form.hours],
              ['📋', `License: ${form.license}`],
              ['🚚', `Delivery: PKR ${form.deliveryCharge} | ${form.deliveryRadius}km radius`],
              ['🏦', `${form.bankName} - ${form.accountNo}`],
            ].map(([icon, val]) => (
              <div key={val} style={{ display: 'flex', gap: 10, padding: '8px 0', borderBottom: '1px solid #f1f5f9', fontSize: 13, color: '#475569' }}>
                <span>{icon}</span><span>{val}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title">Edit Profile</span>
        </div>
        <div style={{ padding: '0 24px' }}>
          <div className="tabs" style={{ margin: '16px 0' }}>
            {[['general', 'General'], ['delivery', 'Delivery'], ['payment', 'Payment']].map(([k, l]) => (
              <button key={k} className={`tab ${tab === k ? 'active' : ''}`} onClick={() => setTab(k)}>{l}</button>
            ))}
          </div>
        </div>
        <form onSubmit={handleSave}>
          <div style={{ padding: '0 24px 24px' }}>
            {tab === 'general' && (<>
              <div className="form-group"><label className="form-label">Pharmacy Name</label><input className="form-control" value={form.name} onChange={e => set('name', e.target.value)} /></div>
              <div className="form-group"><label className="form-label">Address</label><textarea className="form-control" rows={2} value={form.address} onChange={e => set('address', e.target.value)} /></div>
              <div className="form-row">
                <div className="form-group"><label className="form-label">Phone</label><input className="form-control" value={form.phone} onChange={e => set('phone', e.target.value)} /></div>
                <div className="form-group"><label className="form-label">Email</label><input className="form-control" type="email" value={form.email} onChange={e => set('email', e.target.value)} /></div>
              </div>
              <div className="form-row">
                <div className="form-group"><label className="form-label">Operating Hours</label><input className="form-control" value={form.hours} onChange={e => set('hours', e.target.value)} /></div>
                <div className="form-group"><label className="form-label">Status</label><select className="form-control" value={form.status} onChange={e => set('status', e.target.value)}><option>Open</option><option>Closed</option><option>Holiday</option></select></div>
              </div>
              <div className="form-group"><label className="form-label">Logo Emoji</label><input className="form-control" value={form.logo} onChange={e => set('logo', e.target.value)} /></div>
            </>)}
            {tab === 'delivery' && (<>
              <div className="form-row">
                <div className="form-group"><label className="form-label">Delivery Charge (PKR)</label><input className="form-control" type="number" value={form.deliveryCharge} onChange={e => set('deliveryCharge', Number(e.target.value))} /></div>
                <div className="form-group"><label className="form-label">Service Radius (km)</label><input className="form-control" type="number" value={form.deliveryRadius} onChange={e => set('deliveryRadius', Number(e.target.value))} /></div>
              </div>
              <div className="form-group">
                <label className="form-label">Delivery Type</label>
                <select className="form-control"><option>Self Delivery</option><option>Third-party (TCS)</option><option>Third-party (Leopards)</option><option>Both</option></select>
              </div>
              <div className="alert alert-info">🗺 Map integration shows estimated delivery time based on customer location and distance radius.</div>
            </>)}
            {tab === 'payment' && (<>
              <div className="form-row">
                <div className="form-group"><label className="form-label">Tax Rate (%)</label><input className="form-control" type="number" value={form.taxRate} onChange={e => set('taxRate', Number(e.target.value))} /></div>
                <div className="form-group"><label className="form-label">Bank Name</label><input className="form-control" value={form.bankName} onChange={e => set('bankName', e.target.value)} /></div>
              </div>
              <div className="form-group"><label className="form-label">Account / IBAN</label><input className="form-control" value={form.accountNo} onChange={e => set('accountNo', e.target.value)} /></div>
              <div className="form-group"><label className="form-label">License Number</label><input className="form-control" value={form.license} onChange={e => set('license', e.target.value)} /></div>
            </>)}
            <button type="submit" className="btn btn-primary" style={{ marginTop: 8 }}>Save Changes</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function StaffPage() {
  const { staff, addStaff, showToast } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', role: 'Pharmacy Staff', email: '', phone: '', status: 'Active', joinDate: new Date().toISOString().split('T')[0] });
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleAdd = (e) => {
    e.preventDefault();
    addStaff(form);
    setShowModal(false);
    setForm({ name: '', role: 'Pharmacy Staff', email: '', phone: '', status: 'Active', joinDate: new Date().toISOString().split('T')[0] });
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 20 }}>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Add Staff Member</button>
      </div>
      <div className="grid-3">
        {staff.map(member => (
          <div key={member.id} className="card" style={{ padding: 22 }}>
            <div style={{ display: 'flex', gap: 14, marginBottom: 16 }}>
              <div style={{ width: 48, height: 48, borderRadius: 14, background: 'linear-gradient(135deg, #0d9488, #0f766e)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 18, fontWeight: 700 }}>
                {member.name.charAt(0)}
              </div>
              <div>
                <div style={{ fontWeight: 700, color: '#1e293b' }}>{member.name}</div>
                <div style={{ fontSize: 12, color: '#0d9488', fontWeight: 600 }}>{member.role}</div>
              </div>
              <span className={`badge badge-${member.status === 'Active' ? 'success' : 'warning'}`} style={{ marginLeft: 'auto', height: 'fit-content' }}>{member.status}</span>
            </div>
            {[['📧', member.email], ['📞', member.phone], ['📅', `Joined: ${member.joinDate}`]].map(([icon, val]) => (
              <div key={val} style={{ fontSize: 12.5, color: '#64748b', marginBottom: 6, display: 'flex', gap: 8 }}>
                <span>{icon}</span><span>{val}</span>
              </div>
            ))}
            <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
              <button className="btn btn-secondary btn-sm" style={{ flex: 1, justifyContent: 'center' }}>Edit</button>
              <button className="btn btn-danger btn-sm" onClick={() => showToast('Staff removed')}>Remove</button>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><span className="modal-title">Add Staff Member</span><button className="modal-close" onClick={() => setShowModal(false)}>✕</button></div>
            <form onSubmit={handleAdd}>
              <div className="modal-body">
                <div className="form-group"><label className="form-label">Full Name *</label><input className="form-control" required value={form.name} onChange={e => set('name', e.target.value)} /></div>
                <div className="form-row">
                  <div className="form-group"><label className="form-label">Role *</label><select className="form-control" value={form.role} onChange={e => set('role', e.target.value)}><option>Pharmacist</option><option>Pharmacy Staff</option><option>Cashier</option><option>Delivery Staff</option></select></div>
                  <div className="form-group"><label className="form-label">Status</label><select className="form-control" value={form.status} onChange={e => set('status', e.target.value)}><option>Active</option><option>On Leave</option></select></div>
                </div>
                <div className="form-group"><label className="form-label">Email</label><input className="form-control" type="email" value={form.email} onChange={e => set('email', e.target.value)} /></div>
                <div className="form-group"><label className="form-label">Phone</label><input className="form-control" value={form.phone} onChange={e => set('phone', e.target.value)} /></div>
                <div className="form-group"><label className="form-label">Join Date</label><input className="form-control" type="date" value={form.joinDate} onChange={e => set('joinDate', e.target.value)} /></div>
              </div>
              <div className="modal-footer"><button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button><button type="submit" className="btn btn-primary">Add Member</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export function ReviewsPage() {
  const { reviews } = useApp();
  const avg = (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1);

  const StarRating = ({ rating }) => (
    <span>{Array.from({ length: 5 }, (_, i) => <span key={i} style={{ color: i < rating ? '#f59e0b' : '#e2e8f0', fontSize: 16 }}>★</span>)}</span>
  );

  return (
    <div>
      {/* Summary */}
      <div className="card" style={{ marginBottom: 20, padding: '24px 28px' }}>
        <div style={{ display: 'flex', gap: 40, alignItems: 'center' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 56, fontWeight: 800, color: '#0f766e', fontFamily: 'Sora,sans-serif', lineHeight: 1 }}>{avg}</div>
            <div style={{ color: '#f59e0b', fontSize: 22 }}>{'★'.repeat(Math.round(avg))}</div>
            <div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>{reviews.length} reviews</div>
          </div>
          <div style={{ flex: 1 }}>
            {[5, 4, 3, 2, 1].map(star => {
              const count = reviews.filter(r => r.rating === star).length;
              return (
                <div key={star} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                  <span style={{ fontSize: 13, color: '#64748b', width: 16 }}>{star}★</span>
                  <div className="progress-bar" style={{ flex: 1 }}>
                    <div className="progress-fill" style={{ width: `${(count / reviews.length) * 100}%`, background: '#f59e0b' }} />
                  </div>
                  <span style={{ fontSize: 12, color: '#94a3b8', width: 20 }}>{count}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {reviews.map(r => (
          <div key={r.id} className="card" style={{ padding: '18px 22px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
              <div>
                <span style={{ fontWeight: 700, fontSize: 14 }}>{r.customer}</span>
                <StarRating rating={r.rating} />
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span className={`badge badge-${r.status === 'Published' ? 'success' : 'warning'}`}>{r.status}</span>
                <span style={{ fontSize: 12, color: '#94a3b8' }}>{r.date}</span>
              </div>
            </div>
            <p style={{ fontSize: 13.5, color: '#475569', lineHeight: 1.6 }}>{r.comment}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ReturnsPage() {
  const { returns, updateReturn } = useApp();

  return (
    <div>
      <div className="card">
        <div className="card-header"><span className="card-title">Return & Refund Requests</span></div>
        <div className="table-wrapper">
          <table>
            <thead><tr><th>Return ID</th><th>Order ID</th><th>Customer</th><th>Item</th><th>Reason</th><th>Refund</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {returns.map(r => (
                <tr key={r.id}>
                  <td style={{ fontWeight: 700, color: '#0f766e', fontFamily: 'monospace' }}>{r.id}</td>
                  <td style={{ fontFamily: 'monospace', color: '#64748b' }}>{r.orderId}</td>
                  <td>{r.customer}</td>
                  <td>{r.item} × {r.qty}</td>
                  <td style={{ fontSize: 12.5, color: '#64748b', maxWidth: 180 }}>{r.reason}</td>
                  <td style={{ fontWeight: 700, color: '#0f766e' }}>PKR {r.refundAmount}</td>
                  <td><span className={`badge badge-${r.status === 'Pending' ? 'warning' : r.status === 'Approved' ? 'success' : 'danger'}`}>{r.status}</span></td>
                  <td>
                    {r.status === 'Pending' && (
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-success btn-xs" onClick={() => updateReturn(r.id, 'Approved')}>Approve</button>
                        <button className="btn btn-danger btn-xs" onClick={() => updateReturn(r.id, 'Rejected')}>Reject</button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function RecallsPage() {
  const { recalls, setRecalls, inventory, showToast } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ medicine: '', batch: '', reason: '', affectedUnits: '' });
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleAdd = (e) => {
    e.preventDefault();
    setRecalls(p => [...p, { ...form, id: Date.now(), date: new Date().toISOString().split('T')[0], status: 'Active', affectedUnits: Number(form.affectedUnits) }]);
    showToast('Recall issued successfully');
    setShowModal(false);
  };

  return (
    <div>
      <div className="alert alert-danger" style={{ marginBottom: 20 }}>
        🚨 Medicine recalls must be handled immediately. Remove affected products from inventory and notify customers who received the batch.
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 20 }}>
        <button className="btn btn-danger" onClick={() => setShowModal(true)}>+ Issue Recall</button>
      </div>
      <div className="card">
        <div className="card-header"><span className="card-title">Active Medicine Recalls</span></div>
        <div className="table-wrapper">
          <table>
            <thead><tr><th>Medicine</th><th>Batch</th><th>Reason</th><th>Date</th><th>Affected Units</th><th>Status</th></tr></thead>
            <tbody>
              {recalls.map(r => (
                <tr key={r.id}>
                  <td style={{ fontWeight: 600 }}>{r.medicine}</td>
                  <td style={{ fontFamily: 'monospace', color: '#64748b' }}>{r.batch}</td>
                  <td style={{ fontSize: 13, color: '#64748b' }}>{r.reason}</td>
                  <td style={{ fontSize: 12, color: '#94a3b8' }}>{r.date}</td>
                  <td style={{ fontWeight: 700, color: '#f43f5e' }}>{r.affectedUnits}</td>
                  <td><span className={`badge badge-${r.status === 'Active' ? 'danger' : 'success'}`}>{r.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><span className="modal-title">Issue Medicine Recall</span><button className="modal-close" onClick={() => setShowModal(false)}>✕</button></div>
            <form onSubmit={handleAdd}>
              <div className="modal-body">
                <div className="form-group"><label className="form-label">Medicine Name *</label><select className="form-control" required value={form.medicine} onChange={e => set('medicine', e.target.value)}><option value="">Select Medicine</option>{inventory.map(i => <option key={i.id}>{i.name}</option>)}</select></div>
                <div className="form-row">
                  <div className="form-group"><label className="form-label">Batch Number *</label><input className="form-control" required value={form.batch} onChange={e => set('batch', e.target.value)} /></div>
                  <div className="form-group"><label className="form-label">Affected Units</label><input className="form-control" type="number" value={form.affectedUnits} onChange={e => set('affectedUnits', e.target.value)} /></div>
                </div>
                <div className="form-group"><label className="form-label">Reason for Recall *</label><textarea className="form-control" rows={3} required value={form.reason} onChange={e => set('reason', e.target.value)} placeholder="Describe the quality or safety concern..." /></div>
              </div>
              <div className="modal-footer"><button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button><button type="submit" className="btn btn-danger">Issue Recall</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
