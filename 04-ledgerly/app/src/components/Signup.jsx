import { useEffect, useRef, useState } from 'react';
import { PLANS } from '../lib/money.js';

export default function Signup({ plan, setPlan }) {
  const [email, setEmail] = useState('');
  const [err, setErr] = useState('');
  const [done, setDone] = useState('');
  const doneRef = useRef(null), inputRef = useRef(null), first = useRef(true);

  // After sending, focus the confirmation; after "use a different email", focus the field again.
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    (done ? doneRef : inputRef).current?.focus();
  }, [done]);

  const problem = v => {
    if (!v) return 'Enter your email so we can send the sign-in link.';
    if (!v.includes('@')) return 'An email needs an @, like olena@studio.com.';
    const [name, domain = ''] = v.split('@');
    if (!name) return 'Add the part before the @.';
    if (!/^[^\s@]+\.[^\s@]{2,}$/.test(domain)) return 'Check the part after @. It should look like studio.com.';
    if (/\s/.test(v)) return 'Remove the spaces from the email.';
    return '';
  };

  const submit = e => {
    e.preventDefault();
    const v = email.trim();
    const p = problem(v);
    if (p) { setErr(p); inputRef.current?.focus(); return; }
    setErr(''); setDone(v);
  };

  return (
    <section className="sec sec--dark signup" id="signup" aria-labelledby="signup-h">
      <div className="wrap signup__grid">
      <div className="signup__photo">
        <img src="media/balcony.webp" alt="A freelancer working on a laptop on a sunny balcony" width="1600" height="900" loading="lazy" />
      </div>
      <div className="signup__card">
        {done ? (
          <div className="signup__done" role="status">
            <h2 id="signup-h" tabIndex={-1} ref={doneRef}>Check your inbox</h2>
            <p>We sent a sign-in link to <b>{done}</b>. It opens your {PLANS.find(p => p.id === plan)?.name} account and works for 30 minutes.</p>
            <button type="button" className="linkbtn" onClick={() => { setDone(''); setEmail(''); }}>Use a different email</button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            <h2 id="signup-h">Open your euro account in about ten minutes</h2>
            <p>You need your FOP extract and a Diia sign‑in. There is no branch to visit and nothing to post.</p>
            <div className="signup__row">
              <label className="field">
                <span>Email</span>
                <input id="signup-email" ref={inputRef} type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} aria-invalid={!!err} aria-describedby="signup-err" placeholder="you@studio.com" />
                {err && <em className="field__err" id="signup-err">{err}</em>}
              </label>
              <label className="field field--plan">
                <span>Plan</span>
                <select value={plan} onChange={e => setPlan(e.target.value)}>
                  {PLANS.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </label>
              <button className="btn btn--primary" type="submit">Send me the link</button>
            </div>
          </form>
        )}
      </div>
      </div>
      <p className="closeword" aria-hidden="true">Ledgerly</p>
    </section>
  );
}
