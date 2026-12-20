<!DOCTYPE html>
<html lang="en">
@php
    $general = DB::table('general')->first();
    $appName = $general->app_name ?? env('APP_NAME', 'Fortuderatelecom');
    $appEmail = $general->app_email ?? null;
    $appPhone = $general->app_phone ?? null;
    $facebook = $general->facebook ?? null;
    $instagram = $general->instagram ?? null;
    $tiktok = $general->tiktok ?? null;
    $whatsappRaw = $general->app_whatsapp ?? $appPhone;
    $whatsappDigits = $whatsappRaw ? preg_replace('/[^0-9]/', '', (string) $whatsappRaw) : null;
    $whatsappLink = $whatsappDigits ? 'https://wa.me/' . $whatsappDigits : null;
    $webApp = rtrim((string) env('APP_URL', ''), '/');
    $assetBase = asset('Fortuderatelecom');

    $networks = [
        'MTN' => [
            'plans' => DB::table('data_plan')->where(['network' => 'MTN', 'plan_status' => 1])->orderBy('id', 'asc')->limit(5)->get(),
            'logo' => $assetBase . '/img/mtn.png',
            'gradient' => 'linear-gradient(135deg,#FFCC02,#FFB200)',
        ],
        'AIRTEL' => [
            'plans' => DB::table('data_plan')->where(['network' => 'AIRTEL', 'plan_status' => 1])->orderBy('id', 'asc')->limit(10)->get(),
            'logo' => $assetBase . '/img/airtel.png',
            'gradient' => 'linear-gradient(135deg,#E60012,#ff4747)',
        ],
        'GLO' => [
            'plans' => DB::table('data_plan')->where(['network' => 'GLO', 'plan_status' => 1])->orderBy('id', 'asc')->limit(5)->get(),
            'logo' => $assetBase . '/img/glo.png',
            'gradient' => 'linear-gradient(135deg,#00A651,#0fe633)',
        ],
        '9MOBILE' => [
            'plans' => DB::table('data_plan')->where(['network' => '9MOBILE', 'plan_status' => 1])->orderBy('id', 'asc')->limit(5)->get(),
            'logo' => $assetBase . '/img/9mobile.png',
            'gradient' => 'linear-gradient(135deg,#006848,#b4c404)',
        ],
    ];

    $brands = [
        ['name' => 'MTN', 'logo' => 'img/mtn.png'],
        ['name' => 'Airtel', 'logo' => 'img/airtel.png'],
        ['name' => 'Glo', 'logo' => 'img/glo.png'],
        ['name' => '9mobile', 'logo' => 'img/9mobile.png'],
        ['name' => 'USSD', 'logo' => 'img/brands/ussd.png'],
        ['name' => 'WAEC', 'logo' => 'img/brands/waec.png'],
        ['name' => 'NECO', 'logo' => 'img/brands/neco.png'],
        ['name' => 'JAMB', 'logo' => 'img/brands/jamb.png'],
        ['name' => 'NABTEB', 'logo' => 'img/brands/nabteb.png'],
        ['name' => 'DStv', 'logo' => 'img/brands/dstv.png'],
        ['name' => 'GOtv', 'logo' => 'img/brands/gotv.png'],
        ['name' => 'StarTimes', 'logo' => 'img/brands/startimes.png'],
        ['name' => 'AEDC', 'logo' => 'img/brands/aedc.svg'],
        ['name' => 'IKEDC', 'logo' => 'img/brands/ikedc.png'],
        ['name' => 'EKEDC', 'logo' => 'img/brands/ekedc.png'],
        ['name' => 'IBEDC', 'logo' => 'img/brands/ibedc.png'],
        ['name' => 'JED', 'logo' => 'img/brands/jed.png'],
        ['name' => 'KAEDCO', 'logo' => 'img/brands/kaedco.png'],
        ['name' => 'PHED', 'logo' => 'img/brands/phed.png'],
    ];
    $marquee = array_merge($brands, $brands);

    $services = [
        ['title' => 'Data Subscription', 'desc' => 'Affordable MTN, Airtel, Glo and 9mobile bundles — delivered instantly to any number.', 'img' => 'img/TRANSACTION.png'],
        ['title' => 'Airtime Top-Up', 'desc' => 'Recharge any Nigerian network in seconds for yourself or someone else, 24/7.', 'img' => 'img/PHONE_INTERFACE.png'],
        ['title' => 'Cable TV', 'desc' => 'Renew DStv, GOtv and StarTimes without queues — all bouquets available.', 'img' => 'img/CABLE-NEW.png'],
        ['title' => 'Electricity Bills', 'desc' => 'Pay prepaid or postpaid bills across major DISCOs and get your token instantly.', 'img' => 'img/UTILITY-BILL.png'],
        ['title' => 'Exam Pins', 'desc' => 'WAEC, NECO and JAMB result checkers delivered to your screen and email.', 'img' => 'img/secure_data.png'],
        ['title' => 'Airtime to Cash', 'desc' => 'Convert excess airtime to wallet or bank value quickly and securely.', 'img' => 'img/top_wallet.png'],
    ];

    $steps = [
        ['num' => '01', 'img' => 'img/download_app.png', 'title' => 'Create an Account', 'desc' => 'Sign up free with your name, email and phone — ready in under two minutes.'],
        ['num' => '02', 'img' => 'img/secure_data.png', 'title' => 'Secure Your Profile', 'desc' => 'Add a transaction PIN and keep your wallet protected while you vend.'],
        ['num' => '03', 'img' => 'img/top_wallet.png', 'title' => 'Fund Your Wallet', 'desc' => 'Top up via bank transfer, card or USSD — balance reflects immediately.'],
        ['num' => '04', 'img' => 'img/enjoy_app.png', 'title' => 'Buy Any Service', 'desc' => 'Data, airtime, cable, electricity and exam pins — all from one dashboard.'],
    ];

    $reasons = [
        ['title' => 'Instant Delivery', 'desc' => 'Most purchases settle in seconds with real-time status on every order.'],
        ['title' => 'Bank-Grade Security', 'desc' => 'Encrypted sessions, transaction PIN and monitored wallet activity.'],
        ['title' => 'Best Market Rates', 'desc' => 'Competitive pricing for users, agents and API partners — no hidden fees.'],
        ['title' => '24/7 Support', 'desc' => 'Reach us anytime by WhatsApp, email or phone when you need help.'],
        ['title' => 'Reseller Ready', 'desc' => 'Upgrade for discounted rates and serve your own customers at scale.'],
        ['title' => 'Developer API', 'desc' => 'Automate vending with REST endpoints and webhook notifications.'],
    ];

    $testimonials = [
        ['name' => 'Chukwuemeka Obi', 'role' => 'Data Reseller, Onitsha', 'quote' => 'I buy data in bulk every week. Delivery is instant and the rates beat every other platform I have tried.'],
        ['name' => 'Fatimah Abdullahi', 'role' => 'Student, Abuja', 'quote' => 'Got my exam pin late at night and it landed in my email within seconds. Absolute lifesaver.'],
        ['name' => 'Adewale Fashola', 'role' => 'Entrepreneur, Lagos', 'quote' => 'Airtime to cash and bill payments in one place. Support responds fast whenever I need them.'],
    ];

    $faqs = [
        ['q' => 'What services can I buy on ' . $appName . '?', 'a' => 'You can buy data and airtime for all major networks, pay electricity bills, renew DStv/GOtv/StarTimes, purchase exam pins, and convert airtime to cash — all from one wallet.'],
        ['q' => 'How long do transactions take?', 'a' => 'Most airtime and data purchases complete within seconds. Electricity tokens and cable renewals usually reflect within a few minutes. If anything delays, contact support with your transaction ID.'],
        ['q' => 'How do I fund my wallet?', 'a' => 'Fund via bank transfer to your reserved account, debit card, or USSD. Once credited, purchases process instantly without extra payment steps.'],
        ['q' => 'Is my money and data safe?', 'a' => 'Yes. Sessions are encrypted, sensitive card data is handled by licensed gateways, and your account can be protected with a transaction PIN.'],
        ['q' => 'Do you offer an API for resellers?', 'a' => 'Yes. Register, upgrade to a reseller/API plan, generate your key, and integrate our REST endpoints for automated airtime, data and bill payments.'],
    ];

    $heroBubbles = [
        ['logo' => 'img/mtn.png', 'alt' => 'MTN', 'class' => 'bubble-a'],
        ['logo' => 'img/airtel.png', 'alt' => 'Airtel', 'class' => 'bubble-b'],
        ['logo' => 'img/glo.png', 'alt' => 'Glo', 'class' => 'bubble-c'],
        ['logo' => 'img/9mobile.png', 'alt' => '9mobile', 'class' => 'bubble-d'],
        ['logo' => 'img/mtn.png', 'alt' => 'MTN', 'class' => 'bubble-e'],
    ];
