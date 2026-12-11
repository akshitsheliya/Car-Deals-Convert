import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Car, Store, Mail, Phone, MapPin } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-8">
      <div>
        <div className="text-xs text-muted mb-2">
          <Link to="/" className="hover:text-brand">Home</Link> › <b className="text-text">About</b>
        </div>
        <h1 className="text-3xl font-extrabold text-text">About CarsOne</h1>
        <p className="text-base text-muted mt-2 leading-relaxed">
          CarsOne is a focused new-car discovery platform built to make researching, comparing and buying a brand-new car in India simple and transparent.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { icon: Car, title: 'Only new cars', desc: 'Direct manufacturer specs, variant ladders and real-world comparisons.' },
          { icon: Store, title: 'Authorised dealers', desc: 'Verified showrooms across Indian cities with transparent offers.' },
          { icon: ShieldCheck, title: 'No spam promise', desc: 'You choose which showroom to contact and when.' },
        ].map((item) => (
          <div key={item.title} className="bg-surface border border-line rounded-2xl p-5">
            <item.icon className="w-6 h-6 text-brand mb-3" />
            <h2 className="text-base font-bold text-text">{item.title}</h2>
            <p className="text-xs text-muted mt-1 leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ContactPage() {
  const { showToast } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setName('');
    setEmail('');
    setMessage('');
    showToast('Thanks! Your message has been received.');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="text-xs text-muted mb-2">
        <Link to="/" className="hover:text-brand">Home</Link> › <b className="text-text">Contact</b>
      </div>
      <h1 className="text-3xl font-extrabold text-text mb-2">Contact CarsOne</h1>
      <p className="text-sm text-muted mb-8">Questions about listings, dealer partnerships or advertising? Reach out below.</p>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        <form onSubmit={handleSubmit} className="md:col-span-7 bg-surface border border-line rounded-2xl p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-text mb-1">Your name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface-2 border border-line text-sm text-text"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-text mb-1">Email address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface-2 border border-line text-sm text-text"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-text mb-1">Message</label>
            <textarea
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface-2 border border-line text-sm text-text"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-brand hover:bg-brand-dark text-white text-sm font-semibold cursor-pointer"
          >
            Send message
          </button>
        </form>

        <div className="md:col-span-5 bg-surface border border-line rounded-2xl p-6 space-y-4 text-sm">
          <h2 className="font-bold text-text">Support &amp; Partnerships</h2>
          <div className="flex items-center gap-2.5 text-muted text-xs">
            <Mail className="w-4 h-4 text-brand" /> support@carsone.example
          </div>
          <div className="flex items-center gap-2.5 text-muted text-xs">
            <Phone className="w-4 h-4 text-brand" /> +91 40 0000 0000
          </div>
          <div className="flex items-center gap-2.5 text-muted text-xs">
            <MapPin className="w-4 h-4 text-brand" /> Hyderabad, Telangana, India
          </div>
        </div>
      </div>
    </div>
  );
}

export function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-4 text-sm text-muted leading-relaxed">
      <h1 className="text-3xl font-extrabold text-text">Privacy Policy</h1>
      <p>
        CarsOne stores your selected city, saved cars, comparison list and colour theme locally in your browser&apos;s{' '}
        <code className="px-1.5 py-0.5 rounded bg-surface-2 text-text">localStorage</code>.
      </p>
      <p>
        When you submit a dealer quote or test-drive request, your contact details are used solely to connect you with the authorised dealership you selected.
      </p>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-4 text-sm text-muted leading-relaxed">
      <h1 className="text-3xl font-extrabold text-text">Terms of Use</h1>
      <p>
        All prices, specifications, mileage figures and dealer offers displayed on CarsOne are indicative. Final ex-showroom and on-road prices are confirmed by the respective authorised dealership at the time of booking.
      </p>
      <p>
        Vehicle photographs are sourced from Wikimedia Commons under Creative Commons licences with attribution.
      </p>
    </div>
  );
}
