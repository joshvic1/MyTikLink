import {useEffect, useRef, useState} from 'react';
import {Building2, Check, Copy, CreditCard, LockKeyhole, ShieldCheck, ArrowRight} from 'lucide-react';
import {Modal} from './UI';
import {apiRequest} from '../lib/api';
import css from './PublicPageRenewal.module.css';

const money = amount => `₦${Number(amount).toLocaleString()}`;
const keyFor = slug => `public-page-renewal:${slug}`;
function remembered(slug) {try {return JSON.parse(sessionStorage.getItem(keyFor(slug)) || 'null');} catch {return null;}}
function remember(slug, value) {try {if (value) sessionStorage.setItem(keyFor(slug), JSON.stringify(value)); else sessionStorage.removeItem(keyFor(slug));} catch { /* Checkout still works without storage. */ }}
function newToken() {return Array.from(crypto.getRandomValues(new Uint8Array(32)), b => b.toString(16).padStart(2, '0')).join('');}
let paystackScript;
function loadPaystack() {
  if (window.PaystackPop) return Promise.resolve();
  if (!paystackScript) paystackScript = new Promise((resolve, reject) => {
    const script = document.createElement('script'); script.src = 'https://js.paystack.co/v2/inline.js';
    script.onload = resolve; script.onerror = () => {paystackScript = null; script.remove(); reject(new Error('Could not load card checkout. Please try again.'));};
    document.body.appendChild(script);
  });
  return paystackScript;
}

