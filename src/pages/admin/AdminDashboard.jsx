import { useEffect, useState } from 'react';
import api from '../../api/client.js';

export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [bids, setBids] = useState([]);
  const [payments, setPayments] = useState([]);
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    const load = async () => {
      const [u, b, p, l] = await Promise.all([
        api.get('/admin/users'),
        api.get('/admin/bids'),
        api.get('/admin/payments'),
        api.get('/admin/logs')
      ]);
      setUsers(u.data);
      setBids(b.data);
      setPayments(p.data);
      setLogs(l.data);
    };
    load();
  }, []);

  return (
    <div className="dashboard-layout" style={{ gridTemplateColumns: '1fr 1fr' }}>
      <section className="panel">
        <h3>Users</h3>
        {users.slice(0, 10).map((u) => (
          <div key={u.id} className="txn-row">
            <div>
              <strong>{u.full_name}</strong>
              <p>{u.email}</p>
            </div>
            <span className="badge">{u.role}</span>
          </div>
        ))}
      </section>
      <section className="panel">
        <h3>Bids</h3>
        {bids.slice(0, 10).map((b) => (
          <div key={b.id} className="txn-row">
            <div>
              <strong>{b.security_name}</strong>
              <p>{b.full_name}</p>
            </div>
            <span className={`status-chip status-${String(b.status).toLowerCase()}`}>{b.status}</span>
          </div>
        ))}
      </section>
      <section className="panel">
        <h3>Payment Logs</h3>
        {payments.slice(0, 10).map((p) => (
          <div key={p.id} className="txn-row">
            <div>
              <strong>{p.command_id}</strong>
              <p>{p.telebirr_request_id || '-'}</p>
            </div>
            <span className="badge">{p.status}</span>
          </div>
        ))}
      </section>
      <section className="panel">
        <h3>System Logs</h3>
        {logs.slice(0, 10).map((l) => (
          <div key={l.id} className="txn-row">
            <div>
              <strong>{l.action}</strong>
              <p>{l.entity_type || 'SYSTEM'}</p>
            </div>
            <span className="badge">{l.severity}</span>
          </div>
        ))}
      </section>
    </div>
  );
}
