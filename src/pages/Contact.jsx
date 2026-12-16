import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Clock, MessageCircle, Send, CheckCircle2 } from 'lucide-react';
import PageSEO from '../components/PageSEO';
import { useSettings } from '../contexts/SettingsContext';

const Contact = () => {
  const { settings } = useSettings();
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', subject: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const address = settings?.contact?.address || 'Infront of UCO Bank, Main Road, Bargarh, Odisha 768028';
  const phone = settings?.contact?.phone || '+91 98613 70022';
  const email = settings?.contact?.email || 'info@shreesatyanarayan.com';
  const whatsappNumber = String(settings?.whatsapp?.number || phone).replace(/\D/g, '') || '919861370022';

  const handleSubmit = (e) => {
    e.preventDefault();
    const text = `Hello Shree Satyanarayan Jewellers!%0AName: ${encodeURIComponent(form.firstName + ' ' + form.lastName)}%0AEmail: ${encodeURIComponent(form.email)}%0ASubject: ${encodeURIComponent(form.subject)}%0AMessage: ${encodeURIComponent(form.message)}`;
    window.open(`https://wa.me/${whatsappNumber}?text=${text}`, '_blank', 'noopener,noreferrer');
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 4000);
  };

  return (
    <div style={{ paddingTop: '130px', paddingBottom: '80px', background: '#faf8f4', minHeight: '100vh' }}>
      <PageSEO
        title="Contact & Visit | Shree Satyanarayan Jewellers, Bargarh"
        description="Visit Shree Satyanarayan Jewellers at Main Road, Bargarh, Odisha 768028. View our showroom address, phone number, opening hours, and WhatsApp concierge."
      />

      <div className="container" style={{ maxWidth: '1080px' }}>
        <div className="text-center mb-5">
          <span
            className="d-inline-block px-3 py-1 rounded-pill mb-3 fw-bold"
            style={{ background: '#fbf5e6', border: '1px solid rgba(207, 168, 95, 0.45)', color: '#8a6214', fontSize: '12px', letterSpacing: '0.15em', textTransform: 'uppercase' }}
          >
            Contact &amp; Visit
          </span>
          <h1 className="fw-bold mb-2" style={{ fontFamily: 'Playfair Display, serif', color: '#161412', fontSize: 'clamp(2rem, 4vw, 2.9rem)' }}>
            Visit Our Bargarh Showroom
          </h1>
          <p className="text-muted mx-auto" style={{ maxWidth: '640px', fontSize: '15px' }}>
            We welcome you to explore our gold, silver, and bridal collections in person or connect with our team directly.
          </p>
        </div>

        <div className="row g-4 mb-5">
          <div className="col-md-6 col-lg-3">
            <div className="bg-white p-4 rounded-4 h-100 text-center" style={{ border: '1px solid #eae4d8' }}>
              <div className="mb-3 d-inline-flex p-3 rounded-circle" style={{ background: '#fbf5e6', color: '#9a6e19' }}>
                <MapPin size={22} />
              </div>
              <h5 className="fw-bold mb-2" style={{ fontFamily: 'Playfair Display, serif' }}>Showroom Address</h5>
              <p className="text-muted small m-0">{address}</p>
            </div>
          </div>

          <div className="col-md-6 col-lg-3">
            <div className="bg-white p-4 rounded-4 h-100 text-center" style={{ border: '1px solid #eae4d8' }}>
              <div className="mb-3 d-inline-flex p-3 rounded-circle" style={{ background: '#fbf5e6', color: '#9a6e19' }}>
                <Phone size={22} />
              </div>
              <h5 className="fw-bold mb-2" style={{ fontFamily: 'Playfair Display, serif' }}>Phone &amp; WhatsApp</h5>
              <a href={`tel:${phone.replace(/\s+/g, '')}`} className="text-dark fw-semibold small d-block mb-1 text-decoration-none">
                {phone}
              </a>
              <a href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noreferrer" className="small text-success fw-semibold text-decoration-none">
                Chat on WhatsApp →
              </a>
            </div>
          </div>

          <div className="col-md-6 col-lg-3">
            <div className="bg-white p-4 rounded-4 h-100 text-center" style={{ border: '1px solid #eae4d8' }}>
              <div className="mb-3 d-inline-flex p-3 rounded-circle" style={{ background: '#fbf5e6', color: '#9a6e19' }}>
                <Mail size={22} />
              </div>
              <h5 className="fw-bold mb-2" style={{ fontFamily: 'Playfair Display, serif' }}>Email Us</h5>
              <a href={`mailto:${email}`} className="text-dark fw-semibold small text-decoration-none">
                {email}
              </a>
            </div>
          </div>

          <div className="col-md-6 col-lg-3">
            <div className="bg-white p-4 rounded-4 h-100 text-center" style={{ border: '1px solid #eae4d8' }}>
              <div className="mb-3 d-inline-flex p-3 rounded-circle" style={{ background: '#fbf5e6', color: '#9a6e19' }}>
                <Clock size={22} />
              </div>
              <h5 className="fw-bold mb-2" style={{ fontFamily: 'Playfair Display, serif' }}>Opening Hours</h5>
              <p className="text-muted small m-0">Mon – Sat: 10:00 AM – 8:30 PM<br />Sunday: By Appointment</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 p-md-5 rounded-4" style={{ border: '1px solid #eae4d8' }}>
          <h3 className="fw-bold mb-1" style={{ fontFamily: 'Playfair Display, serif' }}>Send an Enquiry</h3>
          <p className="text-muted small mb-4">Looking for a custom bridal set, gold rate quote, or product availability? Send us a message.</p>

          {submitted && (
            <div className="alert alert-success d-flex align-items-center gap-2 rounded-3">
              <CheckCircle2 size={18} />
              <span>Opening WhatsApp with your enquiry details!</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label small fw-bold text-muted text-uppercase">First Name</label>
                <input
                  type="text"
                  className="form-control"
                  style={{ borderRadius: '12px', padding: '11px 14px' }}
                  placeholder="First Name"
                  value={form.firstName}
                  onChange={e => setForm({ ...form, firstName: e.target.value })}
                  required
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-bold text-muted text-uppercase">Last Name</label>
                <input
                  type="text"
                  className="form-control"
                  style={{ borderRadius: '12px', padding: '11px 14px' }}
                  placeholder="Last Name"
                  value={form.lastName}
                  onChange={e => setForm({ ...form, lastName: e.target.value })}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-bold text-muted text-uppercase">Email</label>
                <input
                  type="email"
                  className="form-control"
                  style={{ borderRadius: '12px', padding: '11px 14px' }}
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-bold text-muted text-uppercase">Subject</label>
                <input
                  type="text"
                  className="form-control"
                  style={{ borderRadius: '12px', padding: '11px 14px' }}
                  placeholder="e.g. Bridal Necklace Enquiry"
                  value={form.subject}
                  onChange={e => setForm({ ...form, subject: e.target.value })}
                  required
                />
              </div>
              <div className="col-12">
                <label className="form-label small fw-bold text-muted text-uppercase">Message</label>
                <textarea
                  rows="4"
                  className="form-control"
                  style={{ borderRadius: '12px', padding: '11px 14px' }}
                  placeholder="Write your message or preferred jewellery design..."
                  value={form.message}
                  onChange={e => setForm({ ...form, message: e.target.value })}
                  required
                />
              </div>
              <div className="col-12 mt-3">
                <button
                  type="submit"
                  className="btn fw-bold px-4 py-3 rounded-pill d-inline-flex align-items-center gap-2"
                  style={{ background: 'linear-gradient(135deg, #ecc97b, #cfa85f)', color: '#111' }}
                >
                  <MessageCircle size={17} /> Send Enquiry via WhatsApp
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Contact;
