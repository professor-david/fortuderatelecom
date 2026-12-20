import { useState, useEffect, useCallback } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import homepageApi, { GeneralSettings } from '../services/user/homepage';
import { useSettings } from '../hooks/useSettings';

// Fortuderatelecom brand: Lime #CDDC39, Navy #2C456D
const C = {
  navy: '#2C456D',
  blue: '#2C456D',
  light: '#F3F7D0',
  gold: '#CDDC39',
  soft: '#FFFFFF',
  white: '#FFFFFF',
  text: '#1A1A1A',
  muted: '#5A5A5A',
};

const NETWORK_META: Record<string, { label: string; logo: string; gradient: string }> = {
  MTN: { label: 'MTN', logo: '/img/mtn.png', gradient: 'linear-gradient(135deg,#FFCC02,#FFB200)' },
  AIRTEL: { label: 'AIRTEL', logo: '/img/airtel.png', gradient: 'linear-gradient(135deg,#E60012,#ff4747)' },
  GLO: { label: 'GLO', logo: '/img/glo.png', gradient: 'linear-gradient(135deg,#00A651,#0fe633)' },
  '9MOBILE': { label: '9MOBILE', logo: '/img/9mobile.png', gradient: 'linear-gradient(135deg,#006848,#b4c404)' },
};

type MarqueeBrand =
  | { name: string; kind: 'logo'; logo: string }
  | { name: string; kind: 'icon'; logo: string }
  | { name: string; kind: 'text'; text: string; bg: string; color?: string; small?: boolean };

const SUPPORTED_BRANDS: MarqueeBrand[] = [
  { name: 'MTN', kind: 'logo', logo: '/img/mtn.png' },
  { name: 'Airtel', kind: 'logo', logo: '/img/airtel.png' },
  { name: 'Glo', kind: 'logo', logo: '/img/glo.png' },
  { name: '9mobile', kind: 'logo', logo: '/img/9mobile.png' },
  { name: 'USSD', kind: 'logo', logo: '/img/brands/ussd.png' },
  { name: 'WAEC', kind: 'logo', logo: '/img/brands/waec.png' },
  { name: 'NECO', kind: 'logo', logo: '/img/brands/neco.png' },
  { name: 'JAMB', kind: 'logo', logo: '/img/brands/jamb.png' },
  { name: 'NABTEB', kind: 'logo', logo: '/img/brands/nabteb.png' },
  { name: 'DStv', kind: 'logo', logo: '/img/brands/dstv.png' },
  { name: 'GOtv', kind: 'logo', logo: '/img/brands/gotv.png' },
  { name: 'StarTimes', kind: 'logo', logo: '/img/brands/startimes.png' },
  { name: 'AEDC', kind: 'logo', logo: '/img/brands/aedc.svg' },
  { name: 'IKEDC', kind: 'logo', logo: '/img/brands/ikedc.png' },
  { name: 'EKEDC', kind: 'logo', logo: '/img/brands/ekedc.png' },
  { name: 'IBEDC', kind: 'logo', logo: '/img/brands/ibedc.png' },
  { name: 'JED', kind: 'logo', logo: '/img/brands/jed.png' },
  { name: 'KAEDCO', kind: 'logo', logo: '/img/brands/kaedco.png' },
  { name: 'PHED', kind: 'logo', logo: '/img/brands/phed.png' },
];

const HERO_BUBBLES = [
  { logo: '/img/mtn.png', alt: 'MTN', className: 'bubble-a' },
  { logo: '/img/airtel.png', alt: 'Airtel', className: 'bubble-b' },
  { logo: '/img/glo.png', alt: 'Glo', className: 'bubble-c' },
  { logo: '/img/9mobile.png', alt: '9mobile', className: 'bubble-d' },
  { logo: '/img/mtn.png', alt: 'MTN', className: 'bubble-e' },
];

const API_SNIPPET = `# Buy data via the API
POST /api/data
Authorization: Token  <your-token>

{
  "network": "MTN",
  "data_plan": "1000",
  "phone": "08012345678",
  "request-id": "unique-ref-001"
}`;

const SERVICES = [
  {
    title: 'Data Subscription',
    desc: 'Affordable MTN, Airtel, Glo and 9mobile bundles — delivered instantly to any number.',
    img: '/img/TRANSACTION.png',
  },
  {
    title: 'Airtime Top-Up',
    desc: 'Recharge any Nigerian network in seconds for yourself or someone else, 24/7.',
    img: '/img/PHONE_INTERFACE.png',
  },
  {
    title: 'Cable TV',
    desc: 'Renew DStv, GOtv and StarTimes without queues — all bouquets available.',
    img: '/img/CABLE%20NEW.png',
  },
  {
    title: 'Electricity Bills',
    desc: 'Pay prepaid or postpaid bills across major DISCOs and get your token instantly.',
    img: '/img/UTILITY%20BILL.png',
  },
  {
    title: 'Exam Pins',
    desc: 'WAEC, NECO and JAMB result checkers delivered to your screen and email.',
    img: '/img/secure_data.png',
  },
  {
    title: 'Airtime to Cash',
    desc: 'Convert excess airtime to wallet or bank value quickly and securely.',
    img: '/img/top_wallet.png',
  },
];

const STEPS = [
  { num: '01', img: '/img/download_app.png', title: 'Create an Account', desc: 'Sign up free with your name, email and phone — ready in under two minutes.' },
  { num: '02', img: '/img/secure_data.png', title: 'Secure Your Profile', desc: 'Add a transaction PIN and keep your wallet protected while you vend.' },
  { num: '03', img: '/img/top_wallet.png', title: 'Fund Your Wallet', desc: 'Top up via bank transfer, card or USSD — balance reflects immediately.' },
  { num: '04', img: '/img/enjoy_app.png', title: 'Buy Any Service', desc: 'Data, airtime, cable, electricity and exam pins — all from one dashboard.' },
];

const REASONS = [
  { title: 'Instant Delivery', desc: 'Most purchases settle in seconds with real-time status on every order.' },
  { title: 'Bank-Grade Security', desc: 'Encrypted sessions, transaction PIN and monitored wallet activity.' },
  { title: 'Best Market Rates', desc: 'Competitive pricing for users, agents and API partners — no hidden fees.' },
  { title: '24/7 Support', desc: 'Reach us anytime by WhatsApp, email or phone when you need help.' },
  { title: 'Reseller Ready', desc: 'Upgrade for discounted rates and serve your own customers at scale.' },
  { title: 'Developer API', desc: 'Automate vending with REST endpoints and webhook notifications.' },
];

