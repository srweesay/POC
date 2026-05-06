import { useEffect, useMemo, useState } from "react";
import api from "../../api/client.js";

const statusLabel = {
  PENDING: "Pending Payment",
  BLOCKED: "Funds Blocked",
  FAILED: "Payment Failed",
  SETTLED: "Settled in CSD",
  COMPLETED: "Completed",
};

export default function InvestorDashboard() {
  const [securities, setSecurities] = useState([]);
  const [portfolio, setPortfolio] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [activePanel, setActivePanel] = useState("dashboard");
  const [buyType, setBuyType] = useState("T_BILL");
  const [banks, setBanks] = useState([]);
  const [profileMessage, setProfileMessage] = useState("");
  const [profileError, setProfileError] = useState("");
  const [profileSaving, setProfileSaving] = useState(false);
  const [form, setForm] = useState({
    securityId: "",
    amount: "",
    telebirrPhone: "251900003232",
  });
  const [profileForm, setProfileForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phoneNumber: "",
    nationalId: "",
    safeKeepingAgent: "",
    username: "",
    password: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState("");

  const securitiesByType = useMemo(
    () => securities.filter((s) => s.security_type === buyType),
    [securities, buyType]
  );

  const selectedSecurity = useMemo(
    () => securities.find((s) => s.id === form.securityId),
    [securities, form.securityId]
  );

  const money = (value) => Number(value || 0).toLocaleString();

  const loadAll = async () => {
    const [s, p, t] = await Promise.all([
      api.get("/investor/securities"),
      api.get("/investor/portfolio"),
      api.get("/investor/transactions"),
    ]);
    setSecurities(s.data);
    setPortfolio(p.data);
    setTransactions(t.data);
  };

  const loadProfile = async () => {
    const response = await api.get("/investor/profile");
    const data = response.data;
    const nameParts = String(data.full_name || "").split(" ");
    const firstName = nameParts.shift() || "";
    const lastName = nameParts.join(" ");
    setBanks(data.banks || []);
    setProfileForm({
      firstName,
      lastName,
      email: data.email || "",
      phoneNumber: data.phone_number || "",
      nationalId: data.national_id || "",
      safeKeepingAgent: data.safe_keeping_agent || "",
      username: data.username || "",
      password: "",
    });
  };

  useEffect(() => {
    loadAll();
    loadProfile();
  }, []);

  useEffect(() => {
    setForm((prev) => ({ ...prev, securityId: "" }));
  }, [buyType]);

  const placeBid = async () => {
    setSubmitting(true);
    setToast("");
    try {
      const response = await api.post("/investor/bids", {
        securityId: form.securityId,
        amount: Number(form.amount),
        telebirrPhone: form.telebirrPhone,
      });
      setToast(response.data.userPrompt || "Payment request sent to telebirr.");
      setForm((prev) => ({ ...prev, securityId: "", amount: "" }));
      await loadAll();
    } catch (e) {
      setToast(e?.response?.data?.message || "Unable to place order");
    } finally {
      setSubmitting(false);
    }
  };

  const saveProfile = async () => {
    setProfileSaving(true);
    setProfileMessage("");
    setProfileError("");
    try {
      const response = await api.put("/investor/profile", profileForm);
      setProfileMessage(response.data?.message || "Profile updated successfully.");
      await loadProfile();
    } catch (e) {
      setProfileError(e?.response?.data?.message || "Unable to update profile.");
    } finally {
      setProfileSaving(false);
    }
  };

  const investedValue = portfolio.reduce(
    (sum, p) => sum + Number(p.amount || 0),
    0
  );
  const activeOrders = portfolio.filter((p) =>
    ["PENDING", "BLOCKED", "SETTLED"].includes(p.status)
  ).length;

  return (
    <div className="dashboard-container">
      <aside className="vscode-sidebar">
        <h3>Retail Investor</h3>
        <div
          className={`vscode-sidebar-item ${activePanel === "dashboard" ? "active" : ""}`}
          onClick={() => setActivePanel("dashboard")}
        >
          <span>📈</span>
          <span>Dashboard</span>
        </div>
        <div
          className={`vscode-sidebar-item ${activePanel === "portfolio" ? "active" : ""}`}
          onClick={() => setActivePanel("portfolio")}
        >
          <span>💼</span>
          <span>Portfolio</span>
        </div>
        <div
          className={`vscode-sidebar-item ${activePanel === "transactions" ? "active" : ""}`}
          onClick={() => setActivePanel("transactions")}
        >
          <span>📊</span>
          <span>Transaction Trail</span>
        </div>
        <div
          className={`vscode-sidebar-item ${activePanel === "profile" ? "active" : ""}`}
          onClick={() => setActivePanel("profile")}
        >
          <span>👤</span>
          <span>Profile</span>
        </div>
      </aside>

      <main className="main-content">
        <section className="panel">
          {activePanel === "dashboard" && (
            <div>
              <h2>Dashboard</h2>
              <div className="stats-row">
                <div className="stat-card">
                  <p>Total Invested</p>
                  <h3>{investedValue.toLocaleString()} ETB</h3>
                </div>
                <div className="stat-card">
                  <p>Active Orders</p>
                  <h3>{activeOrders}</h3>
                </div>
                <div className="stat-card">
                  <p>Available Instruments</p>
                  <h3>{securities.length}</h3>
                </div>
              </div>

              <h3>Buy Securities</h3>
              <div className="auth-btn-row" style={{ marginBottom: "12px" }}>
                <button
                  type="button"
                  className={buyType === "T_BILL" ? "" : "secondary"}
                  onClick={() => setBuyType("T_BILL")}
                >
                  T-Bill
                </button>
                <button
                  type="button"
                  className={buyType === "BOND" ? "" : "secondary"}
                  onClick={() => setBuyType("BOND")}
                >
                  Bond
                </button>
              </div>

              <label>{buyType === "T_BILL" ? "T-Bill" : "Bond"} Security</label>
              <select
                value={form.securityId}
                onChange={(e) => setForm({ ...form, securityId: e.target.value })}
              >
                <option value="">Select security</option>
                {securitiesByType.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} {s.tenor_days ? `(${s.tenor_days} days)` : ""}
                  </option>
                ))}
              </select>

              {buyType === "T_BILL" && selectedSecurity ? (
                <div className="preview-box" style={{ marginBottom: 12 }}>
                  <p>T-Bill Details (Published by CSD Operator)</p>
                  <strong>{selectedSecurity.name}</strong>
                  <small>
                    Tenor: {selectedSecurity.tenor_days || "N/A"} days • Discount Rate: {selectedSecurity.interest_rate}%
                  </small>
                  <small>
                    Auction Date: {selectedSecurity.auction_date || "N/A"} • Subscription Cutoff: {selectedSecurity.subscription_cutoff_at || "N/A"}
                  </small>
                  <small>
                    Issue Date: {selectedSecurity.issue_date || "N/A"} • Settlement Date: {selectedSecurity.settlement_date || "N/A"}
                  </small>
                  <small>
                    Maturity Date: {selectedSecurity.maturity_date || "N/A"} • Minimum Investment: {money(selectedSecurity.minimum_amount)} ETB
                  </small>
                </div>
              ) : null}

              {buyType === "BOND" && selectedSecurity ? (
                <div className="preview-box" style={{ marginBottom: 12 }}>
                  <p>Bond Details (Published by CSD Operator)</p>
                  <strong>{selectedSecurity.name}</strong>
                  <small>
                    ISIN: {selectedSecurity.isin || "N/A"} • Coupon Rate: {selectedSecurity.interest_rate}%
                  </small>
                  <small>
                    Coupon Frequency: {selectedSecurity.coupon_frequency || "N/A"} • Next Coupon Date: {selectedSecurity.coupon_payment_date || "N/A"}
                  </small>
                  <small>
                    Face Value: {money(selectedSecurity.face_value)} ETB • Available Units: {money(selectedSecurity.available_units)}
                  </small>
                  <small>
                    Issue Date: {selectedSecurity.issue_date || "N/A"} • Maturity Date: {selectedSecurity.maturity_date || "N/A"}
                  </small>
                </div>
              ) : null}

              {buyType === "T_BILL" ? <h4>T-Bill Subscription Form</h4> : <h4>Bond Purchase Form</h4>}

              <label>Investment Amount (ETB)</label>
              <input
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                placeholder={selectedSecurity ? `Minimum ${money(selectedSecurity.minimum_amount)} ETB` : "Minimum amount"}
              />

              <label>telebirr Phone Number</label>
              <input
                value={form.telebirrPhone}
                onChange={(e) => setForm({ ...form, telebirrPhone: e.target.value })}
                placeholder="2519XXXXXXXX"
              />

              <div className="preview-box">
                <p>Order Preview</p>
                <strong>{selectedSecurity ? selectedSecurity.name : "No security selected"}</strong>
                <small>
                  {form.amount || "0"} ETB • {form.telebirrPhone || "No phone"}
                </small>
              </div>

              <button
                onClick={placeBid}
                disabled={
                  submitting || !form.securityId || !form.amount || !form.telebirrPhone
                }
              >
                {submitting ? "Sending telebirr request..." : "Buy with telebirr"}
              </button>
              {toast ? <p className="toast-line">{toast}</p> : null}
            </div>
          )}

          {activePanel === "portfolio" && (
            <div>
              <h2>Portfolio</h2>
              {portfolio.map((b) => (
                <div className="portfolio-row" key={b.id}>
                  <div>
                    <strong>{b.security_name}</strong>
                    <p>{Number(b.amount).toLocaleString()} ETB</p>
                  </div>
                  <span className={`status-chip status-${b.status.toLowerCase()}`}>
                    {statusLabel[b.status] || b.status}
                  </span>
                </div>
              ))}
            </div>
          )}

          {activePanel === "transactions" && (
            <div>
              <h2>Transaction Trail</h2>
              {transactions.map((tx) => (
                <div className="txn-row" key={tx.id}>
                  <div>
                    <strong>{tx.transaction_type}</strong>
                    <p>{tx.provider_reference || "N/A"}</p>
                  </div>
                  <span className="badge">{tx.status}</span>
                </div>
              ))}
            </div>
          )}

          {activePanel === "profile" && (
            <div>
              <h2>Profile</h2>
              <label>First Name</label>
              <input
                value={profileForm.firstName}
                onChange={(e) => setProfileForm({ ...profileForm, firstName: e.target.value })}
              />
              <label>Last Name</label>
              <input
                value={profileForm.lastName}
                onChange={(e) => setProfileForm({ ...profileForm, lastName: e.target.value })}
              />
              <label>Email</label>
              <input
                value={profileForm.email}
                onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
              />
              <label>Phone Number</label>
              <input
                value={profileForm.phoneNumber}
                onChange={(e) => setProfileForm({ ...profileForm, phoneNumber: e.target.value })}
              />
              <label>National ID</label>
              <input value={profileForm.nationalId} readOnly />
              <label>Safe Keeping Agent</label>
              <select
                value={profileForm.safeKeepingAgent}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, safeKeepingAgent: e.target.value })
                }
              >
                <option value="">Select Ethiopian Bank</option>
                {banks.map((b) => (
                  <option value={b} key={b}>
                    {b}
                  </option>
                ))}
              </select>
              <label>User Name</label>
              <input
                value={profileForm.username}
                onChange={(e) => setProfileForm({ ...profileForm, username: e.target.value })}
              />
              <label>New Password (optional)</label>
              <input
                type="password"
                value={profileForm.password}
                onChange={(e) => setProfileForm({ ...profileForm, password: e.target.value })}
                placeholder="Leave blank to keep current password"
              />
              <button type="button" disabled={profileSaving} onClick={saveProfile}>
                {profileSaving ? "Saving..." : "Update Profile"}
              </button>
              {profileMessage ? <p className="success-text">{profileMessage}</p> : null}
              {profileError ? <p className="error-text">{profileError}</p> : null}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
