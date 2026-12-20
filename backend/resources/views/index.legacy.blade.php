<!DOCTYPE html>
<html lang="zxx">
@php
    $general = DB::table('general')->first();

    $facebook = $general->facebook ?? null;
    $instagram = $general->instagram ?? null;
    $tiktok = $general->tiktok ?? null;
    $whatsapp = $general->app_whatsapp ?? null;

    $appDownloads = DB::table('app_download')->get();
    $androidApp = $appDownloads->first(function ($app) {
        $platform = strtolower((string) ($app->platform ?? ''));
        return str_contains($platform, 'android') || str_contains($platform, 'both');
    });
    $iosApp = $appDownloads->first(function ($app) {
        $platform = strtolower((string) ($app->platform ?? ''));
        return str_contains($platform, 'ios') || str_contains($platform, 'apple') || str_contains($platform, 'both');
    });
    $androidLink = $androidApp->app_link ?? null;
    $iosLink = $iosApp->app_link ?? null;

    $mtn = DB::table('data_plan')
        ->where(['network' => 'MTN', 'plan_status' => 1])
        ->orderBy('id', 'asc')
        ->limit(5)
        ->get();

    $glo = DB::table('data_plan')
        ->where(['network' => 'GLO', 'plan_status' => 1])
        ->orderBy('id', 'asc')
        ->limit(5)
        ->get();

    $mobile = DB::table('data_plan')
        ->where(['network' => '9MOBILE', 'plan_status' => 1])
        ->orderBy('id', 'asc')
        ->limit(5)
        ->get();

    $airtel = DB::table('data_plan')
        ->where(['network' => 'AIRTEL', 'plan_status' => 1])
        ->orderBy('id', 'asc')
        ->limit(5)
        ->get();
@endphp

