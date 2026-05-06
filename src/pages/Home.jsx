import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { roleToRoute } from '../auth/roleRoute.js';
import { useState } from 'react';

const faqs = [
  {
    q: 'What is the purpose of the investor portal?',
    a: 'It enables Ethiopian retail investors to buy government securities, track holdings, and receive maturity/interest updates.'
  },
  {
    q: 'How is payment completed?',
    a: 'Orders are confirmed via telebirr PIN authorization flow and then settled through the CSD lifecycle.'
  },
  {
    q: 'Who can access the platform?',
    a: 'Investors, CSD operators, and administrators each access dedicated dashboards with role-based permissions.'
  },
  {
    q: 'Is transaction data traceable?',
    a: 'Yes. All bid, payment, settlement, and interest actions are audit-logged for operational and compliance reporting.'
  }
];

export default function Home() {
  const { user } = useAuth();
  const [openFaq, setOpenFaq] = useState(0);

  if (user?.role) {
    return <Navigate to={roleToRoute(user.role)} replace />;
  }

  return (
    <div className="landing">
      <section id="home" className="hero">
        <h1>Central Banking Digital Platform</h1>
        <p>Secure investment access for treasury bills and bonds with integrated identity, payment, and settlement workflows.</p>
      </section>

      <section id="about" className="about-grid">
        <article className="glass-card">
          <h3>Our Purpose</h3>
          <p>
            Provide a modern digital channel for Ethiopian citizens to invest in government securities with confidence and transparency.
          </p>
        </article>
        <article className="glass-card">
          <h3>NBE Role</h3>
          <p>
            NBE governs issuance visibility, investment controls, and settlement oversight while maintaining audit-grade reporting.
          </p>
        </article>
        <article className="glass-card">
          <h3>Banking Ecosystem</h3>
          <p>
            The platform connects investors, treasury operations, payment rails, and CSD backoffice actions in one continuous flow.
          </p>
        </article>
      </section>

      <section id="faq" className="faq-wrap">
        <h2>Frequently asked questions</h2>
        {faqs.map((item, idx) => (
          <div key={item.q} className="faq-item">
            <button className="faq-q" onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}>{item.q}</button>
            {openFaq === idx ? <p className="faq-a">{item.a}</p> : null}
          </div>
        ))}
      </section>

      <section id="news" className="news-card">
        <h2>Latest News</h2>
        <p>Official announcements and regulatory updates from National Bank of Ethiopia.</p>
        <a href="#home" className="read-link">See Detail</a>
      </section>
    </div>
  );
}
