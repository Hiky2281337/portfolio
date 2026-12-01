import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import MoneyFlow from './components/MoneyFlow.jsx';
import Calculator from './components/Calculator.jsx';
import People from './components/People.jsx';
import Pricing from './components/Pricing.jsx';
import Questions from './components/Questions.jsx';
import Signup from './components/Signup.jsx';
import Footer from './components/Footer.jsx';
import { useState } from 'react';

const focusEmail = () => setTimeout(() => document.getElementById('signup-email')?.focus({ preventScroll: true }), 450);

export default function App() {
  const [plan, setPlan] = useState('pro');
  const choose = id => { setPlan(id); focusEmail(); };
  return (
    <>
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
    </>
  );
}