const TESTIMONIALS = [
  {
    name: 'Chukwuemeka Obi',
    role: 'Data Reseller, Onitsha',
    quote: 'I buy data in bulk every week. Delivery is instant and the rates beat every other platform I have tried.',
  },
  {
    name: 'Fatimah Abdullahi',
    role: 'Student, Abuja',
    quote: 'Got my exam pin late at night and it landed in my email within seconds. Absolute lifesaver.',
  },
  {
    name: 'Adewale Fashola',
    role: 'Entrepreneur, Lagos',
    quote: 'Airtime to cash and bill payments in one place. Support responds fast whenever I need them.',
  },
];

const FAQS = [
  {
    q: 'What services can I buy on Fortuderatelecom?',
    a: 'You can buy data and airtime for all major networks, pay electricity bills, renew DStv/GOtv/StarTimes, purchase exam pins, and convert airtime to cash — all from one wallet.',
  },
  {
    q: 'How long do transactions take?',
    a: 'Most airtime and data purchases complete within seconds. Electricity tokens and cable renewals usually reflect within a few minutes. If anything delays, contact support with your transaction ID.',
  },
  {
    q: 'How do I fund my wallet?',
    a: 'Fund via bank transfer to your reserved account, debit card, or USSD. Once credited, purchases process instantly without extra payment steps.',
  },
  {
    q: 'Is my money and data safe?',
    a: 'Yes. Sessions are encrypted, sensitive card data is handled by licensed gateways, and your account can be protected with a transaction PIN.',
  },
  {
    q: 'Do you offer an API for resellers?',
    a: 'Yes. Register, upgrade to a reseller/API plan, generate your key, and integrate our REST endpoints for automated airtime, data and bill payments.',
  },
];

