"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowRight, CalendarDays, Check, ChevronDown, Clock3, Menu, ShieldCheck, Sparkles, X } from "lucide-react";

type Service = { id: string; name: string; description: string; price: number; duration: string; active: boolean };
type Booking = { id: string; serviceId: string; serviceName: string; price: number; date: string; time: string; name: string; phone: string; reg: string; make: string; status: "Confirmed" | "Cancelled" };
const starter: Service[] = [
  { id: "mini", name: "Mini Valet", description: "A freshen-up inside and out to get your car looking its best.", price: 25, duration: "45 mins", active: true },
  { id: "full", name: "Full Valet", description: "A thorough top-to-bottom clean for a beautifully refreshed finish.", price: 55, duration: "2 hours", active: true },
  { id: "outside", name: "Outside Clean", description: "A careful exterior wash and finish that brings back the shine.", price: 20, duration: "30 mins", active: true },
];
const times = ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00"];
const money = (n: number) => new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", maximumFractionDigits: 0 }).format(n);

export default function Home() {
  const [services, setServices] = useState<Service[]>(starter);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [selected, setSelected] = useState<Service | null>(null);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [form, setForm] = useState({ name: "", phone: "", reg: "", make: "" });
  const [confirmed, setConfirmed] = useState<Booking | null>(null);
  const [admin, setAdmin] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => {
    try {
      const s = localStorage.getItem("bywell-services");
      const b = localStorage.getItem("bywell-bookings");
      if (s) setServices(JSON.parse(s));
      if (b) setBookings(JSON.parse(b));
    } catch { /* start with sample services */ }
  }, []);
  useEffect(() => { localStorage.setItem("bywell-services", JSON.stringify(services)); }, [services]);
  useEffect(() => { localStorage.setItem("bywell-bookings", JSON.stringify(bookings)); }, [bookings]);

  const available = services.filter(s => s.active);
  const minDate = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const bookedTimes = useMemo(() => bookings.filter(b => b.date === date && b.status === "Confirmed").map(b => b.time), [bookings, date]);

  function book() {
    if (!selected || !date || !time || !form.name.trim() || !form.phone.trim() || !form.reg.trim()) return;
    const item: Booking = { id: crypto.randomUUID(), serviceId: selected.id, serviceName: selected.name, price: selected.price, date, time, ...form, status: "Confirmed" };
    setBookings(old => [...old, item]); setConfirmed(item); setSelected(null); setTime("");
    setForm({ name: "", phone: "", reg: "", make: "" });
  }
  function login() {
    if (password === "bywelladmin") { setAdmin(true); setLoginError(""); setPassword(""); }
    else setLoginError("That password isn’t correct.");
  }
  function updateService(id: string, patch: Partial<Service>) { setServices(old => old.map(s => s.id === id ? { ...s, ...patch } : s)); }
  function cancelBooking(id: string) { setBookings(old => old.map(b => b.id === id ? { ...b, status: "Cancelled" } : b)); }

  return (
    <main>
      <header className="topbar">
        <a className="brand" href="#" aria-label="Bywell Detailing home"><span className="brand-mark">B</span><span><b>BYWELL</b><small>DETAILING</small></span></a>
        <button className="menu-toggle" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Toggle menu">{mobileMenu ? <X/> : <Menu/>}</button>
        <nav className={mobileMenu ? "nav nav-open" : "nav"}><a href="#services" onClick={() => setMobileMenu(false)}>Services</a><a href="#about" onClick={() => setMobileMenu(false)}>About</a><a href="#booking" className="nav-cta" onClick={() => setMobileMenu(false)}>Book an appointment <ArrowRight size={16}/></a></nav>
      </header>

      <section className="hero">
        <div className="hero-glow"/>
        <div className="hero-copy">
          <div className="eyebrow"><span/> PROFESSIONAL VALETING & DETAILING</div>
          <h1>Make every<br/>journey <em>shine.</em></h1>
          <p>Careful hands. Beautiful finishes. Professional car care that makes you fall in love with your car all over again.</p>
          <div className="hero-actions"><a className="primary-btn" href="#booking">Book your valet <ArrowRight size={18}/></a><a className="text-link" href="#services">Explore services</a></div>
          <div className="trust-row"><span><ShieldCheck size={17}/> Professional care</span><span><Sparkles size={17}/> Attention to detail</span></div>
        </div>
        <div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="hero-emblem"><span className="emblem-car">✧</span><b>BYWELL</b><strong>DETAILING</strong><small>PROFESSIONAL VALETING</small></div><div className="blue-line"/></div>
        <div className="hero-bottom">BYWELL DETAILING <span>—</span> THE FINISH YOU DESERVE</div>
      </section>

      <section className="services section" id="services">
        <div className="section-head"><div><div className="eyebrow dark"><span/> OUR SERVICES</div><h2>Choose your <em>finish.</em></h2></div><p>From a quick refresh to a complete transformation, we’ll get your car looking its best.</p></div>
        <div className="service-grid">{available.map((s, i) => <article className="service-card" key={s.id}><div className="service-number">0{i + 1}</div><div className="service-icon"><Sparkles size={23}/></div><h3>{s.name}</h3><p>{s.description}</p><div className="service-meta"><span><Clock3 size={15}/> {s.duration}</span><strong>{money(s.price)}</strong></div><button className="card-link" onClick={() => { setSelected(s); setConfirmed(null); document.getElementById("booking")?.scrollIntoView({ behavior: "smooth" }); }}>Book this service <ArrowRight size={17}/></button></article>)}</div>
      </section>

      <section className="about section" id="about"><div className="about-stamp"><span>BYWELL</span><b>DETAILING</b><small>PROFESSIONAL CAR CARE</small></div><div className="about-copy"><div className="eyebrow"><span/> THE BYWELL STANDARD</div><h2>It’s more than<br/>just a <em>clean.</em></h2><p>We believe every car deserves care and attention. Bywell Detailing is focused on delivering a quality finish, treating every vehicle with pride and giving you a reason to love that first look back.</p><div className="about-points"><span><Check size={17}/> Careful attention to detail</span><span><Check size={17}/> Straightforward online booking</span><span><Check size={17}/> Cash payment on the day</span></div></div></section>

      <section className="booking-section section" id="booking"><div className="booking-intro"><div className="eyebrow"><span/> BOOK ONLINE</div><h2>Your next clean<br/>is just a <em>click away.</em></h2><p>Choose your service, pick a time that suits you and leave the rest to us.</p><div className="cash-note"><span>£</span><div><b>Pay on the day</b><small>Cash payments only. No online payment needed.</small></div></div></div>
        <div className="booking-panel">
          {confirmed ? <div className="confirmation"><div className="success-icon"><Check size={28}/></div><div className="eyebrow dark"><span/> BOOKING REQUEST SAVED</div><h3>You’re on the list.</h3><p>Thanks, {confirmed.name}. Your appointment details are below.</p><div className="receipt"><div><span>Service</span><b>{confirmed.serviceName}</b></div><div><span>Date</span><b>{new Date(confirmed.date + "T12:00:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</b></div><div><span>Time</span><b>{confirmed.time}</b></div><div><span>Vehicle</span><b>{confirmed.make ? confirmed.make + " · " : ""}{confirmed.reg.toUpperCase()}</b></div><div className="receipt-total"><span>Pay in cash</span><b>{money(confirmed.price)}</b></div></div><button className="primary-btn full" onClick={() => { setConfirmed(null); setDate(""); }}>Make another booking</button></div> : <><div className="step-label">01 <span>SELECT A SERVICE</span></div><div className="service-select">{available.map(s => <button key={s.id} className={selected?.id === s.id ? "service-option chosen" : "service-option"} onClick={() => setSelected(s)}><span className="radio-dot"/><span className="option-name"><b>{s.name}</b><small>{s.duration}</small></span><strong>{money(s.price)}</strong></button>)}</div><div className="step-label">02 <span>CHOOSE DATE & TIME</span></div><label className="field-label">Appointment date<input type="date" min={minDate} value={date} onChange={e => { setDate(e.target.value); setTime(""); }}/></label><div className="time-grid">{times.map(t => <button key={t} disabled={!date || bookedTimes.includes(t)} className={time === t ? "time-slot chosen" : "time-slot"} onClick={() => setTime(t)}>{t}</button>)}</div><div className="step-label">03 <span>YOUR DETAILS</span></div><div className="form-grid"><label className="field-label">Full name *<input value={form.name} onChange={e => setForm({...form, name:e.target.value})} placeholder="Your name" required/></label><label className="field-label">Phone number *<input type="tel" value={form.phone} onChange={e => setForm({...form, phone:e.target.value})} placeholder="07..." required/></label><label className="field-label">Car registration *<input value={form.reg} onChange={e => setForm({...form, reg:e.target.value.toUpperCase()})} placeholder="AB12 CDE" required/></label><label className="field-label">Car make<input value={form.make} onChange={e => setForm({...form, make:e.target.value})} placeholder="e.g. Audi"/></label></div><div className="booking-summary"><span>{selected ? selected.name : "Select a service"}{date && time ? " · " + new Date(date + "T12:00:00").toLocaleDateString("en-GB") + " at " + time : ""}</span><b>{selected ? money(selected.price) : "—"}</b></div><button className="primary-btn full" disabled={!selected || !date || !time || !form.name.trim() || !form.phone.trim() || !form.reg.trim() || bookedTimes.includes(time)} onClick={book}>Confirm booking <ArrowRight size={18}/></button><p className="form-footnote">Payment is cash on the day. Your booking is saved on this device in this demo version.</p></>}
        </div>
      </section>

      <footer><a className="brand" href="#"><span className="brand-mark">B</span><span><b>BYWELL</b><small>DETAILING</small></span></a><span>PROFESSIONAL VALETING & DETAILING</span><button onClick={() => { setAdminOpen(true); setAdmin(false); }}>Admin</button><small>© {new Date().getFullYear()} Bywell Detailing</small></footer>

      {adminOpen && <div className="modal-backdrop" onClick={() => setAdminOpen(false)}><div className="admin-modal" onClick={e => e.stopPropagation()}><button className="modal-close" onClick={() => setAdminOpen(false)}><X/></button>{!admin ? <div className="login-box"><div className="eyebrow dark"><span/> ADMIN ACCESS</div><h3>Welcome back.</h3><p>Enter your admin password to manage the site.</p><input type="password" value={password} onChange={e => setPassword(e.target.value)} onKeyDown={e => e.key === "Enter" && login()} placeholder="Admin password"/>{loginError && <p className="error">{loginError}</p>}<button className="primary-btn full" onClick={login}>Sign in <ArrowRight size={17}/></button><small className="demo-warning">Demo password: bywelladmin. Change this before going live.</small></div> : <div className="admin-content"><div className="eyebrow dark"><span/> CONTROL PANEL</div><h3>Bookings & services</h3><div className="admin-tabs"><b>Bookings ({bookings.filter(b => b.status === "Confirmed").length})</b><span>Services ({services.length})</span></div><div className="admin-bookings">{bookings.length === 0 ? <p>No bookings yet.</p> : [...bookings].reverse().map(b => <div className="admin-booking" key={b.id}><div><b>{b.name}</b><small>{b.serviceName} · {b.date} · {b.time}</small><small>{b.phone} · {b.reg.toUpperCase()} {b.make}</small></div><div className="admin-booking-end"><b>{money(b.price)}</b><button disabled={b.status === "Cancelled"} onClick={() => cancelBooking(b.id)}>{b.status === "Cancelled" ? "Cancelled" : "Cancel"}</button></div></div>)}</div><h4>Manage services</h4>{services.map(s => <div className="admin-service" key={s.id}><input aria-label="Service name" value={s.name} onChange={e => updateService(s.id,{name:e.target.value})}/><input aria-label="Price" type="number" min="0" value={s.price} onChange={e => updateService(s.id,{price:Number(e.target.value)})}/><label><input type="checkbox" checked={s.active} onChange={e => updateService(s.id,{active:e.target.checked})}/> Live</label></div>)}<button className="add-service" onClick={() => setServices(old => [...old,{id:crypto.randomUUID(),name:"New service",description:"Add a service description.",price:0,duration:"1 hour",active:false}])}>+ Add service</button><button className="text-link logout" onClick={() => setAdmin(false)}>Sign out</button></div>}</div></div>}
    </main>
  );
}