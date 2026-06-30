import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { HeartHandshake, ShieldCheck, Search, Zap, Calendar, MapPin, Award, CheckCircle } from 'lucide-react';

const LandingPage = () => {
  const [activeFaq, setActiveFaq] = useState(null);
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const toggleFaq = (index) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (contactForm.name && contactForm.email && contactForm.message) {
      setSubmitted(true);
      setContactForm({ name: '', email: '', message: '' });
      setTimeout(() => setSubmitted(false), 5000);
    }
  };

  const faqs = [
    {
      q: 'What types of medicines can I donate?',
      a: 'You can donate any unused, unopened prescription or over-the-counter medicines that are sealed in their original manufacturer packaging. We do NOT accept loose tablets, opened syrups, expired products, or temperature-sensitive medications like insulin unless specified.',
    },
    {
      q: 'Is MedLink free to use?',
      a: 'Yes, donating and requesting medicines is entirely free. If you choose to sell or buy low-cost unused medicines, a nominal price (set by the owner) may apply. MedLink does not charge any service fees.',
    },
    {
      q: 'How does the OCR scanning work?',
      a: 'When you take a picture of a medicine package, our integrated OCR scanner reads the labels to extract details like the name, manufacturer, batch number, manufacturing date, and expiry date. This automatically fills out the donation form, saving you time!',
    },
    {
      q: 'Are the medicine listings verified?',
      a: 'Yes, every medicine listing goes through an administrative review process. Administrators verify the label details, manufacturer information, and expiry date before the listing becomes active on the platform.',
    },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="hero">
        <div className="container" style={{ padding: '40px 24px' }}>
          <h1 className="hero-title">
            Share Unused Medicines.<br />
            <span style={{ color: 'var(--secondary)' }}>Save Lives. Reduce Waste.</span>
          </h1>
          <p className="hero-subtitle">
            MedLink is a modern healthcare network connecting donors, clinics, and patients. 
            Donate surplus unexpired medicines, buy affordable listings, or request what you need.
          </p>
          <div className="hero-actions">
            <Link to="/donate" className="btn btn-primary" style={{ padding: '14px 28px', fontSize: '16px' }}>
              <HeartHandshake size={20} /> Donate Unused Medicine
            </Link>
            <Link to="/buy" className="btn btn-outline" style={{ padding: '14px 28px', fontSize: '16px', backgroundColor: 'var(--bg-surface)' }}>
              <Search size={20} /> Browse Available Medicines
            </Link>
          </div>

          {/* Startups Visual elements */}
          <div style={{
            marginTop: '48px',
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)',
            padding: '24px',
            boxShadow: 'var(--shadow-lg)',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '24px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', textAlign: 'left' }}>
              <div style={{ padding: '10px', borderRadius: 'var(--radius-md)', backgroundColor: 'rgba(37, 99, 235, 0.1)', color: 'var(--primary)' }}>
                <Zap size={24} />
              </div>
              <div>
                <h4 style={{ fontWeight: 700 }}>AI OCR Scanner</h4>
                <p style={{ fontSize: '13px', color: 'var(--text-sub)' }}>Auto-fill form fields by scanning labels</p>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', textAlign: 'left' }}>
              <div style={{ padding: '10px', borderRadius: 'var(--radius-md)', backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--secondary)' }}>
                <ShieldCheck size={24} />
              </div>
              <div>
                <h4 style={{ fontWeight: 700 }}>Listing Verification</h4>
                <p style={{ fontSize: '13px', color: 'var(--text-sub)' }}>Checked by admins for safety & security</p>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', textAlign: 'left' }}>
              <div style={{ padding: '10px', borderRadius: 'var(--radius-md)', backgroundColor: 'rgba(6, 182, 212, 0.1)', color: 'var(--accent)' }}>
                <Calendar size={24} />
              </div>
              <div>
                <h4 style={{ fontWeight: 700 }}>Expiry Tracking</h4>
                <p style={{ fontSize: '13px', color: 'var(--text-sub)' }}>Real-time alerts for expiring batches</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="stats">
        <div className="container stats-grid">
          <div className="stat-item">
            <h3>4,850+</h3>
            <p>Active Donors</p>
          </div>
          <div className="stat-item">
            <h3>12,400+</h3>
            <p>Medicine Packs Shared</p>
          </div>
          <div className="stat-item">
            <h3>$145,000+</h3>
            <p>Patient Expenses Saved</p>
          </div>
          <div className="stat-item">
            <h3>100%</h3>
            <p>Verified Listings</p>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="section" style={{ backgroundColor: 'var(--bg-surface)' }}>
        <div className="container">
          <div className="section-header">
            <h2>Why Choose MedLink?</h2>
            <p>Our platform resolves the critical issue of medicine wastage by offering structured digital tools for donors and seekers.</p>
          </div>
          <div className="features-grid">
            <div className="card feature-card">
              <div className="feature-icon">
                <HeartHandshake size={24} />
              </div>
              <h3 style={{ margin: '16px 0 8px 0', fontWeight: 700 }}>Support Sustainability</h3>
              <p style={{ fontSize: '14px', color: 'var(--text-sub)' }}>
                Help save the environment and cut down medical waste by sharing safe, unused medicines before they expire.
              </p>
            </div>
            <div className="card feature-card">
              <div className="feature-icon" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--secondary)' }}>
                <Zap size={24} />
              </div>
              <h3 style={{ margin: '16px 0 8px 0', fontWeight: 700 }}>Smart OCR Scanning</h3>
              <p style={{ fontSize: '14px', color: 'var(--text-sub)' }}>
                Don't waste time typing complex chemical compound names. Upload medicine images and let our AI handle label extraction.
              </p>
            </div>
            <div className="card feature-card">
              <div className="feature-icon" style={{ backgroundColor: 'rgba(6, 182, 212, 0.1)', color: 'var(--accent)' }}>
                <ShieldCheck size={24} />
              </div>
              <h3 style={{ margin: '16px 0 8px 0', fontWeight: 700 }}>Trusted Platform</h3>
              <p style={{ fontSize: '14px', color: 'var(--text-sub)' }}>
                Admin approval filters ensure all list items contain correct batch details, transparent locations, and readable dates.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2>How It Works</h2>
            <p>Three simple steps to share or find medicines on the MedLink platform.</p>
          </div>
          <div className="steps-grid">
            <div className="card step-card">
              <span className="step-number">1</span>
              <h3 style={{ marginTop: '16px', fontWeight: 700, marginBottom: '8px' }}>Register Profile</h3>
              <p style={{ fontSize: '14px', color: 'var(--text-sub)' }}>
                Sign up as a user. Authenticate securely using JWT token credentials and fill out your local contact information.
              </p>
            </div>
            <div className="card step-card">
              <span className="step-number">2</span>
              <h3 style={{ marginTop: '16px', fontWeight: 700, marginBottom: '8px' }}>Scan & Share</h3>
              <p style={{ fontSize: '14px', color: 'var(--text-sub)' }}>
                Upload medicine images. The OCR service parses the metadata to auto-fill the donation form. Click submit to request admin verification.
              </p>
            </div>
            <div className="card step-card">
              <span className="step-number">3</span>
              <h3 style={{ marginTop: '16px', fontWeight: 700, marginBottom: '8px' }}>Claim or Fulfill</h3>
              <p style={{ fontSize: '14px', color: 'var(--text-sub)' }}>
                Patients search medicines by name or filters and check out listings. Donors coordinate the collection or shipping directly.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="section" style={{ backgroundColor: 'var(--bg-surface)' }}>
        <div className="container">
          <div className="section-header">
            <h2>What Our Users Say</h2>
            <p>Hear from doctors, donors, and patients about their experience with MedLink.</p>
          </div>
          <div className="testimonials-grid">
            <div className="card testimonial-card">
              <div className="testimonial-stars">★★★★★</div>
              <p style={{ fontStyle: 'italic', fontSize: '14px', color: 'var(--text-sub)' }}>
                "As a local clinic coordinator, we often have surplus supplies. MedLink allowed us to donate unexpired medicine boxes to patients who couldn't afford them otherwise."
              </p>
              <div className="testimonial-author">
                <div className="testimonial-avatar" style={{ backgroundColor: 'var(--primary)' }}>DR</div>
                <div>
                  <h4 style={{ fontWeight: 700, fontSize: '14px' }}>Dr. Daniel R.</h4>
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Clinic Volunteer</p>
                </div>
              </div>
            </div>
            <div className="card testimonial-card">
              <div className="testimonial-stars">★★★★★</div>
              <p style={{ fontStyle: 'italic', fontSize: '14px', color: 'var(--text-sub)' }}>
                "The OCR scanner was amazingly accurate! I uploaded a photo of my unused allergy pills, it extracted all parameters including the expiry date, and verified in minutes."
              </p>
              <div className="testimonial-author">
                <div className="testimonial-avatar" style={{ backgroundColor: 'var(--secondary)' }}>SM</div>
                <div>
                  <h4 style={{ fontWeight: 700, fontSize: '14px' }}>Sarah M.</h4>
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Medicine Donor</p>
                </div>
              </div>
            </div>
            <div className="card testimonial-card">
              <div className="testimonial-stars">★★★★★</div>
              <p style={{ fontStyle: 'italic', fontSize: '14px', color: 'var(--text-sub)' }}>
                "I was looking for a costly cardiovascular drug. I found an approved listing on MedLink in my city and collected it. The platform is a lifesaver!"
              </p>
              <div className="testimonial-author">
                <div className="testimonial-avatar" style={{ backgroundColor: 'var(--accent)' }}>JK</div>
                <div>
                  <h4 style={{ fontWeight: 700, fontSize: '14px' }}>James K.</h4>
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Platform Seeker</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="section" id="faq">
        <div className="container">
          <div className="section-header">
            <h2>Frequently Asked Questions</h2>
            <p>Everything you need to know about the platform operations.</p>
          </div>
          <div className="faq-list">
            {faqs.map((faq, index) => (
              <div key={index} className="faq-item">
                <div className="faq-question" onClick={() => toggleFaq(index)}>
                  <span>{faq.q}</span>
                  <span style={{ fontSize: '20px', fontWeight: 'bold' }}>{activeFaq === index ? '−' : '+'}</span>
                </div>
                {activeFaq === index && (
                  <div className="faq-answer">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="section" id="contact" style={{ backgroundColor: 'var(--bg-surface)' }}>
        <div className="container">
          <div className="section-header">
            <h2>Get in Touch</h2>
            <p>Have questions about donation categories, clinic partnerships, or technical issues? Contact our help desk.</p>
          </div>
          <div className="contact-layout">
            <div className="contact-info">
              <div>
                <h4 style={{ fontWeight: 700, marginBottom: '8px' }}>Office Address</h4>
                <p style={{ color: 'var(--text-sub)', fontSize: '14px' }}>
                  MedLink Headquarters<br />
                  102 Health Center Boulevard, Suite 500<br />
                  Boston, MA 02111
                </p>
              </div>
              <div>
                <h4 style={{ fontWeight: 700, marginBottom: '8px' }}>Email & Telephone</h4>
                <p style={{ color: 'var(--text-sub)', fontSize: '14px' }}>
                  support@medlink.com<br />
                  +1 (800) 555-0199
                </p>
              </div>
              <div style={{ display: 'flex', gap: '8px', color: 'var(--primary)', fontWeight: 600 }}>
                <Award size={18} /> Startup of the Year Nominations
              </div>
            </div>
            
            <form className="card" onSubmit={handleContactSubmit}>
              {submitted && (
                <div style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--secondary)', padding: '12px', borderRadius: 'var(--radius-sm)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
                  <CheckCircle size={16} /> Thank you! Your message has been sent successfully. We will respond shortly.
                </div>
              )}
              <div className="form-group">
                <label className="form-label" htmlFor="contact-name">Name</label>
                <input 
                  type="text" 
                  id="contact-name"
                  className="form-input" 
                  value={contactForm.name}
                  onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                  placeholder="Your Name" 
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="contact-email">Email Address</label>
                <input 
                  type="email" 
                  id="contact-email"
                  className="form-input" 
                  value={contactForm.email}
                  onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                  placeholder="you@example.com" 
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="contact-message">Message</label>
                <textarea 
                  id="contact-message"
                  className="form-input form-textarea" 
                  value={contactForm.message}
                  onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                  placeholder="How can we help you?" 
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Send Message</button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