@endphp
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>{{ $appName }} — Affordable Data, Airtime, Bills & More</title>
    <link rel="icon" type="image/png" href="{{ $assetBase }}/logo/android-chrome-192x192.png">
    <link rel="apple-touch-icon" href="{{ $assetBase }}/logo/apple-touch-icon.png">
    <link rel="shortcut icon" href="{{ $assetBase }}/logo/favicon.ico">
    <meta name="theme-color" content="#2C456D">
    <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Outfit:wght@600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="{{ asset('fortuderatelecom/home.css') }}">
</head>
<body>
<div class="ap-page">
    <header class="ap-header" id="apHeader">
        <div class="ap-wrap">
            <div class="ap-nav-pill" id="apNavPill">
                <a href="#home" class="ap-logo">
                    <img src="{{ $assetBase }}/logo/20261208_210603.png" alt="{{ $appName }}">
                    <span>{{ $appName }}</span>
                </a>
                <button type="button" class="ap-burger" id="apBurger" aria-label="Menu"><span></span><span></span><span></span></button>
                <nav class="ap-nav-links">
                    <a href="#home" class="active" data-nav>Home</a>
                    <a href="#about" data-nav>About</a>
                    <a href="#services" data-nav>Services</a>
                    <a href="#developers" data-nav>Developers</a>
                    <div class="ap-nav-dropdown" id="apAuthDrop">
                        <button type="button" id="apAuthBtn">User Auth ▾</button>
                        <div class="menu">
                            <a href="{{ $webApp }}/auth/register">Create Account</a>
                            <a href="{{ $webApp }}/auth/login">Merchant Login</a>
                            <a href="#how-it-works">How to get started</a>
                        </div>
                    </div>
                    <a href="#contact" data-nav>Contact</a>
                </nav>
                <div class="ap-nav-actions">
                    <a href="{{ $webApp }}/auth/login" class="ap-btn ap-btn-outline">Login</a>
                    <a href="{{ $webApp }}/auth/register" class="ap-btn ap-btn-primary">Get Started</a>
                </div>
            </div>
        </div>
    </header>

    <section class="ap-hero" id="home">
        <div class="ap-wrap grid">
            <div>
                <div class="brand">{{ $appName }}</div>
                <h1>Buy data, airtime &amp; pay bills in one place</h1>
                <p>Fast VTU for every network — data, airtime, electricity, cable and exam pins — secured and delivered instantly on {{ $appName }}.</p>
                <div class="btns">
                    <a href="{{ $webApp }}/auth/register" class="ap-btn ap-btn-primary">Create Free Account</a>
                    <a href="{{ $webApp }}/auth/login" class="ap-btn ap-btn-navy">Merchant Login</a>
                </div>
            </div>
            <div class="visual">
                @foreach ($heroBubbles as $b)
                    <div class="ap-hero-bubble {{ $b['class'] }}">
                        <img src="{{ $assetBase }}/{{ $b['logo'] }}" alt="{{ $b['alt'] }}">
                    </div>
                @endforeach
                <img src="{{ $assetBase }}/img/SUBWALLET-ICONS-2.png" alt="{{ $appName }} digital services">
            </div>
        </div>
    </section>

    <section class="ap-brands" id="about">
        <div class="ap-wrap">
            <p class="label">Networks, exam bodies, cable &amp; electricity partners we support</p>
            <div class="ap-marquee-wrap">
                <div class="ap-marquee">
                    @foreach ($marquee as $brand)
                        <div class="ap-brand-bubble" title="{{ $brand['name'] }}">
                            <img src="{{ $assetBase }}/{{ $brand['logo'] }}" alt="{{ $brand['name'] }}">
                        </div>
                    @endforeach
                </div>
            </div>
        </div>
    </section>

    <section class="ap-section ap-services" id="services">
        <div class="ap-wrap">
            <div class="ap-section-head">
                <h2>Everything you need daily</h2>
                <p>From top-ups to utility payments, {{ $appName }} keeps your digital life moving without switching apps.</p>
            </div>
            <div class="ap-service-grid">
                @foreach ($services as $s)
                    <article class="ap-service">
                        <img src="{{ $assetBase }}/{{ $s['img'] }}" alt="{{ $s['title'] }}">
                        <h3>{{ $s['title'] }}</h3>
                        <p>{{ $s['desc'] }}</p>
                    </article>
                @endforeach
            </div>
        </div>
    </section>

    <section class="ap-section ap-steps-sec" id="how-it-works">
        <div class="ap-wrap">
            <div class="ap-section-head">
                <h2>From sign up to top up</h2>
                <p>Four quick steps and you are ready to vend across Nigeria.</p>
            </div>
            <div class="ap-steps">
                @foreach ($steps as $s)
                    <article class="ap-step">
                        <div class="num">{{ $s['num'] }}</div>
                        <img src="{{ $assetBase }}/{{ $s['img'] }}" alt="{{ $s['title'] }}">
                        <h3>{{ $s['title'] }}</h3>
                        <p>{{ $s['desc'] }}</p>
                    </article>
                @endforeach
            </div>
        </div>
    </section>

    <section class="ap-section ap-why" id="why">
        <div class="ap-wrap">
            <div class="ap-section-head">
                <h2>Built for speed, trust &amp; scale</h2>
                <p>Whether you are a personal user, reseller or developer, {{ $appName }} is ready.</p>
            </div>
            <div class="ap-why-grid">
                @foreach ($reasons as $r)
                    <article class="ap-why-item">
                        <div class="mark"></div>
                        <h3>{{ $r['title'] }}</h3>
                        <p>{{ $r['desc'] }}</p>
                    </article>
                @endforeach
            </div>
        </div>
    </section>

    <section class="ap-section ap-pricing" id="pricing">
        <div class="ap-wrap">
            <div class="ap-section-head">
                <h2>Affordable data plans</h2>
                <p>Live Smart rates across all major networks — refresh anytime from your dashboard.</p>
            </div>
            <div class="ap-price-grid">
                @foreach ($networks as $network => $meta)
                    <article class="ap-price">
                        <div class="head" style="background: {{ $meta['gradient'] }}">
                            <img src="{{ $meta['logo'] }}" alt="{{ $network }}">
                            <h5>{{ $network }} DATA</h5>
                        </div>
                        <div class="body">
                            <table>
                                <tbody>
                                    @forelse ($meta['plans'] as $plan)
                                        <tr>
                                            <td>{{ $plan->plan_name }}{{ $plan->plan_size }}</td>
                                            <td>₦{{ $plan->smart }}</td>
                                            <td>{{ $plan->plan_day ?? 'N/A' }}</td>
                                        </tr>
                                    @empty
                                        <tr>
                                            <td colspan="3" style="text-align:center;color:#5a6178;">Plans loading soon</td>
                                        </tr>
                                    @endforelse
                                </tbody>
                            </table>
                        </div>
                        <div class="foot">
                            <a href="{{ $webApp }}/auth/register">Purchase Now</a>
                        </div>
                    </article>
                @endforeach
            </div>
        </div>
    </section>

    <section class="ap-section ap-api" id="developers">
        <div class="ap-wrap ap-api-grid">
            <div class="ap-api-copy">
                <h2>Build on our VTU API</h2>
                <p>Automate airtime, data, cable, electricity and exam pins from your app or website. Wallet billing, instant delivery, and webhook updates on every transaction.</p>
                <ul>
                    <li>RESTful endpoints with token authentication</li>
                    <li>Real-time status on success and failure</li>
                    <li>Reseller tiers for agents and API partners</li>
                </ul>
                <a href="{{ $webApp }}/documentation" class="ap-btn ap-btn-navy">Get API Access</a>
            </div>
            <div class="ap-code">
                <div class="ap-code-head">
                    <div class="dots">
                        <i style="background:#ff5f57"></i>
                        <i style="background:#febc2e"></i>
                        <i style="background:#28c840"></i>
                    </div>
                    <span>api/data</span>
                </div>
                <pre># Buy data via the API