<head>
    <!-- Required meta tags -->
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">

    <!-- Link of CSS files -->
    <link rel="stylesheet" href="{{ asset('danshuwasub_assets/css/bootstrap.min.css') }}">
    <link rel="stylesheet" href="{{ asset('danshuwasub_assets/css/flaticon.css') }}">
    <link rel="stylesheet" href="{{ asset('danshuwasub_assets/css/remixicon.css') }}">
    <link rel="stylesheet" href="{{ asset('danshuwasub_assets/css/owl.carousel.min.css') }}">
    <link rel="stylesheet" href="{{ asset('danshuwasub_assets/css/magnific-popup.css') }}">
    <link rel="stylesheet" href="{{ asset('danshuwasub_assets/css/fancybox.css') }}">
    <link rel="stylesheet" href="{{ asset('danshuwasub_assets/css/odometer.css') }}">
    <link rel="stylesheet" href="{{ asset('danshuwasub_assets/css/aos.css') }}">
    <link rel="stylesheet" href="{{ asset('danshuwasub_assets/css/style.css') }}">
    <link rel="stylesheet" href="{{ asset('danshuwasub_assets/css/responsive.css') }}">

    <title>
        {{ $general->app_name }} | A technology platform that offers solutions to digital needs at best possible
        price without compromising quality. data, airtime, electricity, cable, airtime to cash, all available for you...
    </title>

    <!-- Favicon -->
    <link rel="icon" type="image/png" href="{{ asset('img_danshuwasub/logo.png') }}">

    <!-- Ruma Data Brand Overrides -->
    <style>
        .bg-albastor { background-color: #F8F8F8 !important; }

        .hero-content .btn.style1 {
            margin-bottom: 10px;
            margin-right: 8px;
        }

        .hero-content .app-store-badges {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 12px;
            margin-top: 18px;
        }

        .hero-content .app-store-badges a {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 145px;
            height: 48px;
            line-height: 0;
            transition: opacity 0.2s ease, transform 0.2s ease;
        }

        .hero-content .app-store-badges a:hover {
            opacity: 0.88;
            transform: translateY(-1px);
        }

        .hero-content .app-store-badges img {
            max-width: 100%;
            max-height: 100%;
            width: auto;
            height: auto;
            object-fit: contain;
            display: block;
        }

        @media (max-width: 767px) {
            .hero-content .btn.style1 {
                display: block;
                width: 100%;
                margin-right: 0;
                margin-bottom: 12px;
                text-align: center;
            }
            .hero-content .app-store-badges {
                justify-content: center;
                margin-top: 8px;
            }
            .hero-content .app-store-badges a {
                width: 132px;
                height: 44px;
            }
            .others-options .option-item {
                display: flex;
                flex-direction: column;
                gap: 10px;
            }
            .others-options .option-item .btn {
                display: block;
                width: 100%;
                text-align: center;
            }
            .mobile-bar-wrap {
                gap: 8px;
            }
        }

        .feature-card:hover .feature-icon i,
        .feature-item .feature-icon {
            color: #1663CD;
        }
        .feature-item .feature-icon {
            background-color: #B2E0F8;
        }
        .back-to-top {
            background-color: #1663CD !important;
        }
        .back-to-top:hover {
            background-color: #000441 !important;
        }
    </style>
</head>

<body>

    <!-- Page Wrapper Start -->
    <div class="page-wrapper">

        <!-- Header Section Start -->
        <header class="header-wrap style1">
            <div class="header-top">
                <div class="container">
                    <div class="close-header-top xl-none">
                        <button type="button">
                            <i class="ri-close-line"></i>
                        </button>
                    </div>
                    <div class="row align-items-center">
                        <div class="col-xl-8 col-lg-12">
                            <div class="header-top-left">
                                <div class="contact-item">
                                    <i class="flaticon-email-3"></i>
                                    <a href="mailto:{{ $general->app_email }}">{{ $general->app_email }}</a>
                                </div>
                                <div class="contact-item">
                                    <i class="flaticon-maps-and-flags"></i>
                                    <p>{{ $general->app_address }}</p>
                                </div>
                            </div>
                        </div>
                        <div class="col-xl-4 col-lg-12">
                            <div class="header-top-right">
                                <ul class="social-profile list-style">
                                    @if($facebook)
                                    <li><a target="_blank" href="{{ $facebook }}"><i class="ri-facebook-fill"></i></a></li>
                                    @endif
                                    @if($instagram)
                                    <li><a target="_blank" href="{{ $instagram }}"><i class="ri-instagram-fill"></i></a></li>
                                    @endif
                                    @if($tiktok)
                                    <li><a target="_blank" href="{{ $tiktok }}"><i class="ri-tiktok-fill"></i></a></li>
                                    @endif
                                    @if($whatsapp)
                                    <li><a target="_blank" href="https://wa.me/{{ preg_replace('/[^0-9]/', '', $whatsapp) }}"><i class="ri-whatsapp-fill"></i></a></li>
                                    @endif
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="header-bottom">
                <div class="container">
                    <nav class="navbar navbar-expand-md navbar-light">
                        <a class="navbar-brand" href="{{ env('APP_URL') }}">
                            <img src="{{ asset('img_danshuwasub/logo.png') }}" style="height: 50px" alt="{{ $general->app_name }} logo">
                        </a>
                        <div class="collapse navbar-collapse main-menu-wrap" id="navbarSupportedContent">
                            <div class="menu-close xl-none">
                                <a href="javascript:void(0)"><i class="ri-close-line"></i></a>
                            </div>
                            <ul style="margin-right: 50px" class="navbar-nav ms-auto">
                                <li class="nav-item">
                                    <a href="#home" class="nav-link active">Home</a>
                                </li>
                                <li class="nav-item">
                                    <a href="#about" class="nav-link">About Us</a>
                                </li>
                                <li class="nav-item">
                                    <a href="#service" class="nav-link">Services</a>
                                </li>
                                <li class="nav-item">
                                    <a href="#" class="nav-link">
                                        Authentication
                                        <i class="ri-arrow-down-s-line"></i>
                                    </a>
                                    <ul class="dropdown-menu">
                                        <li class="nav-item">
                                            <a href="{{ env('APP_URL') }}/auth/login" class="nav-link">Login</a>
                                        </li>
                                        <li class="nav-item">
                                            <a href="{{ env('APP_URL') }}/auth/register" class="nav-link">Register</a>
                                        </li>
                                        <li class="nav-item">
                                            <a href="{{ env('APP_URL') }}/auth/password/reset" class="nav-link">Recover Password</a>
                                        </li>
                                    </ul>
                                </li>
                                <li class="nav-item">
                                    <a href="#faq" class="nav-link">FAQ's</a>
                                </li>
                                <li class="nav-item">
                                    <a href="#pricing" class="nav-link">Pricing</a>
                                </li>
                                <li class="nav-item">
                                    <a href="#contact" class="nav-link">Contact Us</a>
                                </li>
                            </ul>
                            <div class="others-options lg-none">
                                <div class="option-item">
                                    <a href="{{ env('APP_URL') }}/auth/register" class="btn style1">Sign Up</a>
                                    <a href="{{ env('APP_URL') }}/auth/login" class="btn style1">Sign In</a>
                                </div>
                            </div>
                        </div>
                    </nav>
                    <div class="mobile-bar-wrap">
                        <div class="mobile-top-bar xl-none">
                            <span></span>
                            <span></span>
                            <span></span>
                        </div>
                        <button class="searchbtn xl-none" type="button">
                            <i class="flaticon-search-1"></i>
                        </button>
                        <div class="mobile-menu xl-none">
                            <a href="javascript:void(0)"><i class="ri-menu-line"></i></a>
                        </div>
                    </div>
                </div>
            </div>
        </header>
        <!-- Header Section End -->

        <!-- Hero Section Start -->
        <section id="home" class="hero-wrap style1 bg-albastor">
            <div class="container">
                <div class="row gx-5 align-items-center">
                    <div class="col-lg-6 col-md-12 col-12 order-lg-1 order-md-2 order-2">
                        <div class="hero-img-wrap">
                            <img class="hero-img" src="{{ asset('img_danshuwasub/blue-lady-with-phone-&-ATM.png') }}" alt="Image">
                        </div>
                    </div>
                    <div class="col-lg-6 col-md-12 col-12 order-lg-2 order-md-1 order-1">
                        <div class="hero-content">
                            <span data-aos="fade-right" data-aos-duration="1000" data-aos-delay="300">Welcome to {{ $general->app_name }}</span>
                            <h1 data-aos="fade-right" data-aos-duration="1000" data-aos-delay="600">Buy Internet Data At A Cheaper Rate</h1>
                            <p data-aos="fade-right" data-aos-duration="1000" data-aos-delay="900">
                                Experience the best data &amp; airtime topup for all networks, cable subscription, electricity bills payment,
                                recharge card printing, bulk SMS and many more on {{ $general->app_name }}
                            </p>
                            <a href="{{ env('APP_URL') }}/auth/register" class="btn style1" data-aos="fade-right" data-aos-duration="1000" data-aos-delay="1200">Create Free Account</a>
                            <a href="{{ env('APP_URL') }}/auth/login" class="btn style1" data-aos="fade-right" data-aos-duration="1000" data-aos-delay="1200">Login</a>
                            <div class="app-store-badges" data-aos="fade-right" data-aos-duration="1000" data-aos-delay="1400">
                                @if (!empty($androidLink))
                                    <a href="{{ $androidLink }}" target="_blank" rel="noopener noreferrer" aria-label="Get {{ $general->app_name }} on Google Play">
                                        <img src="{{ asset('img_danshuwasub/get_google.png') }}" alt="Get it on Google Play">
                                    </a>
                                @endif
                                @if (!empty($iosLink))
                                    <a href="{{ $iosLink }}" target="_blank" rel="noopener noreferrer" aria-label="Download {{ $general->app_name }} on the App Store">
                                        <img src="{{ asset('img_danshuwasub/get_on_apple.png') }}" alt="Download on the App Store">
                                    </a>
                                @endif
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
        <!-- Hero Section End -->

        <!-- Feature Section Start -->
        <div id="features" class="feature-wrap style1 pb-75">
            <div class="container">
                <div class="row justify-content-center">

                    <div class="col-xl-4 col-lg-6 col-md-6">
                        <div class="feature-card">
                            <div class="feature-icon">
                                <img src="{{ asset('danshuwasub_assets/img/feature-shape-1.svg') }}" alt="Image" class="feature-shape">
                                <i class="flaticon-support"></i>
                            </div>
                            <h3>24/7 Premium Support</h3>
                            <p>
                                A dedicated customer support system allows users to seek assistance with their data
                                recharges, inquire about plans, or resolve any issues they encounter.
                            </p>
                        </div>
                    </div>

                    <div class="col-xl-4 col-lg-6 col-md-6">
                        <div class="feature-card">
                            <div class="feature-icon">
                                <img src="{{ asset('danshuwasub_assets/img/feature-shape-1.svg') }}" alt="Image" class="feature-shape">
                                <i class="flaticon-cyber-security"></i>
                            </div>
                            <h3>User Account</h3>
                            <p>
                                {{ $general->app_name }} offers the option for users to create accounts, enabling them
                                to save their preferences, view transaction history, and manage their data plans more
                                effectively.
                            </p>
                        </div>
                    </div>

                    <div class="col-xl-4 col-lg-6 col-md-6">
                        <div class="feature-card">
                            <div class="feature-icon">
                                <img src="{{ asset('danshuwasub_assets/img/feature-shape-1.svg') }}" alt="Image" class="feature-shape">
                                <i class="flaticon-analytics"></i>
                            </div>
                            <h3>Secure Payments Gateway</h3>
                            <p>
                                Integration with a secure payment gateway allows users to make safe and reliable online
                                transactions for their data recharges.
                            </p>
                        </div>
                    </div>

                </div>
            </div>
        </div>
        <!-- Feature Section End -->

        <!-- About Us Section Start -->
        <section id="about" class="about-wrap style1 pb-100">
            <div class="container">
                <div class="row gx-5">
                    <div class="col-lg-6">
                        <div class="about-content">
                            <div class="content-title style1 mb-25">
                                <span>ABOUT {{ $general->app_name }}</span>
                                <h2>Hassle Free Recharge Services</h2>
                                <p>
                                    Welcome to {{ $general->app_name }}, your one-stop platform for convenient and hassle-free data plan
                                    purchases and recharges. We are dedicated to providing you with seamless connectivity and empowering
                                    you to stay connected in the digital world.
                                </p>
                            </div>
                            <div class="feature-item-wrap">
                                <div class="feature-item">
                                    <div class="feature-icon">
                                        <i class="flaticon-briefcase"></i>
                                    </div>
                                    <div class="feature-text">
                                        <h3>User-friendly Interface</h3>
                                        <p>
                                            Our intuitive and user-friendly interface makes navigating the platform a breeze. Easily browse
                                            through data plans, select your preferred option, and complete your transaction within minutes.
                                        </p>
                                    </div>
                                </div>
                                <div class="feature-item">
                                    <div class="feature-icon">
                                        <i class="flaticon-planning"></i>
                                    </div>
                                    <div class="feature-text">
                                        <h3>Secure and Reliable Transactions</h3>
                                        <p>
                                            We prioritize the security and privacy of your transactions. Our platform is built with advanced encryption
                                            and secure payment gateways, ensuring your personal and financial information is protected at all times.
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <a href="{{ env('APP_URL') }}/auth/register" class="btn style1">Get Started</a>
                        </div>
                    </div>
                    <div class="col-lg-6">
                        <img style="margin-bottom: 50px" src="{{ asset('img_danshuwasub/blue-lady-with-phone-&-ATM.png') }}" alt="Image" class="about-shape-1 bounce">
                    </div>
                </div>
            </div>
        </section>
        <!-- About Us Section End -->

        <!-- Service Section Start -->
        <section id="service" class="service-wrap ptb-100 bg-cove">
            <img src="{{ asset('danshuwasub_assets/img/services/service-bg-shape-1.png') }}" alt="Image" class="service-shape-1">
            <img src="{{ asset('danshuwasub_assets/img/services/service-bg-shape-2.png') }}" alt="Image" class="service-shape-2">
            <div class="container">
                <div class="row">
                    <div class="col-xl-6 offset-xl-3 col-lg-10 offset-lg-1">
                        <div class="section-title style1 text-center mb-50">
                            <span class="text-white">OUR SERVICES</span>
                            <h2 class="text-white">What Service We Provide To Our Customers</h2>
                        </div>
                    </div>
                    <div class="col-md-12">
                        <div class="service-slider-one owl-carousel">

                            <div class="service-card style1">
                                <div class="service-img">
                                    <img src="{{ asset('img_danshuwasub/utility-bills.jpg') }}" alt="Image">
                                </div>
                                <div class="service-info">
                                    <h3><a>Utility Bills Payments</a></h3>
                                    <p>We understand your needs, we have made bill and utilities payment more convenient.</p>
                                    <a href="{{ env('APP_URL') }}/auth/register" class="link style1">Get Started<i class="flaticon-right-arrow"></i></a>
                                </div>
                            </div>

                            <div class="service-card style1">
                                <div class="service-img">
                                    <img src="{{ asset('img_danshuwasub/bulk-sms.jpg') }}" alt="Image">
                                </div>
                                <div class="service-info">
                                    <h3><a>Bulk SMS</a></h3>
                                    <p>Get your sms in bulk at convenient rates, all you have to do is SIGN UP NOW.</p>
                                    <a href="{{ env('APP_URL') }}/auth/register" class="link style1">Get Started<i class="flaticon-right-arrow"></i></a>
                                </div>
                            </div>

                            <div class="service-card style1">
                                <div class="service-img">
                                    <img src="{{ asset('img_danshuwasub/cable.png') }}" alt="Image">
                                </div>
                                <div class="service-info">
                                    <h3><a>Cable TV Subscription</a></h3>
                                    <p>Instantly activate cable subscription with favourable discount compare to others.</p>
                                    <a href="{{ env('APP_URL') }}/auth/register" class="link style1">Get Started<i class="flaticon-right-arrow"></i></a>
                                </div>
                            </div>

                            <div class="service-card style1">
                                <div class="service-img">
                                    <img src="{{ asset('img_danshuwasub/airtime-topup.jpg') }}" alt="Image">
                                </div>
                                <div class="service-info">
                                    <h3><a>Airtime Topup</a></h3>
                                    <p>Making an Online recharge has become very easy and safe on {{ $general->app_name }}.</p>
                                    <a href="{{ env('APP_URL') }}/auth/register" class="link style1">Get Started<i class="flaticon-right-arrow"></i></a>
                                </div>
                            </div>

                            <div class="service-card style1">
                                <div class="service-img">
                                    <img src="{{ asset('img_danshuwasub/exam-result.png') }}" alt="Image">
                                </div>
                                <div class="service-info">
                                    <h3><a>Exam Result Checker</a></h3>
                                    <p>Get your WAEC, NECO, GCE pin here at {{ $general->app_name }} to check all your exam results.</p>
                                    <a href="{{ env('APP_URL') }}/auth/register" class="link style1">Get Started<i class="flaticon-right-arrow"></i></a>
                                </div>
                            </div>

                            <div class="service-card style1">
                                <div class="service-img">
                                    <img src="{{ asset('img_danshuwasub/data-topup.png') }}" alt="Image">
                                </div>
                                <div class="service-info">
                                    <h3><a>Data Topup</a></h3>
                                    <p>Start enjoying very low rate data plans for your internet browsing on {{ $general->app_name }}.</p>
                                    <a href="{{ env('APP_URL') }}/auth/register" class="link style1">Get Started<i class="flaticon-right-arrow"></i></a>
                                </div>
                            </div>

                        </div>
                    </div>
                </div>
            </div>
        </section>
        <!-- Service Section End -->

        <!-- Become An Agent Start -->
        <section id="agent" class="why-choose-wrap style1 pb-100">
            <div class="container">
                <div class="row gx-5 align-items-center">
                    <div class="col-lg-6">
                        <img src="{{ asset('img_danshuwasub/img12.png') }}" alt="Image" class="wh-shape-1 bounce">
                    </div>
                    <div class="col-lg-6">
                        <div class="wh-content">
                            <div class="content-title style1 mb-25">
                                <span>EXPLORE OTHER FEATURES</span>
                                <h2>Become An Agent</h2>
                                <p>
                                    Join our network of outstanding entrepreneurs partnering with
                                    {{ $general->app_name }}. Bring the {{ $general->app_name }} 'easy-payments' experience
                                    closer to your network and earn a commission for every transaction
                                    you perform for your customers. We offer our Referrers the best
                                    referral program incentives to encourage entrepreneurial and
                                    managerial skill acquisition; enhance growth and development and
                                    general empowerment among our students on campuses of higher
                                    learning and youths in diaspora. Finally, to promote technology
                                    via the use of ICT tools in our society.
                                </p>
                            </div>
                        </div>
                        <a href="{{ env('APP_URL') }}/auth/register" class="btn style1">Sign Up Now</a>
                    </div>
                </div>
            </div>
        </section>
        <!-- Become An Agent End -->

        <!-- Content Wrapper Start -->
        <div id="faq" class="content-wrapper">

            <!-- Breadcrumb Start -->
            <div class="breadcrumb-wrap bg-f br-1">
                <div class="overlay bg-vulcan op-9"></div>
                <div class="container">
                    <div class="row">
                        <div class="col-xl-12">
                            <div class="breadcrumb-title">
                                <h2>Frequently Asked Questions</h2>
                                <ul class="breadcrumb-menu list-style">
                                    <li><a href="#home">Home</a></li>
                                    <li>FAQ</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <!-- Breadcrumb End -->

            <!-- FAQ Section Start -->
            <div class="faq-wrap style1 ptb-100">
                <div class="container">
                    <div class="row gx-5 align-items-center">
                        <div class="col-lg-6">
                            <img src="{{ asset('img_danshuwasub/grey-lady-with-laptop.png') }}" alt="Image" class="faq-shape">
                        </div>
                        <div class="col-lg-6">
                            <div class="faq-content">
                                <div class="content-title style1 mb-40">
                                    <span>FAQ</span>
                                    <h2>Frequently Asked Questions</h2>
                                </div>
                                <div class="accordion" id="accordionExample">

                                    <div class="accordion-item">
                                        <h2 class="accordion-header" id="headingOne">
                                            <button class="accordion-button" type="button"
                                                data-bs-toggle="collapse" data-bs-target="#collapseOne"
                                                aria-expanded="true" aria-controls="collapseOne">
                                                <span>
                                                    <i class="flaticon-plus-1 plus"></i>
                                                    <i class="flaticon-minus minus"></i>
                                                </span>
                                                How Can I Buy Data?
                                            </button>
                                        </h2>
                                        <div id="collapseOne" class="accordion-collapse collapse show"
                                            aria-labelledby="headingOne" data-bs-parent="#accordionExample">
                                            <div class="accordion-body">
                                                <p>
                                                    01. Log in to your account. <br>
                                                    02. If not, click here to register. <br>
                                                    03. After log in click fund my account. <br>
                                                    04. Select coupon payment. NB: You can buy coupon code from our agents.
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <div class="accordion-item">
                                        <h2 class="accordion-header" id="headingTwo">
                                            <button class="accordion-button collapsed" type="button"
                                                data-bs-toggle="collapse" data-bs-target="#collapseTwo"
                                                aria-expanded="false" aria-controls="collapseTwo">
                                                <span>
                                                    <i class="flaticon-plus-1 plus"></i>
                                                    <i class="flaticon-minus minus"></i>
                                                </span>
                                                How does the data recharge process work?
                                            </button>
                                        </h2>
                                        <div id="collapseTwo" class="accordion-collapse collapse"
                                            aria-labelledby="headingTwo" data-bs-parent="#accordionExample">
                                            <div class="accordion-body">
                                                <p>
                                                    Recharging your data is simple and straightforward. Select your desired
                                                    data plan from our offerings, proceed to the checkout page, and make a secure payment.
                                                    Once the payment is confirmed, your data plan will be instantly activated.
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <div class="accordion-item">
                                        <h2 class="accordion-header" id="headingThree">
                                            <button class="accordion-button collapsed" type="button"
                                                data-bs-toggle="collapse" data-bs-target="#collapseThree"
                                                aria-expanded="false" aria-controls="collapseThree">
                                                <span>
                                                    <i class="flaticon-plus-1 plus"></i>
                                                    <i class="flaticon-minus minus"></i>
                                                </span>
                                                Are my payments and personal information secure?
                                            </button>
                                        </h2>
                                        <div id="collapseThree" class="accordion-collapse collapse"
                                            aria-labelledby="headingThree" data-bs-parent="#accordionExample">
                                            <div class="accordion-body">
                                                <p>
                                                    Yes, we take the security and privacy of your payments and personal information seriously.
                                                    We use advanced encryption and secure payment gateways to ensure that your data is protected.
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <div class="accordion-item">
                                        <h2 class="accordion-header" id="headingFour">
                                            <button class="accordion-button collapsed" type="button"
                                                data-bs-toggle="collapse" data-bs-target="#collapseFour"
                                                aria-expanded="false" aria-controls="collapseFour">
                                                <span>
                                                    <i class="flaticon-plus-1 plus"></i>
                                                    <i class="flaticon-minus minus"></i>
                                                </span>
                                                Can I recharge data for someone else?
                                            </button>
                                        </h2>
                                        <div id="collapseFour" class="accordion-collapse collapse"
                                            aria-labelledby="headingFour" data-bs-parent="#accordionExample">
                                            <div class="accordion-body">
                                                <p>
                                                    Yes, you can recharge data for someone else using our platform. During the checkout process,
                                                    simply enter the recipient's phone number or account details, and the data plan will be applied
                                                    to their account.
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <div class="accordion-item">
                                        <h2 class="accordion-header" id="headingFive">
                                            <button class="accordion-button collapsed" type="button"
                                                data-bs-toggle="collapse" data-bs-target="#collapseFive"
                                                aria-expanded="false" aria-controls="collapseFive">
                                                <span>
                                                    <i class="flaticon-plus-1 plus"></i>
                                                    <i class="flaticon-minus minus"></i>
                                                </span>
                                                What happens if I recharge the wrong data plan or make an incorrect payment?
                                            </button>
                                        </h2>
                                        <div id="collapseFive" class="accordion-collapse collapse"
                                            aria-labelledby="headingFive" data-bs-parent="#accordionExample">
                                            <div class="accordion-body">
                                                <p>
                                                    If you accidentally recharge the wrong data plan or make an incorrect payment, please contact our
                                                    customer support team immediately. We will assist you in resolving the issue and ensuring that you
                                                    receive the correct data plan or a refund, if applicable.
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <!-- FAQ Section End -->

        </div>
        <!-- Content Wrapper End -->

        <!-- Testimonial Section Start -->
        <section id="testimonial" class="testimonial-wrap ptb-100 bg-cove">
            <div class="container">
                <div class="section-title style1 text-center mb-50">
                    <span class="text-white">TESTIMONIALS</span>
                    <h2 class="text-white">What People Say About Us</h2>
                </div>
                <div class="testimonial-slider-one owl-carousel">

                    <div class="testimonial-card style1">
                        <div class="client-info-wrap">
                            <div class="client-img">
                                <img src="{{ asset('img_danshuwasub/mavis-lab-logo.png') }}" alt="Mavis Lab logo">
                            </div>
                            <div class="client-info">
                                <h3>Chinedu A.</h3>
                            </div>
                        </div>
                        <p class="client-quote">
                            "I appreciate the competitive pricing offered on this platform.
                            The data plans are affordable, and sometimes there are special
                            promotions that make it even more cost-effective."
                        </p>
                        <ul class="ratings list-style">
                            <li><i class="flaticon-star-1"></i></li>
                            <li><i class="flaticon-star-1"></i></li>
                            <li><i class="flaticon-star-1"></i></li>
                            <li><i class="flaticon-star-1"></i></li>
                            <li><i class="flaticon-star-1"></i></li>
                        </ul>
                    </div>

                    <div class="testimonial-card style1">
                        <div class="client-info-wrap">
                            <div class="client-img">
                                <img src="{{ asset('img_danshuwasub/mavis-lab-logo.png') }}" alt="Mavis Lab logo">
                            </div>
                            <div class="client-info">
                                <h3>Funke O.</h3>
                            </div>
                        </div>
                        <p class="client-quote">
                            "The customer support team of this VTU data website is fantastic.
                            They are responsive, helpful, and quickly address any questions or
                            concerns I have regarding my transactions."
                        </p>
                        <ul class="ratings list-style">
                            <li><i class="flaticon-star-1"></i></li>
                            <li><i class="flaticon-star-1"></i></li>
                            <li><i class="flaticon-star-1"></i></li>
                            <li><i class="flaticon-star-1"></i></li>
                            <li><i class="flaticon-star-1"></i></li>
                        </ul>
                    </div>

                    <div class="testimonial-card style1">
                        <div class="client-info-wrap">
                            <div class="client-img">
                                <img src="{{ asset('img_danshuwasub/mavis-lab-logo.png') }}" alt="Mavis Lab logo">
                            </div>
                            <div class="client-info">
                                <h3>Musa Ibrahim</h3>
                            </div>
                        </div>
                        <p class="client-quote">
                            "This website has made a significant difference in my connectivity. I no
                            longer have to worry about running out of data because recharging is so
                            simple and accessible."
                        </p>
                        <ul class="ratings list-style">
                            <li><i class="flaticon-star-1"></i></li>
                            <li><i class="flaticon-star-1"></i></li>
                            <li><i class="flaticon-star-1"></i></li>
                            <li><i class="flaticon-star-1"></i></li>
                            <li><i class="flaticon-star-1"></i></li>
                        </ul>
                    </div>

                    <div class="testimonial-card style1">
                        <div class="client-info-wrap">
                            <div class="client-img">
                                <img src="{{ asset('img_danshuwasub/mavis-lab-logo.png') }}" alt="Mavis Lab logo">
                            </div>
                            <div class="client-info">
                                <h3>Esther B.</h3>
                            </div>
                        </div>
                        <p class="client-quote">
                            "The user interface of this website is intuitive and easy to navigate. It
                            provides a seamless experience from selecting a data plan to completing the
                            payment."
                        </p>
                        <ul class="ratings list-style">
                            <li><i class="flaticon-star-1"></i></li>
                            <li><i class="flaticon-star-1"></i></li>
                            <li><i class="flaticon-star-1"></i></li>
                            <li><i class="flaticon-star-1"></i></li>
                            <li><i class="flaticon-star-1"></i></li>
                        </ul>
                    </div>

                </div>
            </div>
        </section>
        <!-- Testimonial Section End -->

        <!-- Pricing Section Start -->
        <section class="pricing-area pt-100 pb-70" id="pricing">
            <div class="container">
                <div style="text-align: center" class="content-title style1 mb-25">
                    <span>OUR PRICING PLAN</span>
                    <h2>Affordable Data Plans And Prices</h2>
                </div><br><br>
                <div class="row">

                    <div class="col-md-6 col-lg-3 ftco-animate fadeInUp ftco-animated">
                        <div class="shadow-lg p-3 mb-5 bg-white rounded" style="background: linear-gradient(10deg, orange, gold)">
                            <div class="text-center">
                                <img src="{{ asset('img_danshuwasub/mtn.png') }}" style="height: 100px;">
                                <span class="excerpt d-block mt-3">MTN DATA</span>
                                <div class="pricing-text mb-3">
                                    <table class="table table-all">
                                        @foreach ($mtn as $mtns)
                                        <tr>
                                            <td style="color: rgb(5, 37, 78); font-size:16px; font-weight: bolder;">
                                                {{ $mtns->plan_name . $mtns->plan_size }}
                                            </td>
                                            <td style="color: rgb(5, 37, 78); font-size:16px; font-weight: bolder;">
                                                <i>&#8358;{{ $mtns->smart }}</i>
                                            </td>
                                            <td style="color: rgb(5, 37, 78); font-size:12px; font-weight: bolder;">
                                                <i>{{ $mtns->plan_day }}</i>
                                            </td>
                                        </tr>
                                        @endforeach
                                    </table>
                                </div>
                                <a href="{{ env('APP_URL') }}/dashboard/buydata" class="btn d-block px-2 py-3"
                                    style="background: white; color: #34346a !important; font-weight: bold;">Purchase now
                                </a>
                            </div>
                        </div>
                    </div>

                    <div class="col-md-6 col-lg-3 ftco-animate fadeInUp ftco-animated">
                        <div class="shadow-lg p-3 mb-5 bg-white rounded" style="background: linear-gradient(10deg, #f70202, #ff4747)">
                            <div class="text-center">
                                <img src="{{ asset('img_danshuwasub/airtel.png') }}" style="height: 100px;">
                                <span class="excerpt d-block mt-3">AIRTEL DATA</span>
                                <div class="pricing-text mb-3">
                                    <table class="table table-all">
                                        @foreach ($airtel as $airtels)
                                        <tr>
                                            <td style="color: rgb(5, 37, 78); font-size:16px; font-weight: bolder;">
                                                {{ $airtels->plan_name . $airtels->plan_size }}
                                            </td>
                                            <td style="color: rgb(5, 37, 78); font-size:16px; font-weight: bolder;">
                                                <i>&#8358;{{ $airtels->smart }}</i>
                                            </td>
                                            <td style="color: rgb(5, 37, 78); font-size:12px; font-weight: bolder;">
                                                <i>{{ $airtels->plan_day }}</i>
                                            </td>
                                        </tr>
                                        @endforeach
                                    </table>
                                </div>
                                <a href="{{ env('APP_URL') }}/dashboard/buydata" class="btn d-block px-2 py-3"
                                    style="background: white; color: #34346a !important; font-weight: bold;">Purchase now
                                </a>
                            </div>
                        </div>
                    </div>

                    <div class="col-md-6 col-lg-3 ftco-animate fadeInUp ftco-animated">
                        <div class="shadow-lg p-3 mb-5 bg-white rounded" style="background: linear-gradient(10deg, #33b309, #0fe633);">
                            <div class="text-center">
                                <img src="{{ asset('img_danshuwasub/glo.png') }}" style="height: 100px;">
                                <span class="excerpt d-block mt-3">GLO DATA</span>
                                <div class="pricing-text mb-3">
                                    <table class="table table-all">
                                        @foreach ($glo as $glos)
                                        <tr>
                                            <td style="color: rgb(5, 37, 78); font-size:16px; font-weight: bolder;">
                                                {{ $glos->plan_name . $glos->plan_size }}
                                            </td>
                                            <td style="color: rgb(5, 37, 78); font-size:16px; font-weight: bolder;">
                                                <i>&#8358;{{ $glos->smart }}</i>
                                            </td>
                                            <td style="color: rgb(5, 37, 78); font-size:12px; font-weight: bolder;">
                                                <i>{{ $glos->plan_day }}</i>
                                            </td>
                                        </tr>
                                        @endforeach
                                    </table>
                                </div>
                                <a href="{{ env('APP_URL') }}/dashboard/buydata" class="btn d-block px-2 py-3"
                                    style="background: white; color: #34346a !important; font-weight: bold;">Purchase now
                                </a>
                            </div>
                        </div>
                    </div>

                    <div class="col-md-6 col-lg-3 ftco-animate fadeInUp ftco-animated">
                        <div class="shadow-lg p-3 mb-5 bg-white rounded" style="background: linear-gradient(10deg, #006848, #b4c404);">
                            <div class="text-center">
                                <img src="{{ asset('img_danshuwasub/9mobile.png') }}" style="height: 100px;">
                                <span class="excerpt d-block mt-3">9MOBILE DATA</span>
                                <div class="pricing-text mb-3">
                                    <table class="table table-all">
                                        @foreach ($mobile as $mobiles)
                                        <tr>
                                            <td style="color: rgb(5, 37, 78); font-size:16px; font-weight: bolder;">
                                                {{ $mobiles->plan_name . $mobiles->plan_size }}
                                            </td>
                                            <td style="color: rgb(5, 37, 78); font-size:16px; font-weight: bolder;">
                                                <i>&#8358;{{ $mobiles->smart }}</i>
                                            </td>
                                            <td style="color: rgb(5, 37, 78); font-size:12px; font-weight: bolder;">
                                                <i>{{ $mobiles->plan_day }}</i>
                                            </td>
                                        </tr>
                                        @endforeach
                                    </table>
                                </div>
                                <a href="{{ env('APP_URL') }}/dashboard/buydata" class="btn d-block px-2 py-3"
                                    style="background: white; color: #34346a !important; font-weight: bold;">Purchase now
                                </a>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </section>
        <!-- Pricing Section End -->

        <!-- Contact Section Start -->
        <div id="contact" class="content-wrapper">

            <!-- Breadcrumb Start -->
            <div class="breadcrumb-wrap bg-f br-1">
                <div class="overlay bg-vulcan op-9"></div>
                <div class="container">
                    <div class="row">
                        <div class="col-xl-12">
                            <div class="breadcrumb-title">
                                <h2>Contact Us</h2>
                                <ul class="breadcrumb-menu list-style">
                                    <li><a href="#home">Home</a></li>
                                    <li>Contact</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <!-- Breadcrumb End -->

            <!-- Contact Us Section Start -->
            <section class="contact-us-wrap pb-100">
                <div class="container">
                    <div class="row contact-box-wrap justify-content-center pb-75">
                        <div class="col-xl-4 col-lg-6 col-md-6">
                            <div class="contact-item">
                                <span class="contact-icon">
                                    <i class="flaticon-pin"></i>
                                </span>
                                <div class="contact-info">
                                    <h3>Location</h3>
                                    <p>{{ $general->app_address }}</p>
                                </div>
                            </div>
                        </div>
                        <div class="col-xl-4 col-lg-6 col-md-6">
                            <div class="contact-item">
                                <span class="contact-icon">
                                    <i class="flaticon-email"></i>
                                </span>
                                <div class="contact-info">
                                    <h3>Email</h3>
                                    <a href="mailto:{{ $general->app_email }}">{{ $general->app_email }}</a>
                                </div>
                            </div>
                        </div>
                        <div class="col-xl-4 col-lg-6 col-md-6">
                            <div class="contact-item">
                                <span class="contact-icon">
                                    <i class="flaticon-call"></i>
                                </span>
                                <div class="contact-info">
                                    <h3>Phone</h3>
                                    <a href="tel:{{ $general->app_phone }}">{{ $general->app_phone }}</a>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="row gx-5">
                        <div class="col-xl-4 col-lg-5">
                            <div class="content-title contact-content style1 mb-30">
                                <span>GET IN TOUCH</span>
                                <h2>Write Us A Message</h2>
                                <p>
                                    We value your satisfaction and strive to provide exceptional
                                    support for all your data needs. Our dedicated team is here
                                    to assist you with any inquiries, feedback, or concerns you
                                    may have. There are several ways you can get in touch with us.
                                </p>
                            </div>
                            <ul class="social-profile list-style style1">
                                @if($facebook)
                                <li><a target="_blank" href="{{ $facebook }}"><i class="ri-facebook-fill"></i></a></li>
                                @endif
                                @if($instagram)
                                <li><a target="_blank" href="{{ $instagram }}"><i class="ri-instagram-fill"></i></a></li>
                                @endif
                                @if($tiktok)
                                <li><a target="_blank" href="{{ $tiktok }}"><i class="ri-tiktok-fill"></i></a></li>
                                @endif
                                @if($whatsapp)
                                <li><a target="_blank" href="https://wa.me/{{ preg_replace('/[^0-9]/', '', $whatsapp) }}"><i class="ri-whatsapp-fill"></i></a></li>
                                @endif
                            </ul>
                        </div>
                        <div class="col-xl-8 col-lg-7">
                            <div class="contact-form">
                                <form class="form-wrap" id="contactForm">
                                    <div class="row">
                                        <div class="col-md-6">
                                            <div class="form-group">
                                                <input type="text" name="name" placeholder="Your Full Name*" id="name"
                                                    required data-error="Please enter your name">
                                                <div class="help-block with-errors"></div>
                                            </div>
                                        </div>
                                        <div class="col-md-6">
                                            <div class="form-group">
                                                <input type="email" name="email" id="email" required
                                                    placeholder="Email Address*" data-error="Please enter your email">
                                                <div class="help-block with-errors"></div>
                                            </div>
                                        </div>
                                        <div class="col-md-6">
                                            <div class="form-group">
                                                <input type="text" name="phone_number" placeholder="Phone Number"
                                                    id="phone_number" required data-error="Please enter your phone number">
                                                <div class="help-block with-errors"></div>
                                            </div>
                                        </div>
                                        <div class="col-md-12">
                                            <div class="form-group v1">
                                                <textarea name="message" id="message" placeholder="Your Message..."
                                                    cols="30" rows="10" required
                                                    data-error="Please enter your message"></textarea>
                                                <div class="help-block with-errors"></div>
                                            </div>
                                        </div>
                                        <div class="col-md-12">
                                            <button type="submit" class="btn style2">Send Message</button>
                                            <div id="msgSubmit" class="h3 text-center hidden"></div>
                                            <div class="clearfix"></div>
                                        </div>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
            <!-- Contact Us Section End -->

        </div>
        <!-- Contact Section End -->

        <!-- Footer Section Start -->
        <footer class="footer-wrap style1 bg-cove">
            <img src="{{ asset('danshuwasub_assets/img/footer/footer-shape-1.png') }}" alt="Image" class="footer-shape-one">
            <img src="{{ asset('danshuwasub_assets/img/footer/footer-shape-2.png') }}" alt="Image" class="footer-shape-two">
            <div class="container">
                <div class="row pt-100 pb-75">
                    <div class="col-xl-4 col-lg-4 col-md-6 col-sm-6">
                        <div class="footer-widget">
                            <a href="{{ env('APP_URL') }}" class="footer-logo">
                                <img src="{{ asset('img_danshuwasub/logo.png') }}" style="height: 50px" alt="{{ $general->app_name }}">
                            </a>
                            <p class="comp-desc">
                                {{ $general->app_name }} | A technology platform that offers solutions to digital needs at best possible
                                price without compromising quality. data, airtime, electricity, cable, airtime to cash, all available for you.
                            </p>
                            <div class="social-link">
                                <h6>Follow Us:</h6>
                                <ul class="social-profile list-style style1">
                                    @if($facebook)
                                    <li><a target="_blank" href="{{ $facebook }}"><i class="ri-facebook-fill"></i></a></li>
                                    @endif
                                    @if($instagram)
                                    <li><a target="_blank" href="{{ $instagram }}"><i class="ri-instagram-fill"></i></a></li>
                                    @endif
                                    @if($tiktok)
                                    <li><a target="_blank" href="{{ $tiktok }}"><i class="ri-tiktok-fill"></i></a></li>
                                    @endif
                                    @if($whatsapp)
                                    <li><a target="_blank" href="https://wa.me/{{ preg_replace('/[^0-9]/', '', $whatsapp) }}"><i class="ri-whatsapp-fill"></i></a></li>
                                    @endif
                                </ul>
                            </div>
                        </div>
                    </div>
                    <div class="col-xl-3 col-lg-3 col-md-6 col-sm-6">
                        <div class="footer-widget">
                            <h3 class="footer-widget-title">Get In Touch</h3>
                            <ul class="contact-info list-style">
                                <li>
                                    <i class="flaticon-maps-and-flags"></i>
                                    <h6>Location</h6>
                                    <p>{{ $general->app_address }}</p>
                                </li>
                                <li>
                                    <i class="flaticon-email-2"></i>
                                    <h6>Email</h6>
                                    <a href="mailto:{{ $general->app_email }}">{{ $general->app_email }}</a>
                                </li>
                                <li>
                                    <i class="flaticon-call"></i>
                                    <h6>Phone</h6>
                                    <a href="tel:{{ $general->app_phone }}">{{ $general->app_phone }}</a>
                                </li>
                            </ul>
                        </div>
                    </div>
                    <div class="col-xl-2 col-lg-2 col-md-6 col-sm-6">
                        <div class="footer-widget">
                            <h3 class="footer-widget-title">Quick Links</h3>
                            <ul class="footer-menu list-style">
                                <li><a href="#about"><i class="ri-arrow-right-s-line"></i>About Us</a></li>
                                <li><a href="#service"><i class="ri-arrow-right-s-line"></i>Our Services</a></li>
                                <li><a href="#contact"><i class="ri-arrow-right-s-line"></i>Contact Us</a></li>
                                <li><a href="{{ env('APP_URL') }}/auth/login"><i class="ri-arrow-right-s-line"></i>Login</a></li>
                                <li><a href="{{ env('APP_URL') }}/auth/register"><i class="ri-arrow-right-s-line"></i>Register</a></li>
                            </ul>
                        </div>
                    </div>
                    <div class="col-xl-3 col-lg-3 col-md-6 col-sm-6 ps-xl-4">
                        <div class="footer-widget">
                            <h3 class="footer-widget-title">Subscribe</h3>
                            <p class="newsletter-text">Signup our newsletter to get update information &amp; promotion</p>
                            <form action="#" class="newsletter-form" id="subscribeForm">
                                <input type="email" id="subscribe_email" name="email" placeholder="{{ $general->app_email ?? 'yourmail@gmail.com' }}">
                                <button type="submit"><i class="flaticon-send"></i></button>
                                <div id="validator-newsletter" class="form-result mt-2"></div>
                            </form>
                        </div>
                    </div>
                </div>
                <div class="row">
                    <div class="col-md-12">
                        <p class="copyright-text">
                            <i class="ri-copyright-line"></i> {{ date('Y') }} <span>{{ $general->app_name }}</span> All Rights Reserved By
                            <a href="https://wa.me/+2348061763869" target="_blank">Mavislab Limited</a>
                        </p>
                    </div>
                </div>
            </div>
        </footer>
        <!-- Footer Section End -->

    </div>
    <!-- Page Wrapper End -->

    <!-- Back-to-top button -->
    <a href="javascript:void(0)" class="back-to-top bounce"><i class="ri-arrow-up-s-line"></i></a>

    <!-- Link of JS files -->
    <script src="{{ asset('danshuwasub_assets/js/jquery.min.js') }}"></script>
    <script src="{{ asset('danshuwasub_assets/js/bootstrap.bundle.min.js') }}"></script>
    <script src="{{ asset('danshuwasub_assets/js/form-validator.min.js') }}"></script>
    <script src="{{ asset('danshuwasub_assets/js/contact-form-script.js') }}"></script>
    <script src="{{ asset('danshuwasub_assets/js/aos.js') }}"></script>
    <script src="{{ asset('danshuwasub_assets/js/owl.carousel.min.js') }}"></script>
    <script src="{{ asset('danshuwasub_assets/js/jquery-magnific-popup.js') }}"></script>
    <script src="{{ asset('danshuwasub_assets/js/fancybox.js') }}"></script>
    <script src="{{ asset('danshuwasub_assets/js/odometer.min.js') }}"></script>
    <script src="{{ asset('danshuwasub_assets/js/progressbar.min.js') }}"></script>
    <script src="{{ asset('danshuwasub_assets/js/jquery.appear.js') }}"></script>
    <script src="{{ asset('danshuwasub_assets/js/tweenmax.min.js') }}"></script>
    <script src="{{ asset('danshuwasub_assets/js/main.js') }}"></script>

    <!-- Contact & Subscribe Form AJAX Handler -->
    <script>
        $(document).ready(function () {

            $("#contactForm").validator().on("submit", function (event) {
                if (event.isDefaultPrevented()) {
                    submitMSG(false, "Did you fill in the form properly?");
                } else {
                    event.preventDefault();
                    submitContactForm();
                }
            });

            function submitContactForm() {
                var name = $("#name").val();
                var email = $("#email").val();
                var phone_number = $("#phone_number").val();
                var message = $("#message").val();
                var submitBtn = $("#contactForm").find('button[type="submit"]');
                var originalText = submitBtn.html();
                submitBtn.prop('disabled', true).html('Sending...');

                $.ajaxSetup({ headers: { 'X-CSRF-TOKEN': $('meta[name="csrf-token"]').attr('content') } });

                $.ajax({
                    type: "POST",
                    url: '{{ url("/form-submit") }}',
                    data: { name: name, email: email, phone_number: phone_number, message: message },
                    success: function (response) {
                        if (response.status === 'success') {
                            $("#contactForm")[0].reset();
                            submitMSG(true, response.message);
                        } else {
                            submitMSG(false, response.message || 'Something went wrong. Please try again.');
                        }
                        submitBtn.prop('disabled', false).html(originalText);
                    },
                    error: function (xhr) {
                        var errorMsg = xhr.responseJSON && xhr.responseJSON.message ? xhr.responseJSON.message : 'Something went wrong. Please try again.';
                        submitMSG(false, errorMsg);
                        submitBtn.prop('disabled', false).html(originalText);
                    }
                });
            }

            function submitMSG(valid, msg) {
                var msgClasses = valid ? "h4 tada animated text-success" : "h4 text-danger";
                $("#msgSubmit").removeClass().addClass(msgClasses).text(msg);
            }

            $('#subscribeForm').on('submit', function (e) {
                e.preventDefault();
                var email = $('#subscribe_email').val();
                var formResult = $('#validator-newsletter');
                if (!email) {
                    formResult.html('<div class="alert alert-danger">Please enter your email address.</div>');
                    return;
                }
                var submitBtn = $(this).find('button[type="submit"]');
                var originalText = submitBtn.html();
                submitBtn.prop('disabled', true).html('...');

                $.ajaxSetup({ headers: { 'X-CSRF-TOKEN': $('meta[name="csrf-token"]').attr('content') } });

                $.ajax({
                    url: '{{ url("/form-submit") }}',
                    type: 'POST',
                    data: { email: email },
                    success: function (response) {
                        if (response.status === 'success') {
                            formResult.html('<div class="alert alert-success">' + response.message + '</div>');
                            $('#subscribe_email').val('');
                        } else {
                            formResult.html('<div class="alert alert-danger">' + (response.message || 'Something went wrong.') + '</div>');
                        }
                        submitBtn.prop('disabled', false).html(originalText);
                    },
                    error: function (xhr) {
                        var errorMsg = xhr.responseJSON && xhr.responseJSON.message ? xhr.responseJSON.message : 'Something went wrong.';
                        formResult.html('<div class="alert alert-danger">' + errorMsg + '</div>');
                        submitBtn.prop('disabled', false).html(originalText);
                    }
                });
            });

        });
    </script>

</body>

</html>