export function PublicRenewalCheckout({slug, onClose}) {
  const [context, setContext] = useState(null), [plan, setPlan] = useState('pro_monthly'), [email, setEmail] = useState('');
  const [attempt, setAttempt] = useState(null), [payment, setPayment] = useState(null), [busy, setBusy] = useState(false);
  const [error, setError] = useState(''), [notice, setNotice] = useState(''), [copied, setCopied] = useState('');
  const working = useRef(false), mounted = useRef(true), attemptRef = useRef(null), popup = useRef(false);
  const request = (suffix = '', body) => apiRequest(`/payments/public-page/${encodeURIComponent(slug)}${suffix}`, {token: null, ...(body && {method: 'POST', body: JSON.stringify(body)})});
  function accept(result) {
    if (!mounted.current) return;
    setPayment(result);
    if (result.success) {remember(slug, null); setNotice('Payment confirmed. The page owner’s subscription has been renewed.'); setError('');}
    else if (result.message) setNotice(result.message);
  }
  async function check(manual = false) {
    if (working.current || !attemptRef.current) return;
    working.current = true; if (manual) {setBusy(true); setError('');}
    try {accept(await request('/status', {token: attemptRef.current.token}));}
    catch (e) {if (mounted.current) {if (manual || e.status === 404) setError(e.message); if (e.status === 404) {remember(slug, null); attemptRef.current = null; setAttempt(null); setPayment(null);}}}
    finally {working.current = false; if (mounted.current) setBusy(false);}
  }
  useEffect(() => {
    mounted.current = true;
    const saved = remembered(slug);
    if (saved?.token) {attemptRef.current = saved; setAttempt(saved); setPlan(saved.plan); setEmail(saved.email || ''); void check();}
    request().then(data => {if (mounted.current) setContext(data);}).catch(e => {if (mounted.current) setError(e.message);});
    return () => {mounted.current = false;};
  }, [slug]);
  useEffect(() => {
    if (!attempt || payment?.success) return;
    const end = Date.now() + 45 * 60000;
    const timer = setInterval(() => {if (document.visibilityState === 'visible' && Date.now() < end) void check();}, 10000);
    return () => clearInterval(timer);
  }, [attempt, payment?.success]);
  async function openCard(data) {
    if (popup.current || !data.accessCode) return;
    await loadPaystack(); if (!mounted.current) return;
    popup.current = true;
    const finish = () => {popup.current = false; void check(true);};
    // A callback is only a prompt to verify; it never grants subscription access.
    new window.PaystackPop().resumeTransaction(data.accessCode, {onSuccess: finish, onCancel: finish, onError: finish});
  }
  async function start(channel) {
    if (working.current) return;
    if (!attempt && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {setError('Enter your email for the payment receipt.'); return;}
    working.current = true; setBusy(true); setError(''); setNotice('');
    try {
      const next = attemptRef.current || {token: newToken(), plan, channel, email: email.trim()};
      // Persist BEFORE initialization so a lost network response is safely resumable.
      attemptRef.current = next; setAttempt(next); remember(slug, next);
      const data = await request('/start', next); accept(data);
      if (next.channel === 'card' && !data.success && data.accessCode) await openCard(data);
    } catch (e) {if (mounted.current) {setError(e.message); if ([400, 404].includes(e.status)) {remember(slug, null); attemptRef.current = null; setAttempt(null); setPayment(null);} if (e.status === 409) {const latest = await request().catch(() => null); if (latest?.active) {remember(slug, null); attemptRef.current = null; setAttempt(null); setPayment(null); setContext(latest);}}}}
    finally {working.current = false; if (mounted.current) setBusy(false);}
  }
  async function copy(value, label) {
    try {await navigator.clipboard.writeText(String(value)); setCopied(label);}
    catch {setError('Select and copy the account details below.');}
  }
  const active = context?.active && !attempt;
  const expired = payment?.expiresAt && new Date(payment.expiresAt) <= new Date();
  return <Modal title="Renew this page" onClose={onClose} className={css.modal}>
    <div className={css.checkout}>
      <div className={css.recipient}><span><ShieldCheck size={21}/></span><div><small>You’re renewing the owner’s subscription for</small><strong>{context?.title || 'This landing page'}</strong></div></div>
      {payment?.success || active ? <section className={css.success}><span><Check size={27}/></span><h3>{payment?.success ? 'Subscription renewed' : 'This page is active'}</h3><p>{payment?.success ? 'The payment has been applied to the owner of this page.' : 'An active subscription is already available. You don’t need to pay again.'}</p><button className={css.primary} onClick={() => window.location.reload()}>Open page <ArrowRight size={17}/></button></section>
      : !attempt ? <>
        {!context && !error && <div className={css.skeleton} aria-label="Loading renewal options" role="status"/>}
        {context && <><h3>Choose your plan</h3><div className={css.plans}>{context.plans.map(p => <button key={p.key} className={plan === p.key ? css.selected : ''} aria-pressed={plan === p.key} onClick={() => setPlan(p.key)}><span>{p.label}</span><strong>{money(p.amount)}</strong><small>{p.days} days of access</small></button>)}</div>
        <label className={css.email}>Your email for the receipt<input type="email" autoComplete="email" maxLength={254} value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com"/></label>
        <p className={css.note}>No login needed. This payment renews the page owner’s plan, even if you’re paying for someone else.</p>
        <div className={css.methods}><button disabled={busy} onClick={() => start('transfer')}><Building2 size={21}/><span><b>Pay with transfer</b><small>Get a temporary account number</small></span><ArrowRight size={17}/></button><button disabled={busy} onClick={() => start('card')}><CreditCard size={21}/><span><b>Pay with card</b><small>Secure Paystack checkout</small></span><ArrowRight size={17}/></button></div></>}
      </> : <section className={css.instructions}>
        <h3>{payment?.accountNumber ? 'Make your bank transfer' : attempt.channel === 'card' ? 'Your card payment' : 'Preparing your transfer account'}</h3>
        {payment?.accountNumber && <><p className={expired ? css.error : css.note}>{expired ? 'This account has expired. Do not transfer to it. If you already paid, check payment status below.' : 'Send the exact amount to this temporary account.'}</p><div className={css.bank}>{[['Amount', money(payment.amount)], ['Account number', payment.accountNumber], ['Bank', payment.bankName], ['Account name', payment.accountName]].filter(([, value]) => value).map(([label, value]) => <div key={label}><span><small>{label}</small><b>{value}</b></span><button aria-label={`Copy ${label.toLowerCase()}`} onClick={() => copy(value, label)}>{copied === label ? <Check size={17}/> : <Copy size={17}/>}</button></div>)}</div><small>Expires at {new Date(payment.expiresAt).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})}</small></>}
        {payment?.accessCode && <button className={css.primary} disabled={busy} onClick={() => openCard(payment).catch(e => setError(e.message))}>Open secure card checkout <ArrowRight size={17}/></button>}
        <button className={css.primary} disabled={busy} onClick={() => check(true)}>{busy ? 'Checking…' : 'Check payment status'}</button>
        {!payment?.accountNumber && !payment?.accessCode && <button className={css.secondary} disabled={busy} onClick={() => start(attempt.channel)}>Resume checkout</button>}
        {payment?.reference && <small className={css.reference}>Reference: {payment.reference}</small>}
        <p className={css.note}>Already paid? Keep this window open or return here to check. We’ll confirm automatically. Don’t pay twice.</p>
        {(expired || ['failed', 'abandoned', 'reversed'].includes(payment?.status)) && <button className={css.secondary} onClick={() => {if (!window.confirm('Only start again if no money was debited. If you paid, keep checking this payment instead.')) return; remember(slug, null); attemptRef.current = null; setAttempt(null); setPayment(null); setNotice(''); setError('');}}>I wasn’t charged — start again</button>}
        <p className={css.note}>Need help with a pending payment? <a href={`https://wa.me/2347062859465?text=${encodeURIComponent(`Please help me check my page renewal payment. Reference: ${payment?.reference || 'not yet available'}`)}`} target="_blank" rel="noopener noreferrer">Contact support</a>.</p>
      </section>}
      {notice && !payment?.success && <p className={css.note} role="status">{notice}</p>}
      {error && <p className={css.error} role="alert">{error}</p>}
      <p className={css.secure}><LockKeyhole size={14}/>One-time payment · No auto-renewal · Secured by Paystack</p>
    </div>
  </Modal>;
}
export default function PublicPageRenewal({slug}) {
  const [open, setOpen] = useState(false);
  return <main className={css.page}><div className={css.message}><span className={css.symbol}><LockKeyhole size={30}/></span><p className={css.eyebrow}>MYTIKLINK</p><h1>This page is no longer active</h1><p>The owner’s subscription needs to be renewed before this page can open again.</p><button className={css.primary} onClick={() => setOpen(true)}>Renew this page <ArrowRight size={18}/></button><small>Own this page? Renew here without signing in.</small></div>{open && <PublicRenewalCheckout slug={slug} onClose={() => setOpen(false)}/>}</main>;
}
