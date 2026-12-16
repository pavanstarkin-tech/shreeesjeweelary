import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Sparkles, BookOpen, CheckCircle2, ArrowRight } from 'lucide-react';
import PageSEO from '../components/PageSEO';

export default function KnowledgeHub() {
  const guides = [
    {
      badge: 'Gold Purity',
      title: '22K (916) vs 24K (999) Gold — Which Should You Choose?',
      points: [
        '24K (99.9% pure gold) is ideal for coins and bars, as pure gold is naturally soft.',
        '22K (91.6% pure gold, marked 916) blends 22 parts gold with 2 parts alloy for strength, making it the gold standard for necklaces, bangles, rings, and bridal jewellery.',
        '18K (75% gold) is commonly used for intricate diamond-studded settings that require extra grip.'
      ]
    },
    {
      badge: 'BIS Hallmarking',
      title: 'How to Verify BIS Hallmark & HUID on Your Jewellery',
      points: [
        'Look for the BIS triangle logo certifying purity tested at an authorized Assaying & Hallmarking Centre.',
        'Check the 3-digit purity grade (e.g., 22K916 for 22-karat gold).',
        'Verify the unique 6-character alphanumeric HUID (Hallmark Unique Identification) code via the official BIS Care app.'
      ]
    },
    {
      badge: 'Silver & 925 Sterling',
      title: 'Understanding Traditional Silver & 925 Sterling Silver',
      points: [
        'Traditional silver ornaments such as payal (anklets), toe rings, and ceremonial items are crafted for daily durability and timeless lustre.',
        '925 Sterling Silver contains 92.5% pure silver alloyed for crisp modern rings, chains, bracelets, and earrings.',
        'Store silver pieces in zip-lock pouches away from moisture and perfumes to minimize natural tarnish.'
      ]
    },
    {
      badge: 'Jewellery Care',
      title: 'Simple Care Habits to Keep Gold & Gemstones Brilliant',
      points: [
        'Always put on jewellery after applying perfume, hairspray, or lotion.',
        'Store necklaces flat or in individual velvet-lined compartments to prevent scratches and tangles.',
        'Clean gently with lukewarm water, mild soap, and a soft brush—avoid harsh ultrasonic cleaners on Kundan, Polki, or pearl-set pieces.'
      ]
    }
  ];

  return (
    <div style={{ paddingTop: '130px', paddingBottom: '80px', background: '#faf8f4', minHeight: '100vh' }}>
      <PageSEO
        title="Jewellery Knowledge Hub | Purity, Hallmarking & Care | Shree Satyanarayan Jewellers"
        description="Read practical buying guides from Shree Satyanarayan Jewellers, Bargarh: 22K vs 24K gold purity, BIS 916 hallmarking & HUID verification, 925 sterling silver, and jewellery care."
      />

      <div className="container" style={{ maxWidth: '1060px' }}>
        <div className="text-center mb-5">
          <span
            className="d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill mb-3 fw-bold"
            style={{ background: '#fbf5e6', border: '1px solid rgba(207, 168, 95, 0.45)', color: '#8a6214', fontSize: '12px', letterSpacing: '0.15em', textTransform: 'uppercase' }}
          >
            <BookOpen size={14} /> Jewellery Knowledge Hub
          </span>
          <h1 className="fw-bold mb-3" style={{ fontFamily: 'Playfair Display, serif', color: '#161412', fontSize: 'clamp(2rem, 4vw, 3rem)' }}>
            Purity, Hallmarking, Buying Guides &amp; Care
          </h1>
          <p className="text-muted mx-auto" style={{ maxWidth: '720px', fontSize: '15.5px', lineHeight: '1.75' }}>
            Everything you need to know before choosing gold, bridal, or silver jewellery at our Main Road, Bargarh showroom.
          </p>
        </div>

        <div className="row g-4 mb-5">
          {guides.map((g, idx) => (
            <div key={idx} className="col-md-6">
              <div className="bg-white p-4 rounded-4 h-100 d-flex flex-column" style={{ border: '1px solid #eae4d8' }}>
                <div className="mb-2">
                  <span className="px-3 py-1 rounded-pill fw-bold" style={{ background: '#fbf5e6', color: '#8a6214', fontSize: '11px', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                    {g.badge}
                  </span>
                </div>
                <h4 className="fw-bold mb-3" style={{ fontFamily: 'Playfair Display, serif', color: '#161412' }}>
                  {g.title}
                </h4>
                <ul className="list-unstyled m-0 d-flex flex-column gap-2 text-muted small" style={{ lineHeight: '1.65' }}>
                  {g.points.map((pt, pIdx) => (
                    <li key={pIdx} className="d-flex align-items-start gap-2">
                      <CheckCircle2 size={16} style={{ color: '#cfa85f', flexShrink: 0, marginTop: '3px' }} />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white p-4 p-md-5 rounded-4 text-center" style={{ border: '1px solid #eae4d8' }}>
          <h4 className="fw-bold mb-2" style={{ fontFamily: 'Playfair Display, serif' }}>Ready to Try Designs Live?</h4>
          <p className="text-muted small mb-4">
            Experience our necklaces, earrings, bangles, rings, and maang tikka in real time with our Virtual AR Try-On Studio.
          </p>
          <div className="d-flex flex-wrap justify-content-center gap-3">
            <Link to="/try-on" className="btn fw-bold px-4 py-2 rounded-pill" style={{ background: 'linear-gradient(135deg, #ecc97b, #cfa85f)', color: '#111' }}>
              <Sparkles size={15} className="me-1" /> Launch AR Try-On
            </Link>
            <Link to="/shop" className="btn btn-outline-dark px-4 py-2 rounded-pill">
              Browse Jewellery <ArrowRight size={15} className="ms-1" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
