import React from 'react';
import { Link } from 'react-router-dom';
import { Award, ShieldCheck, MapPin, Sparkles, HeartHandshake, Gem, ArrowRight } from 'lucide-react';
import PageSEO from '../components/PageSEO';
import { useSettings } from '../contexts/SettingsContext';

export default function About() {
  const { settings } = useSettings();
  const address = settings?.contact?.address || 'Infront of UCO Bank, Main Road, Bargarh, Odisha 768028';
  const phone = settings?.contact?.phone || '+91 98613 70022';

  return (
    <div style={{ paddingTop: '130px', paddingBottom: '80px', background: '#faf8f4', minHeight: '100vh' }}>
      <PageSEO
        title="About Shree Satyanarayan Jewellers | Bargarh, Odisha"
        description="Learn about Shree Satyanarayan Jewellers on Main Road, Bargarh, Odisha — our BIS 916 hallmarked gold & silver craftsmanship, transparent pricing, and customer-first showroom experience."
      />

      <div className="container" style={{ maxWidth: '1040px' }}>
        <div className="text-center mb-5">
          <span
            className="d-inline-block px-3 py-1 rounded-pill mb-3 fw-bold"
            style={{ background: '#fbf5e6', border: '1px solid rgba(207, 168, 95, 0.45)', color: '#8a6214', fontSize: '12px', letterSpacing: '0.15em', textTransform: 'uppercase' }}
          >
            About SSJ
          </span>
          <h1 className="fw-bold mb-3" style={{ fontFamily: 'Playfair Display, serif', color: '#161412', fontSize: 'clamp(2rem, 4vw, 3rem)' }}>
            Shree Satyanarayan Jewellers, Bargarh
          </h1>
          <p className="text-muted mx-auto" style={{ maxWidth: '720px', fontSize: '15.5px', lineHeight: '1.75' }}>
            Located on Main Road, Bargarh, Odisha, Shree Satyanarayan Jewellers brings together traditional Indian artistry,
            BIS 916 hallmarked 22K gold purity, fine silver ornaments, and modern Virtual AR Try-On convenience.
          </p>
        </div>

        <div className="row g-4 mb-5">
          <div className="col-md-4">
            <div className="bg-white p-4 rounded-4 h-100" style={{ border: '1px solid #eae4d8' }}>
              <div className="mb-3 d-inline-flex p-3 rounded-3" style={{ background: '#fbf5e6', color: '#9a6e19' }}>
                <Award size={24} />
              </div>
              <h4 className="fw-bold mb-2" style={{ fontFamily: 'Playfair Display, serif' }}>BIS 916 Hallmarked Purity</h4>
              <p className="text-muted small m-0" style={{ lineHeight: '1.7' }}>
                Every gold ornament is crafted to strict purity standards with transparent weight, making charges, and live daily gold rate clarity.
              </p>
            </div>
          </div>

          <div className="col-md-4">
            <div className="bg-white p-4 rounded-4 h-100" style={{ border: '1px solid #eae4d8' }}>
              <div className="mb-3 d-inline-flex p-3 rounded-3" style={{ background: '#fbf5e6', color: '#9a6e19' }}>
                <Gem size={24} />
              </div>
              <h4 className="fw-bold mb-2" style={{ fontFamily: 'Playfair Display, serif' }}>Gold, Silver &amp; Bridal Craft</h4>
              <p className="text-muted small m-0" style={{ lineHeight: '1.7' }}>
                From classic 22K gold necklaces, harams, bangles, and rings to silver payal, bracelets, and traditional bridal sets tailored for Odisha celebrations.
              </p>
            </div>
          </div>

          <div className="col-md-4">
            <div className="bg-white p-4 rounded-4 h-100" style={{ border: '1px solid #eae4d8' }}>
              <div className="mb-3 d-inline-flex p-3 rounded-3" style={{ background: '#fbf5e6', color: '#9a6e19' }}>
                <HeartHandshake size={24} />
              </div>
              <h4 className="fw-bold mb-2" style={{ fontFamily: 'Playfair Display, serif' }}>Personal Showroom Care</h4>
              <p className="text-muted small m-0" style={{ lineHeight: '1.7' }}>
                Preview designs at home with our live AR Try-On Studio, then visit our Bargarh showroom or connect on WhatsApp for bespoke sizing and styling.
              </p>
            </div>
          </div>
        </div>

        <div className="p-4 p-md-5 rounded-4 text-white" style={{ background: 'linear-gradient(135deg, #161412 0%, #242019 100%)', border: '1px solid rgba(207, 168, 95, 0.35)' }}>
          <div className="row align-items-center g-4">
            <div className="col-lg-8">
              <div className="d-flex align-items-center gap-2 mb-2" style={{ color: '#e8c67a', fontSize: '12px', fontWeight: '700', letterSpacing: '0.14em', textTransform: 'uppercase' }}>
                <MapPin size={15} /> Visit Our Bargarh Showroom
              </div>
              <h3 className="fw-bold text-white mb-2" style={{ fontFamily: 'Playfair Display, serif' }}>
                {address}
              </h3>
              <p className="m-0" style={{ color: 'rgba(255,255,255,0.72)', fontSize: '14px' }}>
                Call or WhatsApp us at <strong className="text-white">{phone}</strong> • Open Monday – Saturday, 10:00 AM – 8:30 PM
              </p>
            </div>
            <div className="col-lg-4 d-flex flex-wrap gap-2 justify-content-lg-end">
              <Link to="/shop" className="btn fw-bold px-4 py-2 rounded-pill" style={{ background: 'linear-gradient(135deg, #ecc97b, #cfa85f)', color: '#111' }}>
                Explore Collection <ArrowRight size={15} className="ms-1" />
              </Link>
              <Link to="/contact" className="btn btn-outline-light px-4 py-2 rounded-pill">
                Contact &amp; Directions
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
