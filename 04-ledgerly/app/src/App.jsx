import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import MoneyFlow from './components/MoneyFlow.jsx';
import Calculator from './components/Calculator.jsx';
import People from './components/People.jsx';
import Pricing from './components/Pricing.jsx';
import Questions from './components/Questions.jsx';
import Signup from './components/Signup.jsx';
import Footer from './components/Footer.jsx';
import { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { pageMotion, reduced } from './lib/motion.js';

gsap.registerPlugin(useGSAP);

const focusEmail = () => setTimeout(() => document.getElementById('signup-email')?.focus({ preventScroll: true }), 450);

export default function App() {
  const [plan, setPlan] = useState('pro');
  const choose = id => { setPlan(id); focusEmail(); };
  const scope = useRef(null);
  useGSAP(() => (reduced() ? undefined : pageMotion()), { scope });
  return (
    <div ref={scope}>
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main">
        <Hero onFree={() => choose('free')} />
        <MoneyFlow />
        <Calculator />
        <People />
        <Pricing onChoose={setPlan} />
        <Questions />
        <Signup plan={plan} setPlan={setPlan} />
      </main>
      <Footer />
    </div>
  );
}
