import { useEffect, useState } from 'react';
import api from '../../api/client.js';

export default function CsdDashboard() {
  const [bids, setBids] = useState([]);
  const [omnibusOrders, setOmnibusOrders] = useState([]);
  const [message, setMessage] = useState('');
  const [activePanel, setActivePanel] = useState('create-security');
  const [form, setForm] = useState({
    name: '',
    isin: '',
    securityType: 'T_BILL',
    tenorDays: '',
    interestRate: '',
    couponFrequency: '',
    couponPaymentDate: '',
    auctionDate: '',
    subscriptionCutoffAt: '',
    issueDate: '',
    settlementDate: '',
    maturityDate: '',
    faceValue: '',
    availableUnits: '',
    salesClosingDate: '',
    minimumAmount: ''
  });

  const load = async () => {
    const [bidsRes, omnibusRes] = await Promise.all([
      api.get('/csd/bids'),
      api.get('/csd/orders/omnibus')
    ]);
    setBids(bidsRes.data);
    setOmnibusOrders(omnibusRes.data);
  };

  useEffect(() => {
    load();
  }, []);

  const createSecurity = async () => {
    try {
      setMessage('');
      const tbillMissing = !form.name || !form.tenorDays || !form.interestRate || !form.auctionDate || !form.subscriptionCutoffAt || !form.issueDate || !form.settlementDate || !form.maturityDate || !form.minimumAmount;
      const bondMissing = !form.name || !form.interestRate || !form.couponFrequency || !form.issueDate || !form.maturityDate || !form.faceValue || !form.salesClosingDate || !form.minimumAmount;

      if (form.securityType === 'T_BILL' && tbillMissing) {
        setMessage('Please fill all required T-Bill fields before creating.');
        return;
      }
      if (form.securityType === 'BOND' && bondMissing) {
        setMessage('Please fill all required Bond fields before creating.');
        return;
      }

      const payload = {
        ...form,
        tenorDays: form.tenorDays ? Number(form.tenorDays) : null,
        interestRate: Number(form.interestRate),
        faceValue: form.faceValue ? Number(form.faceValue) : null,
        availableUnits: form.availableUnits ? Number(form.availableUnits) : null,
        minimumAmount: Number(form.minimumAmount),
        subscriptionCutoffAt: form.subscriptionCutoffAt ? new Date(form.subscriptionCutoffAt).toISOString() : null,
      };

      if (form.securityType === 'T_BILL') {
        payload.couponFrequency = null;
        payload.couponPaymentDate = null;
        payload.faceValue = null;
        payload.salesClosingDate = null;
      }

      if (form.securityType === 'BOND') {
        payload.tenorDays = null;
        payload.auctionDate = null;
        payload.subscriptionCutoffAt = null;
        payload.settlementDate = null;
      }

      await api.post('/csd/securities', payload);
    setForm({
      name: '', isin: '', securityType: 'T_BILL', tenorDays: '', interestRate: '', couponFrequency: '',
      couponPaymentDate: '', auctionDate: '', subscriptionCutoffAt: '', issueDate: '', settlementDate: '',
      maturityDate: '', faceValue: '', availableUnits: '', salesClosingDate: '', minimumAmount: ''
    });
    setMessage('Security created with operator-provided values.');
    load();
    } catch (e) {
      setMessage(e?.response?.data?.message || 'Failed to create security.');
    }
  };

  const settle = async (bidId) => {
    await api.post(`/csd/bids/${bidId}/settle`);
    load();
  };

  const interest = async (bidId) => {
    await api.post(`/csd/bids/${bidId}/interest`);
    load();
  };

  const settleOmnibus = async (securityId) => {
    const response = await api.post(`/csd/orders/${securityId}/settle-omnibus`);
    setMessage(`Omnibus settlement complete: ${response.data.settledOrders} orders, ${Number(response.data.settledAmount || 0).toLocaleString()} ETB.`);
    load();
  };

  return (
    <div className="dashboard-container">
      <aside className="vscode-sidebar">
        <h3>CSD Operator</h3>
        <div
          className={`vscode-sidebar-item ${activePanel === 'create-security' ? 'active' : ''}`}
          onClick={() => setActivePanel('create-security')}
        >
          <span>🏛️</span>
          <span>Create Security</span>
        </div>
        <div
          className={`vscode-sidebar-item ${activePanel === 'omnibus-orders' ? 'active' : ''}`}
          onClick={() => setActivePanel('omnibus-orders')}
        >
          <span>📦</span>
          <span>Omnibus Orders</span>
        </div>
        <div
          className={`vscode-sidebar-item ${activePanel === 'manage-bids' ? 'active' : ''}`}
          onClick={() => setActivePanel('manage-bids')}
        >
          <span>📋</span>
          <span>Manage Bids</span>
        </div>
      </aside>

      <main className="main-content">
      <section className="panel">
        {activePanel === 'create-security' && (
          <div>
        <h3>Create Security</h3>
        <label>Instrument Name</label>
        <input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <label>ISIN</label>
        <input placeholder="Optional ISIN" value={form.isin} onChange={(e) => setForm({ ...form, isin: e.target.value })} style={{ marginTop: 8 }} />
        <label>Type</label>
        <select value={form.securityType} onChange={(e) => setForm({ ...form, securityType: e.target.value })} style={{ marginTop: 8 }}>
          <option value="T_BILL">T-Bill</option>
          <option value="BOND">Bond</option>
        </select>
        {form.securityType === 'T_BILL' ? (
          <>
            <label>Tenor (Days)</label>
            <input placeholder="e.g. 91" value={form.tenorDays} onChange={(e) => setForm({ ...form, tenorDays: e.target.value })} style={{ marginTop: 8 }} />
            <label>Discount Rate (%)</label>
            <input placeholder="Discount Rate" value={form.interestRate} onChange={(e) => setForm({ ...form, interestRate: e.target.value })} style={{ marginTop: 8 }} />
            <label>Auction Date</label>
            <input type="date" value={form.auctionDate} onChange={(e) => setForm({ ...form, auctionDate: e.target.value })} style={{ marginTop: 8 }} />
            <label>Subscription Cutoff</label>
            <input type="datetime-local" value={form.subscriptionCutoffAt} onChange={(e) => setForm({ ...form, subscriptionCutoffAt: e.target.value })} style={{ marginTop: 8 }} />
          </>
        ) : (
          <>
            <label>Coupon Rate (%)</label>
            <input placeholder="Coupon Rate" value={form.interestRate} onChange={(e) => setForm({ ...form, interestRate: e.target.value })} style={{ marginTop: 8 }} />
            <label>Coupon Frequency</label>
            <input placeholder="Semi-Annual / Annual" value={form.couponFrequency} onChange={(e) => setForm({ ...form, couponFrequency: e.target.value })} style={{ marginTop: 8 }} />
            <label>Next Coupon Payment Date</label>
            <input type="date" value={form.couponPaymentDate} onChange={(e) => setForm({ ...form, couponPaymentDate: e.target.value })} style={{ marginTop: 8 }} />
            <label>Face Value</label>
            <input placeholder="e.g. 1000" value={form.faceValue} onChange={(e) => setForm({ ...form, faceValue: e.target.value })} style={{ marginTop: 8 }} />
            <label>Sales Closing Date</label>
            <input type="date" value={form.salesClosingDate} onChange={(e) => setForm({ ...form, salesClosingDate: e.target.value })} style={{ marginTop: 8 }} />
          </>
        )}
        <label>Issue Date</label>
        <input type="date" value={form.issueDate} onChange={(e) => setForm({ ...form, issueDate: e.target.value })} style={{ marginTop: 8 }} />
        {form.securityType === 'T_BILL' ? (
          <>
            <label>Settlement Date</label>
            <input type="date" value={form.settlementDate} onChange={(e) => setForm({ ...form, settlementDate: e.target.value })} style={{ marginTop: 8 }} />
          </>
        ) : null}
        <label>Maturity Date</label>
        <input type="date" value={form.maturityDate} onChange={(e) => setForm({ ...form, maturityDate: e.target.value })} style={{ marginTop: 8 }} />
        <label>Available Units</label>
        <input placeholder="e.g. 50000" value={form.availableUnits} onChange={(e) => setForm({ ...form, availableUnits: e.target.value })} style={{ marginTop: 8 }} />
        <label>Minimum Amount</label>
        <input placeholder="Minimum Amount" value={form.minimumAmount} onChange={(e) => setForm({ ...form, minimumAmount: e.target.value })} style={{ marginTop: 8 }} />
        <button onClick={createSecurity} style={{ marginTop: 8 }}>Create</button>
        {message ? <p className="toast-line">{message}</p> : null}
          </div>
        )}

        {activePanel === 'omnibus-orders' && (
          <div>
            <h3>Omnibus Orders</h3>
            {omnibusOrders.map((o) => (
              <div key={o.security_id} className="portfolio-row">
                <div>
                  <strong>{o.security_name}</strong>
                  <p>{Number(o.blocked_amount).toLocaleString()} ETB blocked across {o.blocked_orders} orders</p>
                </div>
                <button className="secondary" onClick={() => settleOmnibus(o.security_id)} disabled={Number(o.blocked_orders) === 0}>
                  Settle Omnibus (FOP)
                </button>
              </div>
            ))}
            {message ? <p className="toast-line">{message}</p> : null}
          </div>
        )}

        {activePanel === 'manage-bids' && (
          <div>
            <h3>Manage Bids</h3>
            {bids.map((b) => (
              <div key={b.id} className="portfolio-row">
                <div>
                  <strong>{b.full_name}</strong>
                  <p>{b.security_name} • {Number(b.amount).toLocaleString()} ETB</p>
                </div>
                <span className={`status-chip status-${String(b.status).toLowerCase()}`}>{b.status}</span>
                <div>
                <button className="secondary" onClick={() => settle(b.id)}>Trigger Settlement</button>
                <button onClick={() => interest(b.id)} style={{ marginLeft: 8 }}>Trigger Interest</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
      </main>
    </div>
  );
}
