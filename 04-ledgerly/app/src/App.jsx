import { useEffect, useState } from 'react';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import DemoSection from './components/DemoSection.jsx';
import Statement from './components/Statement.jsx';
import MoneyFlow from './components/MoneyFlow.jsx';
import Calculator from './components/Calculator.jsx';
import People from './components/People.jsx';
import Pricing from './components/Pricing.jsx';
import Questions from './components/Questions.jsx';
import Signup from './components/Signup.jsx';
import Footer from './components/Footer.jsx';
import { startScroll } from './lib/scroll.js';

const focusEmail = () => setTimeout(() => document.getElementById('signup-email')?.focus({ preventScroll: true }), 900);

export default function App() {
  const [plan, setPlan] = useState('pro');
  useEffect(() => startScroll(), []);
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main">
        <Hero onFree={() => { setPlan('free'); focusEmail(); }} />
        <DemoSection />
        <Statement />
        <MoneyFlow />
        <Calculator onChoose={setPlan} />
        <People />
        <Pricing onChoose={setPlan} />
        <Questions />
        <Signup plan={plan} setPlan={setPlan} />
      </main>
      <Footer />
    </>
  );
}
