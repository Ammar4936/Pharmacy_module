import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

export function MarketplacePage() {
  const { inventory, showToast } = useApp();
  const [search, setSearch] = useState('');
  const [view, setView] = useState('browse');

  const listed = inventory.slice(0, 8);

  return (
    <div>
      <div className="tabs" style={{ maxWidth: 400 }}>
        <button className={`tab ${view === 'browse' ? 'active' : ''}`} onClick={() => setView('browse')}>Browse Marketplace</button>
        <button className={`tab ${view === 'my' ? 'active' : ''}`} onClick={() => setView('my')}>My Listings</button>
      </div>

      {view === 'browse' && (
        <div>
          <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
            <div className="search-bar" style={{ flex: 1, maxWidth: 400 }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
              <input placeholder="Search medicines in marketplace..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <select className="form-control" style={{ width: 160 }}><option>All Categories</option><option>Analgesic</option><option>Antibiotic</option><option>Supplement</option></select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
            {[
              { name: 'Paracetamol 500mg', pharmacy: 'MedPlus Store', price: 80, stock: 200, rating: 4.8 },
              { name: 'Amoxicillin 250mg', pharmacy: 'CityPharma', price: 300, stock: 50, rating: 4.5 },
              { name: 'Vitamin D3 1000IU', pharmacy: 'HealthHub', price: 450, stock: 300, rating: 4.9 },
              { name: 'Omeprazole 20mg', pharmacy: 'QuickMeds', price: 180, stock: 120, rating: 4.3 },
              { name: 'Cetirizine 10mg', pharmacy: 'MedPlus Store', price: 90, stock: 80, rating: 4.6 },
              { name: 'Metformin 500mg', pharmacy: 'CityPharma', price: 140, stock: 60, rating: 4.7 },
              { name: 'Ibuprofen 400mg', pharmacy: 'HealthHub', price: 100, stock: 150, rating: 4.4 },
              { name: 'Azithromycin 500mg', pharmacy: 'QuickMeds', price: 620, stock: 30, rating: 4.8 },
            ].filter(m => m.name.toLowerCase().includes(search.toLowerCase())).map((med, i) => (
              <div key={i} className="card" style={{ padding: '18px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                  <div style={{ fontSize: 28 }}>💊</div>
                  <span style={{ fontSize: 11, color: '#94a3b8', background: '#f1f5f9', padding: '3px 8px', borderRadius: 6 }}>⭐ {med.rating}</span>
                </div>
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4, color: '#1e293b' }}>{med.name}</div>
                <div style={{ fontSize: 12, color: '#0d9488', marginBottom: 10 }}>{med.pharmacy}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontWeight: 800, color: '#0f766e', fontSize: 16 }}>PKR {med.price}</div>
                  <div style={{ fontSize: 11, color: '#94a3b8' }}>{med.stock} avail.</div>
                </div>
                <button className="btn btn-outline btn-sm" style={{ width: '100%', marginTop: 12, justifyContent: 'center' }} onClick={() => showToast(`Added ${med.name} to cart`)}>+ Add to Order</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {view === 'my' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
            <button className="btn btn-primary" onClick={() => showToast('Listing published to marketplace!')}>Publish All to Marketplace</button>
          </div>
          <div className="card">
            <div className="table-wrapper">
              <table>
                <thead><tr><th>Medicine</th><th>Category</th><th>Your Price</th><th>Available Stock</th><th>Listed</th><th>Actions</th></tr></thead>
                <tbody>
                  {listed.map(item => (
                    <tr key={item.id}>
                      <td style={{ fontWeight: 600 }}>{item.name}</td>
                      <td><span className="badge badge-teal">{item.category}</span></td>
                      <td style={{ fontWeight: 700, color: '#0f766e' }}>PKR {item.price}</td>
                      <td>{item.stock} {item.unit}</td>
                      <td><span className="badge badge-success">✓ Listed</span></td>
                      <td><button className="btn btn-secondary btn-xs" onClick={() => showToast('Price updated')}>Update Price</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function NotificationsPage() {
  const { notifications, markAllNotificationsRead } = useApp();

  const iconMap = { order: '🛒', stock: '📦', expiry: '⏰', system: '⚙️' };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div style={{ fontSize: 14, color: '#64748b' }}>{notifications.filter(n => !n.read).length} unread notifications</div>
        <button className="btn btn-secondary btn-sm" onClick={markAllNotificationsRead}>Mark all as read</button>
      </div>
      <div className="card">
        {notifications.length === 0 && <div className="empty-state"><p>No notifications</p></div>}
        {notifications.map(n => (
          <div key={n.id} className="notif-item" style={{ background: n.read ? '#fff' : '#f0fdfa' }}>
            <div style={{ width: 40, height: 40, borderRadius: 12, background: n.color + '20', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>
              {iconMap[n.type] || '🔔'}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13.5, fontWeight: n.read ? 400 : 600, color: '#1e293b' }}>{n.message}</div>
              <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 3 }}>{n.time}</div>
            </div>
            {!n.read && <div className="notif-dot" style={{ background: n.color }} />}
          </div>
        ))}
      </div>
    </div>
  );
}

export function PaymentReconciliation() {
  const { orders } = useApp();
  const delivered = orders.filter(o => o.status === 'Delivered');
  const totalCash = delivered.filter(o => o.payMethod === 'Cash').reduce((s, o) => s + o.total, 0);
  const totalCard = delivered.filter(o => o.payMethod === 'Card').reduce((s, o) => s + o.total, 0);

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16, marginBottom: 24 }}>
        {[
          { label: 'Cash Collected', value: `PKR ${(totalCash + 820000).toLocaleString()}`, color: '#10b981', bg: '#dcfce7' },
          { label: 'Card Payments', value: `PKR ${(totalCard + 390000).toLocaleString()}`, color: '#3b82f6', bg: '#dbeafe' },
          { label: 'Pending Settlement', value: 'PKR 24,800', color: '#f59e0b', bg: '#fef3c7' },
        ].map(s => (
          <div key={s.label} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: '20px' }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: .5, marginBottom: 8 }}>{s.label}</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: s.color, fontFamily: 'Sora,sans-serif' }}>{s.value}</div>
          </div>
        ))}
      </div>
      <div className="card">
        <div className="card-header"><span className="card-title">Payment Transactions</span></div>
        <div className="table-wrapper">
          <table>
            <thead><tr><th>Order ID</th><th>Customer</th><th>Amount</th><th>Method</th><th>Status</th><th>Date</th></tr></thead>
            <tbody>
              {orders.map(o => (
                <tr key={o.id}>
                  <td style={{ fontFamily: 'monospace', color: '#0f766e', fontWeight: 700 }}>{o.id}</td>
                  <td>{o.customer}</td>
                  <td style={{ fontWeight: 700 }}>PKR {o.total.toLocaleString()}</td>
                  <td><span className="badge badge-teal">{o.payMethod}</span></td>
                  <td><span className={`badge badge-${o.status === 'Delivered' ? 'success' : 'warning'}`}>{o.status === 'Delivered' ? 'Settled' : 'Pending'}</span></td>
                  <td style={{ fontSize: 12, color: '#94a3b8' }}>{o.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function ChatPage() {
  const [conversations] = useState([
    { id: 1, name: 'Ahmed Khan', lastMsg: 'Is Paracetamol available?', time: '2m ago', unread: 2 },
    { id: 2, name: 'Sara Malik', lastMsg: 'Thanks for the delivery!', time: '1h ago', unread: 0 },
    { id: 3, name: 'Usman Ali', lastMsg: 'When will my order arrive?', time: '3h ago', unread: 1 },
  ]);
  const [active, setActive] = useState(conversations[0]);
  const [messages, setMessages] = useState([
    { from: 'customer', text: 'Hello, is Paracetamol 500mg available?', time: '10:30 AM' },
    { from: 'pharmacy', text: 'Yes! We have 450 tablets in stock. Shall I add it to your order?', time: '10:31 AM' },
    { from: 'customer', text: 'Yes please, add 2 strips.', time: '10:32 AM' },
  ]);
  const [input, setInput] = useState('');

  const sendMsg = () => {
    if (!input.trim()) return;
    setMessages(p => [...p, { from: 'pharmacy', text: input, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
    setInput('');
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 0, height: 'calc(100vh - 160px)', minHeight: 500 }}>
      {/* Sidebar */}
      <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px 0 0 12px', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '16px', borderBottom: '1px solid #f1f5f9', fontWeight: 700, fontFamily: 'Sora,sans-serif', fontSize: 15 }}>Live Support Chats</div>
        {conversations.map(c => (
          <div key={c.id} onClick={() => setActive(c)} style={{ padding: '14px 16px', cursor: 'pointer', background: active.id === c.id ? '#f0fdfa' : 'transparent', borderLeft: active.id === c.id ? '3px solid #14b8a6' : '3px solid transparent', display: 'flex', gap: 12, alignItems: 'center' }}>
            <div style={{ width: 40, height: 40, borderRadius: 12, background: '#0d9488', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, flexShrink: 0 }}>{c.name.charAt(0)}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 600, fontSize: 13.5 }}>{c.name}</div>
              <div style={{ fontSize: 12, color: '#94a3b8', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.lastMsg}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 10, color: '#94a3b8' }}>{c.time}</div>
              {c.unread > 0 && <div style={{ background: '#14b8a6', color: '#fff', fontSize: 10, fontWeight: 700, borderRadius: 99, width: 18, height: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', marginLeft: 'auto', marginTop: 4 }}>{c.unread}</div>}
            </div>
          </div>
        ))}
      </div>

      {/* Chat Window */}
      <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderLeft: 'none', borderRadius: '0 12px 12px 0', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ padding: '14px 20px', borderBottom: '1px solid #f1f5f9', display: 'flex', gap: 12, alignItems: 'center', background: 'linear-gradient(90deg, #f0fdfa, #fff)' }}>
          <div style={{ width: 38, height: 38, borderRadius: 10, background: '#0d9488', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>{active.name.charAt(0)}</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 14 }}>{active.name}</div>
            <div style={{ fontSize: 11, color: '#10b981' }}>● Online</div>
          </div>
        </div>
        <div style={{ flex: 1, overflow: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: 14, background: '#fafafa' }}>
          {messages.map((m, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: m.from === 'pharmacy' ? 'flex-end' : 'flex-start' }}>
              <div className={`chat-msg ${m.from}`} style={{ maxWidth: '70%' }}>
                <div>{m.text}</div>
                <div style={{ fontSize: 10, opacity: .6, marginTop: 4, textAlign: m.from === 'pharmacy' ? 'right' : 'left' }}>{m.time}</div>
              </div>
            </div>
          ))}
        </div>
        <div style={{ padding: '12px 16px', borderTop: '1px solid #f1f5f9', display: 'flex', gap: 10 }}>
          <input className="form-control" placeholder="Type a message..." value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && sendMsg()} />
          <button className="btn btn-primary" onClick={sendMsg}>Send</button>
        </div>
      </div>
    </div>
  );
}