POST /api/data
Authorization: Token  &lt;your-token&gt;

{
  "network": "MTN",
  "data_plan": "1000",
  "phone": "08012345678",
  "request-id": "unique-ref-001"
}</pre>
            </div>
        </div>
    </section>

    <section class="ap-section ap-quotes" id="reviews">
        <div class="ap-wrap">
            <div class="ap-section-head">
                <h2>Trusted across Nigeria</h2>
                <p>Resellers, students and businesses rely on {{ $appName }} for everyday VTU needs.</p>
            </div>
            <div class="ap-quote-grid">
                @foreach ($testimonials as $t)
                    <article class="ap-quote">
                        <p>“{{ $t['quote'] }}”</p>
                        <div class="who">
                            <strong>{{ $t['name'] }}</strong>
                            <span>{{ $t['role'] }}</span>
                        </div>
                    </article>
                @endforeach
            </div>
        </div>
    </section>

    <section class="ap-section ap-faq" id="faq">
        <div class="ap-wrap">
            <div class="ap-section-head">
                <h2>Frequently asked questions</h2>
                <p>Quick answers about funding, delivery, safety and the reseller API.</p>
            </div>
            <div class="ap-faq-list">
                @foreach ($faqs as $i => $item)
                    <div class="ap-faq-item{{ $i === 0 ? ' open' : '' }}">
                        <button type="button" class="ap-faq-toggle">
                            {{ $item['q'] }}
                            <span class="icon">{{ $i === 0 ? '−' : '+' }}</span>
                        </button>
                        <div class="ans">{{ $item['a'] }}</div>
                    </div>
                @endforeach
            </div>
        </div>
    </section>

    <section class="ap-cta">
        <div class="ap-wrap">
            <h2>Start saving time with {{ $appName }}</h2>
            <p>Join thousands using one wallet for data, airtime, bills and more — fast, simple and affordable.</p>
            <div class="btns">
                <a href="{{ $webApp }}/auth/register" class="ap-btn ap-btn-primary">Create Free Account</a>
                <a href="{{ $webApp }}/documentation" class="ap-btn ap-btn-ghost">Explore API Docs</a>
            </div>
        </div>
    </section>

    <footer class="ap-footer" id="contact">
        <div class="ap-wrap">
            <div class="grid">
                <div class="about">
                    <div class="brand-logo">
                        <img src="{{ $assetBase }}/logo/white_fire_logo.png" alt="{{ $appName }}">
                    </div>
                    <p>{{ $appName }} is a bill-payment and VTU platform that powers seamless airtime, data and utility transactions through partnerships with licensed financial institutions.</p>
                    <div class="socials">
                        @if ($facebook)
                            <a href="{{ $facebook }}" target="_blank" rel="noopener noreferrer" aria-label="Facebook">Fb</a>
                        @endif
                        @if ($instagram)
                            <a href="{{ $instagram }}" target="_blank" rel="noopener noreferrer" aria-label="Instagram">Ig</a>
                        @endif
                        @if ($tiktok)
                            <a href="{{ $tiktok }}" target="_blank" rel="noopener noreferrer" aria-label="TikTok">Tk</a>
                        @endif
                        @if ($whatsappLink)
                            <a href="{{ $whatsappLink }}" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">Wa</a>
                        @endif
                    </div>
                </div>
                <div>
                    <h5>Company</h5>
                    <ul>
                        <li><a href="#services">Services</a></li>
                        <li><a href="#why">Why {{ $appName }}</a></li>
                        <li><a href="#pricing">Pricing</a></li>
                        <li><a href="{{ $webApp }}/documentation">API Docs</a></li>
                    </ul>
                </div>
                <div>
                    <h5>Support</h5>
                    <ul>
                        <li><a href="#faq">FAQs</a></li>
                        @if ($whatsappLink)
                            <li><a href="{{ $whatsappLink }}" target="_blank" rel="noopener noreferrer">WhatsApp Support</a></li>
                        @endif
                        @if ($appEmail)
                            <li><a href="mailto:{{ $appEmail }}">{{ $appEmail }}</a></li>
                        @endif
                        @if ($appPhone)
                            <li><a href="tel:{{ $appPhone }}">{{ $appPhone }}</a></li>
                        @endif
                    </ul>
                </div>
                <div>
                    <h5>Get Started</h5>
                    <ul>
                        <li><a href="{{ $webApp }}/auth/register">Create Account</a></li>
                        <li><a href="{{ $webApp }}/auth/login">Merchant Login</a></li>
                        <li><a href="{{ $webApp }}/privacy-policy">Privacy Policy</a></li>
                    </ul>
                </div>
            </div>
            <div class="bar">
                © {{ date('Y') }} {{ $appName }}. All rights reserved. Developed by
                <a href="https://wa.me/+2348061763869" target="_blank" rel="noopener noreferrer">Mavislab</a>
            </div>
        </div>
    </footer>

    <button type="button" class="ap-totop" id="apToTop" aria-label="Back to top">↑</button>