export default function HomePage() {
  const { general: settingsGeneral } = useSettings();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [dataPlans, setDataPlans] = useState<any>({});
  const [general, setGeneral] = useState<GeneralSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [activeNav, setActiveNav] = useState('home');
  const [authMenuOpen, setAuthMenuOpen] = useState(false);

  const appName = general?.app_name || settingsGeneral?.app_name || 'Fortuderatelecom';
  const appEmail = general?.app_email || settingsGeneral?.app_email || '';
  const appPhone = general?.app_phone || settingsGeneral?.app_phone || '';
  const facebook = general?.facebook || settingsGeneral?.facebook || '';
  const instagram = general?.instagram || settingsGeneral?.instagram || '';
  const tiktok = general?.tiktok || settingsGeneral?.tiktok || '';
  const whatsapp = appPhone ? `https://wa.me/+234${appPhone.replace(/^0/, '')}` : '#';

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [plansRes, genRes] = await Promise.all([
        homepageApi.getDataPlans(),
        homepageApi.getGeneralSettings(),
      ]);
      if (plansRes.status === 'success') {
        const formatted = homepageApi.formatDataPlans(plansRes);
        const limited: any = {};
        Object.entries(formatted).forEach(([net, plans]: [string, any]) => {
          limited[net] = plans.slice(0, 5);
        });
        setDataPlans(limited);
      }
      if (genRes.general) setGeneral(genRes.general);
    } catch {
      /* silent */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const goNav = (id: string, key: string) => {
    setActiveNav(key);
    setMenuOpen(false);
    setAuthMenuOpen(false);
  };

  const marqueeBrands = [...SUPPORTED_BRANDS, ...SUPPORTED_BRANDS];

  return (
    <>
      <Helmet>
        <title>{appName} — Affordable Data, Airtime, Bills & More</title>
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Outfit:wght@600;700;800&display=swap"
          rel="stylesheet"
        />
      </Helmet>

      <style>{`
        .ap-page * { box-sizing: border-box; margin: 0; padding: 0; }
        .ap-page {
          font-family: 'DM Sans', 'Public Sans', sans-serif;
          color: ${C.text};
          overflow-x: hidden;
          background: ${C.white};
        }
        .ap-page img { max-width: 100%; height: auto; display: block; }
        .ap-page a { text-decoration: none; color: inherit; }
        .ap-page section { position: relative; }

        @keyframes ap-rise {
          from { opacity: 0; transform: translateY(22px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes ap-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        @keyframes ap-glow {
          0%, 100% { opacity: .45; }
          50% { opacity: .8; }
        }
        @keyframes ap-marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        @keyframes ap-bubble-drift-a {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          50% { transform: translate(-12px, -18px) rotate(-4deg); }
        }
        @keyframes ap-bubble-drift-b {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          50% { transform: translate(14px, -22px) rotate(5deg); }
        }
        @keyframes ap-bubble-drift-c {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          50% { transform: translate(-8px, 16px) rotate(3deg); }
        }
        @keyframes ap-bubble-drift-d {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          50% { transform: translate(10px, 14px) rotate(-3deg); }
        }
        @keyframes ap-bubble-drift-e {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          50% { transform: translate(-16px, 8px) rotate(4deg); }
        }

        .ap-wrap { max-width: 1180px; margin: 0 auto; padding: 0 24px; width: 100%; }
        .ap-btn {
          display: inline-flex; align-items: center; justify-content: center; gap: 10px;
          padding: 13px 28px; border-radius: 12px; font-weight: 700; font-size: 15px;
          border: none; cursor: pointer; transition: transform .25s ease, background .25s ease, box-shadow .25s ease;
        }
        .ap-btn-primary { background: ${C.blue}; color: ${C.text} !important; }
        .ap-btn-primary:hover { background: ${C.navy}; color: #fff !important; transform: translateY(-2px); box-shadow: 0 10px 28px rgba(44,69,109,.28); }
        .ap-btn-navy { background: ${C.navy}; color: #fff !important; }
        .ap-btn-navy:hover { background: ${C.blue}; color: ${C.text} !important; transform: translateY(-2px); }
        .ap-btn-outline { border: 1.5px solid rgba(44,69,109,.2); color: ${C.navy} !important; background: transparent; }
        .ap-btn-outline:hover { border-color: ${C.blue}; color: ${C.navy} !important; }
        .ap-btn-ghost { border: 1.5px solid rgba(255,255,255,.35); color: #fff !important; background: transparent; }
        .ap-btn-ghost:hover { background: rgba(255,255,255,.1); }

        /* Header — pill card (desktop) */
        .ap-header {
          position: fixed; top: 0; left: 0; right: 0; z-index: 100;
          padding: 22px 16px 0; pointer-events: none;
        }
        .ap-header .ap-wrap { pointer-events: auto; }
        .ap-nav-pill {
          display: flex; align-items: center; justify-content: space-between; gap: 16px;
          max-width: 1120px; margin: 0 auto;
          padding: 10px 12px 10px 14px;
          background: rgba(255,255,255,.94);
          backdrop-filter: blur(16px);
          border-radius: 999px;
          border: 1px solid rgba(32,56,226,.08);
          box-shadow: 0 12px 48px rgba(32,56,226,.1);
          transition: box-shadow .3s ease, transform .3s ease;
        }
        .ap-header.scrolled .ap-nav-pill {
          box-shadow: 0 8px 32px rgba(32,56,226,.14);
        }
        .ap-logo { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
        .ap-logo img {
          width: 40px; height: 40px; border-radius: 10px; object-fit: contain; background: #fff;
          box-shadow: 0 4px 12px rgba(32,56,226,.12);
        }
        .ap-logo span {
          font-family: 'Outfit', sans-serif; font-weight: 800; font-size: 18px;
          color: ${C.navy}; letter-spacing: -.03em;
        }
        .ap-nav-links {
          display: flex; align-items: center; gap: 26px; flex: 1; justify-content: center;
        }
        .ap-nav-links > a, .ap-nav-dropdown > button {
          font-weight: 600; font-size: 14px; color: ${C.text};
          transition: color .2s; position: relative; padding: 6px 0;
          background: none; border: none; cursor: pointer; font-family: inherit;
        }
        .ap-nav-links > a:hover, .ap-nav-dropdown > button:hover { color: ${C.blue}; }
        .ap-nav-links > a.active {
          color: ${C.blue};
        }
        .ap-nav-links > a.active::after {
          content: '';
          position: absolute; left: 0; right: 0; bottom: 0;
          height: 2px; background: ${C.blue}; border-radius: 2px;
        }
        .ap-nav-dropdown { position: relative; }
        .ap-nav-dropdown .menu {
          display: none; position: absolute; top: calc(100% + 12px); left: 50%;
          transform: translateX(-50%);
          min-width: 200px; padding: 10px;
          background: #fff; border-radius: 14px;
          box-shadow: 0 16px 40px rgba(32,56,226,.14);
          border: 1px solid rgba(32,56,226,.08);
          z-index: 20;
        }
        .ap-nav-dropdown.open .menu, .ap-nav-dropdown:hover .menu { display: flex; flex-direction: column; gap: 4px; }
        .ap-nav-dropdown .menu a {
          padding: 10px 14px; border-radius: 10px; font-size: 14px; font-weight: 600; color: ${C.text};
        }
        .ap-nav-dropdown .menu a:hover { background: ${C.soft}; color: ${C.blue}; }
        .ap-nav-actions { display: flex; gap: 8px; align-items: center; flex-shrink: 0; }
        .ap-nav-actions .ap-btn { padding: 10px 20px; font-size: 14px; border-radius: 999px; }
        .ap-burger { display: none; background: none; border: none; cursor: pointer; padding: 8px; }
        .ap-burger span { display: block; width: 22px; height: 2px; background: ${C.navy}; margin: 5px 0; }

        @media (max-width: 1024px) {
          .ap-nav-links { display: none; }
          .ap-nav-actions { display: none; }
          .ap-burger { display: block; }
          .ap-nav-pill { padding: 10px 16px; }
          .ap-nav-pill.mobile-open { flex-wrap: wrap; border-radius: 24px; }
          .ap-nav-pill.mobile-open .ap-nav-links {
            display: flex; flex-direction: column; width: 100%; order: 3;
            padding: 12px 4px 4px; gap: 8px; align-items: stretch;
          }
          .ap-nav-pill.mobile-open .ap-nav-links > a { padding: 12px 8px; }
          .ap-nav-pill.mobile-open .ap-nav-actions {
            display: flex; flex-direction: column; width: 100%; order: 4; padding-bottom: 8px;
          }
          .ap-nav-pill.mobile-open .ap-nav-actions .ap-btn { width: 100%; }
          .ap-nav-dropdown .menu {
            position: static; transform: none; box-shadow: none; border: none; padding: 0 0 0 12px;
            display: none;
          }
          .ap-nav-dropdown.open .menu { display: flex; }
        }

        /* Hero */
        .ap-hero {
          min-height: 100vh; display: flex; align-items: center;
          padding: 140px 0 72px;
          background: #FFFFFF;
          overflow: hidden;
        }
        .ap-hero::before {
          content: '';
          position: absolute; inset: 0;
          background-image: radial-gradient(rgba(32,56,226,.06) 1px, transparent 1px);
          background-size: 28px 28px;
          pointer-events: none;
          animation: ap-glow 8s ease-in-out infinite;
        }
        .ap-hero .grid {
          display: grid; grid-template-columns: 1.05fr .95fr; gap: 48px; align-items: center;
          position: relative; z-index: 1;
        }
        .ap-hero .brand {
          font-family: 'Outfit', sans-serif;
          font-size: clamp(42px, 7vw, 72px);
          font-weight: 800; line-height: .95; letter-spacing: -.04em;
          color: ${C.navy}; margin-bottom: 18px;
          animation: ap-rise .7s ease both;
        }
        .ap-hero .brand em { font-style: normal; color: ${C.gold}; }
        .ap-hero h1 {
          font-family: 'Outfit', sans-serif;
          font-size: clamp(26px, 3.6vw, 40px);
          font-weight: 700; line-height: 1.15; color: ${C.text};
          margin-bottom: 16px; max-width: 16ch;
          animation: ap-rise .75s ease .08s both;
        }
        .ap-hero p {
          font-size: 17px; line-height: 1.7; color: ${C.muted};
          max-width: 42ch; margin-bottom: 28px;
          animation: ap-rise .75s ease .14s both;
        }
        .ap-hero .btns {
          display: flex; flex-wrap: wrap; gap: 12px;
          animation: ap-rise .75s ease .2s both;
        }
        .ap-hero .visual {
          position: relative; display: flex; justify-content: center; align-items: center;
          animation: ap-rise .9s ease .16s both;
        }
        .ap-hero .visual::after {
          content: '';
          position: absolute; width: 78%; height: 78%;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(0,88,168,.16), transparent 70%);
          z-index: 0;
        }
        .ap-hero .visual img {
          position: relative; z-index: 1; max-width: 460px; width: 100%;
          animation: ap-float 5.5s ease-in-out infinite;
          filter: drop-shadow(0 28px 50px rgba(32,56,226,.18));
        }
        .ap-hero-bubble {
          position: absolute; z-index: 2;
          width: 56px; height: 56px; border-radius: 50%;
          background: #fff; padding: 8px;
          box-shadow: 0 12px 28px rgba(32,56,226,.15);
          border: 1px solid rgba(32,56,226,.06);
          display: flex; align-items: center; justify-content: center;
        }
        .ap-hero-bubble img { width: 100%; height: 100%; object-fit: contain; border-radius: 50%; }
        .ap-hero-bubble.bubble-a { top: 8%; left: 6%; animation: ap-bubble-drift-a 6s ease-in-out infinite; }
        .ap-hero-bubble.bubble-b { top: 18%; right: 4%; animation: ap-bubble-drift-b 7s ease-in-out infinite; }
        .ap-hero-bubble.bubble-c { bottom: 28%; left: 0; animation: ap-bubble-drift-c 5.5s ease-in-out infinite; }
        .ap-hero-bubble.bubble-d { bottom: 12%; right: 8%; animation: ap-bubble-drift-d 6.5s ease-in-out infinite; }
        .ap-hero-bubble.bubble-e { top: 42%; right: -2%; width: 48px; height: 48px; animation: ap-bubble-drift-e 8s ease-in-out infinite; }

        .ap-brands {
          padding: 28px 0 36px;
          background: #FFFFFF;
        }
        .ap-brands .label {
          text-align: center; font-size: 13px; font-weight: 700; letter-spacing: .12em;
          text-transform: uppercase; color: ${C.muted}; margin-bottom: 20px;
        }
        .ap-marquee-wrap {
          overflow: hidden;
          mask-image: linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent);
        }
        .ap-marquee {
          display: flex; width: max-content; gap: 28px;
          animation: ap-marquee 55s linear infinite;
        }
        .ap-marquee:hover { animation-play-state: paused; }
        .ap-brand-bubble {
          flex-shrink: 0;
          width: 72px; height: 72px; border-radius: 50%;
          background: #fff; padding: 10px;
          box-shadow: 0 8px 24px rgba(32,56,226,.1);
          border: 1px solid rgba(32,56,226,.06);
          display: flex; align-items: center; justify-content: center;
        }
        .ap-brand-bubble img { width: 100%; height: 100%; object-fit: contain; border-radius: 50%; }
        .ap-brand-bubble.text-bubble {
          padding: 10px 8px;
          font-family: 'Outfit', sans-serif;
          font-weight: 800;
          font-size: 12px;
          letter-spacing: -.02em;
          text-align: center;
          line-height: 1.15;
        }
        .ap-brand-bubble.text-bubble.small { font-size: 9px; letter-spacing: 0; }

        /* Developers / API */
        .ap-api { background: #fff; }
        .ap-api-grid {
          display: grid; grid-template-columns: 1fr 1.05fr; gap: 40px; align-items: center;
        }
        .ap-api-copy h2 {
          font-family: 'Outfit', sans-serif;
          font-size: clamp(26px, 3.2vw, 36px);
          font-weight: 800; color: ${C.navy}; margin-bottom: 14px; letter-spacing: -.02em;
        }
        .ap-api-copy p { color: ${C.muted}; line-height: 1.7; margin-bottom: 20px; font-size: 15px; }
        .ap-api-copy ul { list-style: none; margin-bottom: 24px; }
        .ap-api-copy li {
          position: relative; padding-left: 22px; margin-bottom: 10px;
          font-size: 14px; color: ${C.text}; font-weight: 500;
        }
        .ap-api-copy li::before {
          content: ''; position: absolute; left: 0; top: 8px;
          width: 8px; height: 8px; border-radius: 50%; background: ${C.gold};
        }
        .ap-code {
          border-radius: 18px; overflow: hidden;
          background: #0d1117;
          border: 1px solid rgba(32,56,226,.2);
          box-shadow: 0 24px 48px rgba(32,56,226,.12);
        }
        .ap-code-head {
          display: flex; align-items: center; justify-content: space-between;
          padding: 12px 16px; background: #161b22;
          border-bottom: 1px solid rgba(255,255,255,.06);
        }
        .ap-code-head span { font-size: 12px; font-weight: 600; color: rgba(255,255,255,.55); letter-spacing: .04em; }
        .ap-code-head .dots { display: flex; gap: 6px; }
        .ap-code-head .dots i {
          width: 10px; height: 10px; border-radius: 50%; display: block;
        }
        .ap-code pre {
          margin: 0; padding: 22px 20px;
          font-family: 'SF Mono', 'Fira Code', ui-monospace, monospace;
          font-size: 13px; line-height: 1.65; color: #e6edf3;
          overflow-x: auto; white-space: pre;
        }
        @media (max-width: 900px) {
          .ap-api-grid { grid-template-columns: 1fr; }
          .ap-hero-bubble { width: 44px; height: 44px; padding: 6px; }
        }

        @media (max-width: 900px) {
          .ap-hero { padding: 110px 0 56px; min-height: auto; }
          .ap-hero .grid { grid-template-columns: 1fr; text-align: center; gap: 32px; }
          .ap-hero h1, .ap-hero p { margin-left: auto; margin-right: auto; max-width: none; }
          .ap-hero .btns { justify-content: center; }
          .ap-hero .visual { min-height: 280px; margin-top: 8px; }
          .ap-hero .visual img { max-width: 280px; }
        }

        /* Shared section bits */
        .ap-section { padding: 88px 0; }
        .ap-section-head { max-width: 640px; margin: 0 auto 48px; text-align: center; }
        .ap-section-head h2 {
          font-family: 'Outfit', sans-serif;
          font-size: clamp(28px, 3.8vw, 40px);
          font-weight: 800; color: ${C.navy}; letter-spacing: -.02em; margin-bottom: 12px;
        }
        .ap-section-head p { font-size: 16px; color: ${C.muted}; line-height: 1.7; }

        /* Services */
        .ap-services { background: ${C.white}; }
        .ap-service-grid {
          display: grid; grid-template-columns: repeat(3, 1fr); gap: 22px;
        }
        .ap-service {
          padding: 28px 24px 26px;
          border: 1px solid rgba(32,56,226,.08);
          background: #FFFFFF; border-radius: 18px;
          transition: transform .25s ease, border-color .25s ease, box-shadow .25s ease;
        }
        .ap-service:hover {
          transform: translateY(-4px);
          border-color: rgba(0,88,168,.22);
          box-shadow: 0 16px 36px rgba(32,56,226,.08);
        }
        .ap-service img { width: 56px; height: 56px; object-fit: contain; margin-bottom: 18px; }
        .ap-service h3 {
          font-family: 'Outfit', sans-serif;
          font-size: 20px; font-weight: 700; color: ${C.navy}; margin-bottom: 8px;
        }
        .ap-service p { font-size: 14px; line-height: 1.65; color: ${C.muted}; }
        @media (max-width: 900px) { .ap-service-grid { grid-template-columns: 1fr 1fr; } }
        @media (max-width: 560px) { .ap-service-grid { grid-template-columns: 1fr; } }

        /* Steps */
        .ap-steps-sec { background: #FFFFFF; }
        .ap-steps {
          display: grid; grid-template-columns: repeat(4, 1fr); gap: 18px; counter-reset: step;
        }
        .ap-step {
          padding: 28px 20px; text-align: center; border-radius: 18px; background: #fff;
          border: 1px solid rgba(32,56,226,.06);
        }
        .ap-step .num {
          width: 44px; height: 44px; margin: 0 auto 14px; border-radius: 12px;
          display: flex; align-items: center; justify-content: center;
          background: ${C.navy}; color: #fff; font-weight: 800; font-size: 14px;
        }
        .ap-step img { width: 64px; height: 64px; object-fit: contain; margin: 0 auto 14px; }
        .ap-step h3 { font-size: 17px; font-weight: 700; color: ${C.navy}; margin-bottom: 8px; }
        .ap-step p { font-size: 13px; line-height: 1.6; color: ${C.muted}; }
        @media (max-width: 900px) { .ap-steps { grid-template-columns: 1fr 1fr; } }
        @media (max-width: 560px) { .ap-steps { grid-template-columns: 1fr; max-width: 380px; margin: 0 auto; } }

        /* Why */
        .ap-why { background: ${C.navy}; color: #fff; overflow: hidden; }
        .ap-why .ap-section-head h2 { color: #fff; }
        .ap-why .ap-section-head p { color: rgba(255,255,255,.72); }
        .ap-why-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; }
        .ap-why-item {
          padding: 26px 22px; border-radius: 16px;
          background: rgba(255,255,255,.06);
          border: 1px solid rgba(255,255,255,.1);
          transition: background .25s ease, transform .25s ease;
        }
        .ap-why-item:hover { background: rgba(255,255,255,.1); transform: translateY(-3px); }
        .ap-why-item .mark {
          width: 10px; height: 10px; border-radius: 50%; background: ${C.gold};
          margin-bottom: 16px;
        }
        .ap-why-item h3 { font-size: 18px; font-weight: 700; margin-bottom: 8px; }
        .ap-why-item p { font-size: 14px; line-height: 1.65; color: rgba(255,255,255,.72); }
        @media (max-width: 900px) { .ap-why-grid { grid-template-columns: 1fr 1fr; } }
        @media (max-width: 560px) { .ap-why-grid { grid-template-columns: 1fr; } }

        /* Pricing */
        .ap-pricing { background: #FFFFFF; }
        .ap-price-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 18px; }
        .ap-price {
          background: #fff; border-radius: 18px; overflow: hidden;
          border: 1px solid rgba(32,56,226,.06);
          transition: transform .25s ease, box-shadow .25s ease;
        }
        .ap-price:hover { transform: translateY(-4px); box-shadow: 0 16px 36px rgba(32,56,226,.1); }
        .ap-price .head { padding: 22px 16px 16px; text-align: center; color: #fff; }
        .ap-price .head img {
          width: 52px; height: 52px; object-fit: contain; margin: 0 auto 8px;
          border-radius: 50%; background: rgba(255,255,255,.25); padding: 6px;
        }
        .ap-price .head h5 { font-size: 15px; font-weight: 700; letter-spacing: .04em; }
        .ap-price .body { padding: 14px 16px 10px; }
        .ap-price table { width: 100%; border-collapse: collapse; }
        .ap-price td { padding: 8px 2px; font-size: 13px; border-bottom: 1px solid #eef2f7; }
        .ap-price tr:last-child td { border-bottom: none; }
        .ap-price td:first-child { font-weight: 700; }
        .ap-price td:nth-child(2) { font-weight: 700; color: ${C.blue}; text-align: right; }
        .ap-price td:nth-child(3) { color: ${C.muted}; font-size: 12px; text-align: right; width: 48px; }
        .ap-price .foot { padding: 8px 16px 20px; }
        .ap-price .foot a {
          display: block; text-align: center; padding: 11px; border-radius: 10px;
          background: ${C.navy}; color: #fff; font-weight: 700; font-size: 14px;
          transition: background .2s;
        }
        .ap-price .foot a:hover { background: ${C.blue}; }
        .ap-skel { background: #e4ebf4; border-radius: 8px; animation: ap-pulse 1.4s ease-in-out infinite; }
        @keyframes ap-pulse { 0%,100%{opacity:.55} 50%{opacity:1} }
        @media (max-width: 992px) { .ap-price-grid { grid-template-columns: 1fr 1fr; } }
        @media (max-width: 560px) { .ap-price-grid { grid-template-columns: 1fr; max-width: 360px; margin: 0 auto; } }

        /* Testimonials */
        .ap-quotes { background: #fff; }
        .ap-quote-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; }
        .ap-quote {
          padding: 28px 24px; border-radius: 18px;
          background: ${C.soft}; border: 1px solid rgba(32,56,226,.06);
        }
        .ap-quote p {
          font-size: 15px; line-height: 1.7; color: ${C.text}; margin-bottom: 22px;
        }
        .ap-quote .who strong { display: block; color: ${C.navy}; font-size: 15px; margin-bottom: 2px; }
        .ap-quote .who span { font-size: 13px; color: ${C.muted}; }
        @media (max-width: 900px) { .ap-quote-grid { grid-template-columns: 1fr; max-width: 520px; margin: 0 auto; } }

        /* FAQ */
        .ap-faq { background: #FFFFFF; }
        .ap-faq-list { max-width: 780px; margin: 0 auto; display: flex; flex-direction: column; gap: 10px; }
        .ap-faq-item {
          background: #fff; border-radius: 14px; border: 1px solid rgba(32,56,226,.08); overflow: hidden;
        }
        .ap-faq-item button {
          width: 100%; text-align: left; background: none; border: none; cursor: pointer;
          padding: 18px 20px; display: flex; justify-content: space-between; gap: 16px; align-items: center;
          font-family: inherit; font-size: 16px; font-weight: 700; color: ${C.navy};
        }
        .ap-faq-item button span.icon {
          width: 28px; height: 28px; border-radius: 8px; flex-shrink: 0;
          display: flex; align-items: center; justify-content: center;
          background: ${C.light}; color: ${C.blue}; font-size: 18px; font-weight: 700;
        }
        .ap-faq-item .ans {
          display: none; padding: 0 20px 18px; color: ${C.muted}; font-size: 14px; line-height: 1.7;
        }
        .ap-faq-item.open .ans { display: block; }
        .ap-faq-item.open button span.icon { background: ${C.navy}; color: #fff; }

        /* CTA band */
        .ap-cta {
          padding: 72px 0;
          background:
            radial-gradient(ellipse 50% 80% at 90% 50%, rgba(205,220,57,.30), transparent 55%),
            linear-gradient(120deg, ${C.navy} 0%, ${C.blue} 100%);
          color: #fff; text-align: center;
        }
        .ap-cta h2 {
          font-family: 'Outfit', sans-serif;
          font-size: clamp(28px, 4vw, 42px);
          font-weight: 800; letter-spacing: -.02em; margin-bottom: 12px;
        }
        .ap-cta p { color: rgba(255,255,255,.78); max-width: 520px; margin: 0 auto 28px; line-height: 1.7; }
        .ap-cta .btns { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; }

        /* Footer */
        .ap-footer {
          background: ${C.navy}; color: rgba(255,255,255,.78); padding: 72px 0 0;
        }
        .ap-footer .grid {
          display: grid; grid-template-columns: 1.4fr 1fr 1fr 1fr; gap: 36px; padding-bottom: 48px;
        }
        .ap-footer h5 { color: #fff; font-size: 15px; font-weight: 700; margin-bottom: 16px; }
        .ap-footer .about .brand-logo {
          display: inline-flex; align-items: center; justify-content: center;
          background: #fff;
          border-radius: 14px;
          padding: 10px 14px;
          margin-bottom: 16px;
          box-shadow: 0 8px 24px rgba(0,0,0,.18);
        }
        .ap-footer .about .brand-logo img {
          width: auto; height: 52px; max-width: 200px;
          border-radius: 0; margin: 0; object-fit: contain;
        }
        .ap-footer .about .name {
          font-family: 'Outfit', sans-serif; color: #fff; font-weight: 800; font-size: 20px; margin-bottom: 10px;
        }
        .ap-footer .about p { font-size: 14px; line-height: 1.7; margin-bottom: 16px; }
        .ap-footer .socials { display: flex; gap: 8px; }
        .ap-footer .socials a {
          width: 36px; height: 36px; border-radius: 10px; display: flex; align-items: center; justify-content: center;
          background: rgba(255,255,255,.08); color: #fff; font-size: 12px; font-weight: 700;
          transition: background .2s;
        }
        .ap-footer .socials a:hover { background: ${C.blue}; }
        .ap-footer ul { list-style: none; }
        .ap-footer li { margin-bottom: 10px; }
        .ap-footer li a { font-size: 14px; transition: color .2s; }
        .ap-footer li a:hover { color: ${C.gold}; }
        .ap-footer .bar {
          border-top: 1px solid rgba(255,255,255,.1); padding: 18px 0; text-align: center; font-size: 13px;
        }
        .ap-footer .bar a { color: ${C.gold}; font-weight: 600; }
        @media (max-width: 900px) { .ap-footer .grid { grid-template-columns: 1fr 1fr; } }
        @media (max-width: 520px) { .ap-footer .grid { grid-template-columns: 1fr; } }

        .ap-totop {
          position: fixed; bottom: 28px; right: 28px; z-index: 90;
          width: 44px; height: 44px; border-radius: 12px; border: none; cursor: pointer;
          background: ${C.navy}; color: #fff; font-size: 18px;
          display: flex; align-items: center; justify-content: center;
          box-shadow: 0 8px 20px rgba(32,56,226,.3);
          opacity: 0; pointer-events: none; transition: .25s;
        }
        .ap-totop.show { opacity: 1; pointer-events: auto; }
        .ap-totop:hover { background: ${C.blue}; transform: translateY(-3px); }
      `}</style>

      <div className="ap-page">
        <header className={`ap-header${scrolled ? ' scrolled' : ''}`}>
          <div className="ap-wrap">
            <div className={`ap-nav-pill${menuOpen ? ' mobile-open' : ''}`}>
              <RouterLink to="/" className="ap-logo" onClick={() => goNav('home', 'home')}>
              <img src="/logo/20261208_210603.png" alt={appName} />
              <span>{appName}</span>
            </RouterLink>

              <button
                type="button"
                className="ap-burger"
                onClick={() => setMenuOpen(!menuOpen)}
                aria-label="Menu"
              >
                <span />
                <span />
                <span />
            </button>

              <nav className="ap-nav-links">
                <a
                  href="#"
                  className={activeNav === 'home' ? 'active' : ''}
                  onClick={(e) => {
                    e.preventDefault();
                    goNav('home', 'home');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  Home
                </a>
                <a
                  href="#about"
                  className={activeNav === 'about' ? 'active' : ''}
                  onClick={() => goNav('about', 'about')}
                >
                  About
                </a>
                <a
                  href="#services"
                  className={activeNav === 'services' ? 'active' : ''}
                  onClick={() => goNav('services', 'services')}
                >
                  Services
                </a>
                <a
                  href="#developers"
                  className={activeNav === 'developers' ? 'active' : ''}
                  onClick={() => goNav('developers', 'developers')}
                >
                  Developers
                </a>
                <div className={`ap-nav-dropdown${authMenuOpen ? ' open' : ''}`}>
                  <button
                    type="button"
                    onClick={() => setAuthMenuOpen(!authMenuOpen)}
                    aria-expanded={authMenuOpen}
                  >
                    User Auth ▾
                  </button>
                  <div className="menu">
                    <RouterLink to="/auth/register" onClick={() => goNav('', 'auth')}>
                      Create Account
                    </RouterLink>
                    <RouterLink to="/auth/login" onClick={() => goNav('', 'auth')}>
                      Merchant Login
                    </RouterLink>
                    <a href="#how-it-works" onClick={() => goNav('how-it-works', 'auth')}>
                      How to get started
                    </a>
                  </div>
                </div>
                <a
                  href="#contact"
                  className={activeNav === 'contact' ? 'active' : ''}
                  onClick={() => goNav('contact', 'contact')}
                >
                  Contact
                </a>
            </nav>

              <div className="ap-nav-actions">
                <RouterLink to="/auth/login" className="ap-btn ap-btn-outline" onClick={() => setMenuOpen(false)}>
                  Login
                </RouterLink>
                <RouterLink to="/auth/register" className="ap-btn ap-btn-primary" onClick={() => setMenuOpen(false)}>
                  Get Started
                </RouterLink>
              </div>
            </div>
          </div>
        </header>

        <section className="ap-hero">
          <div className="ap-wrap grid">
            <div>
              <div className="brand">
                {appName}
              </div>
              <h1>Buy data, airtime &amp; pay bills in one place</h1>
              <p>
                Fast VTU for every network — data, airtime, electricity, cable and exam pins —
                secured and delivered instantly on {appName}.
              </p>
              <div className="btns">
                <RouterLink to="/auth/register" className="ap-btn ap-btn-primary">
                  Create Free Account
                </RouterLink>
                <RouterLink to="/auth/login" className="ap-btn ap-btn-navy">
                  Merchant Login
                </RouterLink>
              </div>
            </div>
            <div className="visual">
              {HERO_BUBBLES.map((b) => (
                <div className={`ap-hero-bubble ${b.className}`} key={`${b.alt}-${b.className}`}>
                  <img src={b.logo} alt={b.alt} />
                </div>
              ))}
              <img src="/img/SUBWALLET%20ICONS%202.png" alt={`${appName} digital services`} />
            </div>
          </div>
        </section>

        <section className="ap-brands" id="about">
          <div className="ap-wrap">
            <p className="label">Networks, exam bodies, cable &amp; electricity partners we support</p>
            <div className="ap-marquee-wrap">
              <div className="ap-marquee">
                {marqueeBrands.map((brand, idx) => {
                  const isText = brand.kind === 'text';
                  const bubbleClass = [
                    'ap-brand-bubble',
                    isText ? 'text-bubble' : '',
                    isText && brand.small ? 'small' : '',
                  ]
                    .filter(Boolean)
                    .join(' ');

                  return (
                    <div
                      className={bubbleClass}
                      key={`${brand.name}-${idx}`}
                      title={brand.name}
                      style={
                        isText
                          ? {
                              background: brand.bg,
                              color: brand.color || '#fff',
                              borderColor: 'transparent',
                            }
                          : undefined
                      }
                    >
                      {brand.kind === 'text' ? (
                        brand.text
                      ) : (
                        <img src={brand.logo} alt={brand.name} />
                      )}
            </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <section className="ap-section ap-services" id="services">
          <div className="ap-wrap">
            <div className="ap-section-head">
              <h2>Everything you need daily</h2>
              <p>
                From top-ups to utility payments, {appName} keeps your digital life moving without
                switching apps.
              </p>
            </div>
            <div className="ap-service-grid">
              {SERVICES.map((s) => (
                <article className="ap-service" key={s.title}>
                  <img src={s.img} alt={s.title} />
                  <h3>{s.title}</h3>
                  <p>{s.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="ap-section ap-steps-sec" id="how-it-works">
          <div className="ap-wrap">
            <div className="ap-section-head">
              <h2>From sign up to top up</h2>
              <p>Four quick steps and you are ready to vend across Nigeria.</p>
            </div>
            <div className="ap-steps">
              {STEPS.map((s) => (
                <article className="ap-step" key={s.num}>
                  <div className="num">{s.num}</div>
                  <img src={s.img} alt={s.title} />
                  <h3>{s.title}</h3>
                  <p>{s.desc}</p>
                </article>
              ))}
                  </div>
                </div>
        </section>

        <section className="ap-section ap-why" id="why">
          <div className="ap-wrap">
            <div className="ap-section-head">
              <h2>Built for speed, trust &amp; scale</h2>
              <p>Whether you are a personal user, reseller or developer, {appName} is ready.</p>
            </div>
            <div className="ap-why-grid">
              {REASONS.map((r) => (
                <article className="ap-why-item" key={r.title}>
                  <div className="mark" />
                  <h3>{r.title}</h3>
                  <p>{r.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="ap-section ap-pricing" id="pricing">
          <div className="ap-wrap">
            <div className="ap-section-head">
              <h2>Affordable data plans</h2>
              <p>Live Smart rates across all major networks — refresh anytime from your dashboard.</p>
            </div>

            {loading ? (
              <div className="ap-price-grid">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="ap-price">
                    <div className="head" style={{ background: '#c9d7ea', minHeight: 96 }} />
                    <div className="body">
                      {[1, 2, 3, 4, 5].map((j) => (
                        <div key={j} className="ap-skel" style={{ height: 16, marginBottom: 10 }} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="ap-price-grid">
                {Object.entries(dataPlans).map(([network, plans]: [string, any]) => {
                  const meta =
                    NETWORK_META[network] || {
                      label: network,
                      logo: '/img/mtn.png',
                      gradient: `linear-gradient(135deg,${C.blue},${C.navy})`,
                    };
                  return (
                    <article className="ap-price" key={network}>
                      <div className="head" style={{ background: meta.gradient }}>
                        <img src={meta.logo} alt={meta.label} />
                        <h5>{meta.label} DATA</h5>
                      </div>
                      <div className="body">
                        <table>
                          <tbody>
                            {plans.map((plan: any, idx: number) => (
                              <tr key={idx}>
                                <td>
                                  {plan.plan_name}
                                  {plan.plan_size}
                                </td>
                                <td>₦{plan.smart || plan.price || plan.amount || '0'}</td>
                                <td>{plan.plan_day || plan.duration || 'N/A'}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      <div className="foot">
                        <RouterLink to="/auth/register">Purchase Now</RouterLink>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        <section className="ap-section ap-api" id="developers">
          <div className="ap-wrap ap-api-grid">
            <div className="ap-api-copy">
              <h2>Build on our VTU API</h2>
              <p>
                Automate airtime, data, cable, electricity and exam pins from your app or website.
                Wallet billing, instant delivery, and webhook updates on every transaction.
              </p>
              <ul>
                <li>RESTful endpoints with token authentication</li>
                <li>Real-time status on success and failure</li>
                <li>Reseller tiers for agents and API partners</li>
              </ul>
              <RouterLink to="/documentation" className="ap-btn ap-btn-navy">
                Get API Access
              </RouterLink>
            </div>
            <div className="ap-code">
              <div className="ap-code-head">
                <div className="dots">
                  <i style={{ background: '#ff5f57' }} />
                  <i style={{ background: '#febc2e' }} />
                  <i style={{ background: '#28c840' }} />
                </div>
                <span>api/data</span>
              </div>
              <pre>{API_SNIPPET}</pre>
            </div>
          </div>
        </section>

        <section className="ap-section ap-quotes" id="reviews">
          <div className="ap-wrap">
            <div className="ap-section-head">
              <h2>Trusted across Nigeria</h2>
              <p>Resellers, students and businesses rely on {appName} for everyday VTU needs.</p>
            </div>
            <div className="ap-quote-grid">
              {TESTIMONIALS.map((t) => (
                <article className="ap-quote" key={t.name}>
                  <p>“{t.quote}”</p>
                  <div className="who">
                    <strong>{t.name}</strong>
                    <span>{t.role}</span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="ap-section ap-faq" id="faq">
          <div className="ap-wrap">
            <div className="ap-section-head">
              <h2>Frequently asked questions</h2>
              <p>Quick answers about funding, delivery, safety and the reseller API.</p>
            </div>
            <div className="ap-faq-list">
              {FAQS.map((item, idx) => (
                <div className={`ap-faq-item${openFaq === idx ? ' open' : ''}`} key={item.q}>
                  <button type="button" onClick={() => setOpenFaq(openFaq === idx ? null : idx)}>
                    {item.q}
                    <span className="icon">{openFaq === idx ? '−' : '+'}</span>
                  </button>
                  <div className="ans">{item.a}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="ap-cta">
          <div className="ap-wrap">
            <h2>Start saving time with {appName}</h2>
            <p>
              Join thousands using one wallet for data, airtime, bills and more — fast, simple and
              affordable.
            </p>
            <div className="btns">
              <RouterLink to="/auth/register" className="ap-btn ap-btn-primary">
                Create Free Account
              </RouterLink>
              <RouterLink to="/documentation" className="ap-btn ap-btn-ghost">
                Explore API Docs
              </RouterLink>
            </div>
          </div>
        </section>

        <footer className="ap-footer" id="contact">
          <div className="ap-wrap">
            <div className="grid">
              <div className="about">
                <div className="brand-logo">
                  <img src="/logo/white_fire_logo.png" alt={appName} />
                </div>
                <p>
                  {appName} is a bill-payment and VTU platform that powers seamless airtime, data and
                  utility transactions through partnerships with licensed financial institutions.
                </p>
                <div className="socials">
                  {facebook && (
                    <a href={facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook">
                      Fb
                    </a>
                  )}
                  {instagram && (
                    <a href={instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                      Ig
                    </a>
                  )}
                  {tiktok && (
                    <a href={tiktok} target="_blank" rel="noopener noreferrer" aria-label="TikTok">
                      Tk
                    </a>
                  )}
                  {appPhone && (
                    <a href={whatsapp} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
                      Wa
                    </a>
                  )}
                </div>
              </div>

              <div>
                <h5>Company</h5>
                <ul>
                  <li>
                    <a href="#services">Services</a>
                  </li>
                  <li>
                    <a href="#why">Why {appName}</a>
                  </li>
                  <li>
                    <a href="#pricing">Pricing</a>
                  </li>
                  <li>
                    <RouterLink to="/documentation">API Docs</RouterLink>
                  </li>
                </ul>
              </div>

              <div>
                <h5>Support</h5>
                <ul>
                  <li>
                    <a href="#faq">FAQs</a>
                  </li>
                  <li>
                    <a href={whatsapp} target="_blank" rel="noopener noreferrer">
                      WhatsApp Support
                    </a>
                  </li>
                  {appEmail && (
                    <li>
                      <a href={`mailto:${appEmail}`}>{appEmail}</a>
                    </li>
                  )}
                  {appPhone && (
                    <li>
                      <a href={`tel:${appPhone}`}>{appPhone}</a>
                    </li>
                  )}
                </ul>
              </div>

              <div>
                <h5>Get Started</h5>
                <ul>
                  <li>
                    <RouterLink to="/auth/register">Create Account</RouterLink>
                  </li>
                  <li>
                    <RouterLink to="/auth/login">Merchant Login</RouterLink>
                  </li>
                  <li>
                    <RouterLink to="/privacy-policy">Privacy Policy</RouterLink>
                  </li>
                </ul>
              </div>
            </div>

            <div className="bar">
              © {new Date().getFullYear()} {appName}. All rights reserved. Developed by{' '}
              <a href="https://wa.me/+2348061763869" target="_blank" rel="noopener noreferrer">
                Mavislab
              </a>
            </div>
          </div>
        </footer>

        <button
          type="button"
          className={`ap-totop${scrolled ? ' show' : ''}`}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Back to top"
        >
          ↑
        </button>
      </div>
    </>
  );
}