</div>

<script>
(function () {
  var header = document.getElementById('apHeader');
  var pill = document.getElementById('apNavPill');
  var burger = document.getElementById('apBurger');
  var authDrop = document.getElementById('apAuthDrop');
  var authBtn = document.getElementById('apAuthBtn');
  var toTop = document.getElementById('apToTop');

  window.addEventListener('scroll', function () {
    var scrolled = window.scrollY > 40;
    header.classList.toggle('scrolled', scrolled);
    toTop.classList.toggle('show', scrolled);
  }, { passive: true });

  burger.addEventListener('click', function () {
    pill.classList.toggle('mobile-open');
  });

  authBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    authDrop.classList.toggle('open');
  });

  document.querySelectorAll('[data-nav]').forEach(function (link) {
    link.addEventListener('click', function () {
      document.querySelectorAll('[data-nav]').forEach(function (l) { l.classList.remove('active'); });
      link.classList.add('active');
      pill.classList.remove('mobile-open');
      authDrop.classList.remove('open');
    });
  });

  document.querySelectorAll('.ap-faq-toggle').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.ap-faq-item');
      var open = item.classList.contains('open');
      document.querySelectorAll('.ap-faq-item').forEach(function (el) {
        el.classList.remove('open');
        el.querySelector('.icon').textContent = '+';
      });
      if (!open) {
        item.classList.add('open');
        btn.querySelector('.icon').textContent = '−';
      }
    });
  });

  toTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();
</script>
</body>
</html>
