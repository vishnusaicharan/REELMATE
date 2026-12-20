import { EventCategory, PaymentSettings, Booking, HeroCoverSettings, CreatorApplication, BrandPromotion } from '../types';

export const INITIAL_CATEGORIES: EventCategory[] = [
  {
    id: 'marriage',
    name: 'Marriage Events',
    slug: 'marriage-events',
    tagline: 'Emotional Haldi, Sangeet, Varmala & Reception cinematic 4K vertical reels',
    description: 'Capture tears, laughter, and high-energy dance performances — shot on iPhone or Android Flagship. Color graded with trending audio and delivered before your event ends.',
    coverImage: '/src/assets/images/marriage_reel_event_1791705584070.jpg',
    iconName: 'HeartHandshake',
    basePrice: 11999,
    packages: [
      {
        id: 'pkg-marriage-basic',
        name: 'Haldi & Mehendi Spotlight',
        price: 8999,
        reelsCount: 2,
        durationHours: 3,
        turnaroundHours: 24,
        features: [
          '2 High-Energy Edited Reels (4K 60fps)',
          'Shot on iPhone · Android Flagship option available',
          'Professional creators shoot, edit & deliver before your event ends',
          'Instant transfer of raw favorite clips',
          'Ready to post before you leave the venue'
        ]
      },
      {
        id: 'pkg-marriage-pro',
        name: 'Wedding & Varmala Signature',
        price: 14999,
        reelsCount: 4,
        durationHours: 6,
        turnaroundHours: 18,
        popular: true,
        features: [
          '4 Cinematic Masterpiece Reels (Varmala, Pheras, Emotions)',
          'Shot on iPhone · Android Flagship option available',
          'Professional creators shoot, edit & deliver reels before your event ends',
          'Live teaser reel ready during your celebration',
          'All Raw 4K B-Roll footage in cloud drive',
          'Direct Instagram Collab & Tags'
        ]
      },
      {
        id: 'pkg-marriage-grand',
        name: 'Full Day Royal Storyteller',
        price: 24999,
        reelsCount: 7,
        durationHours: 10,
        turnaroundHours: 12,
        features: [
          '7 Ultra-Cinematic Reels covering entire wedding story',
          'Dual creator setup (Shot on iPhone & Android Flagship)',
          'Deliver reels before your event ends for instant sharing',
          'Dedicated creator attached to bride & groom',
          'Raw footage archive + Story clips',
          'Custom font and aesthetic color grading'
        ]
      }
    ]
  },
  {
    id: 'car-bike-delivery',
    name: 'Car & Bike Delivery',
    slug: 'car-bike-delivery',
    tagline: 'Showroom reveal ceremony, key handover & high-octane exhaust sound reels',
    description: 'Turn your dream vehicle delivery into an unforgettable cinematic reveal. From the silk cover unveil and ribbon cutting to the first drive with engine rumble audio.',
    coverImage: '/src/assets/images/vehicle_delivery_event_1791705596887.jpg',
    iconName: 'Car',
    basePrice: 5999,
    packages: [
      {
        id: 'pkg-delivery-essential',
        name: 'Showroom Reveal Quick-Cut',
        price: 4999,
        reelsCount: 1,
        durationHours: 1.5,
        turnaroundHours: 12,
        features: [
          '1 Fast-Paced Viral Reveal Reel (30-45 sec)',
          'Silk Cover Drop & Key Handover focus',
          'Crisp Exhaust sound with wireless audio mic',
          'Delivered before your showroom delivery event ends',
          '100% Raw camera roll clips delivered'
        ]
      },
      {
        id: 'pkg-delivery-cinema',
        name: 'Supercar & Superbike Cinema',
        price: 7999,
        reelsCount: 3,
        durationHours: 3,
        turnaroundHours: 12,
        popular: true,
        features: [
          '3 Stylized Reels: Unveil, Walkaround & First Drive',
          'Dynamic Rolling shots & low-angle wheel motion',
          'Crisp Cold-Start & revving engine sound design',
          'Speed-ramping & beat-synced editing',
          'Reels delivered before your event ends'
        ]
      },
      {
        id: 'pkg-delivery-epic',
        name: 'Sunset Cruise & Delivery Docu',
        price: 11999,
        reelsCount: 5,
        durationHours: 5,
        turnaroundHours: 8,
        features: [
          '5 Comprehensive Reels: Delivery + Golden Hour City Cruise',
          'Interior ambient cockpit details & ambient lighting',
          'Pro-grade color grading for paint finish gloss',
          'Deliver reels before your event ends',
          'Instagram Collaborative Post setup'
        ]
      }
    ]
  },
  {
    id: 'parties-nightlife',
    name: 'Birthdays & Nightlife',
    slug: 'birthdays-nightlife',
    tagline: 'Sparkler celebrations, club nights, DJ drops and milestone birthdays',
    description: 'High-energy vertical reels that make your party look legendary. Shot with dynamic camera motion, RGB pocket rim lights, and bass-heavy audio sync.',
    coverImage: '/src/assets/images/party_event_reel_1791705607944.jpg',
    iconName: 'PartyPopper',
    basePrice: 6999,
    packages: [
      {
        id: 'pkg-party-vibe',
        name: 'Party Highlight Reel',
        price: 5499,
        reelsCount: 2,
        durationHours: 2.5,
        turnaroundHours: 24,
        features: [
          '2 Viral Vertical Reels with music beat sync',
          'Cake Cutting, Sparkler blast & Toast moments',
          'Pocket RGB LED lighting for dim venues',
          'Deliver reels before your event ends'
        ]
      },
      {
        id: 'pkg-party-afterdark',
        name: 'VIP Club & DJ Special',
        price: 8999,
        reelsCount: 4,
        durationHours: 4,
        turnaroundHours: 12,
        popular: true,
        features: [
          '4 High-Octane Reels with hype transitions',
          'Crowd reactions, DJ booth & Champagne spray',
          'Wireless audio recorder for clean music track mix',
          'Deliver reels before your event ends for instant stories'
        ]
      }
    ]
  },
  {
    id: 'brand-promotion',
    name: 'Brand Promotion',
    slug: 'brand-promotion',
    tagline: 'Customizable commercial reels, product launches, store walkthroughs & UGC ad campaigns',
    description: 'Flexible scope and custom budget built around your brand goals. Shoot on-site or ship products to our creators for scroll-stopping 4K vertical ads, founder stories, and Instagram collab campaigns.',
    coverImage: '/src/assets/images/hero_reel_creator_1791705571989.jpg',
    iconName: 'Megaphone',
    basePrice: 9999,
    isCustom: true,
    packages: [
      {
        id: 'pkg-brand-launch',
        name: 'Product Launch & UGC Pack',
        price: 9999,
        reelsCount: 2,
        durationHours: 3,
        turnaroundHours: 24,
        features: [
          '2 Scroll-Stopping Product / Ad Reels (9:16 4K)',
          'Hook-focused scripting & trend-matched audio',
          'Full commercial usage rights for Instagram & ads',
          'Raw vertical clips included for ad variations'
        ]
      },
      {
        id: 'pkg-brand-campaign',
        name: 'Full Brand Showcase Campaign',
        price: 19999,
        reelsCount: 5,
        durationHours: 6,
        turnaroundHours: 24,
        popular: true,
        features: [
          '5 Customized Reels (Launch, Behind-the-Scenes, UGC)',
          'Store / Café / Showroom walkthrough cinematography',
          'Wireless mic founder voiceover & crisp product foley',
          '2 revision rounds + raw ProRes archive'
        ]
      }
    ]
  }
];

export const INITIAL_PAYMENT_SETTINGS: PaymentSettings = {
  upiId: 'reelmate.pay@okhdfcbank',
  payeeName: 'Reelmate Creator Studio',
  qrCodeType: 'dynamic',
  paymentNote: 'Scan the QR code via GPay, PhonePe, Paytm, or BHIM. Pay the full amount to confirm your creator date & slot.',
  supportPhone: '+91 98765 43210',
  currencySymbol: '₹',
  adminPin: '2026',
  hideAdminButtonFromPublic: true,
};

export const INITIAL_BOOKINGS: Booking[] = [
  {
    id: 'REEL-84192',
    categoryId: 'marriage',
    categoryName: 'Marriage Events',
    packageId: 'pkg-marriage-pro',
    packageName: 'Wedding & Varmala Signature',
    eventDate: '2026-11-04',
    startTime: '17:30',
    durationHours: 6,
    clientName: 'Rohan & Ananya Sharma',
    clientPhone: '+91 98450 11223',
    clientEmail: 'rohan.sharma@example.com',
    instagramHandle: '@ananya_and_rohan',
    venueLocation: 'The Grand Leela Palace, Bengaluru',
    musicAestheticVibe: 'Bollywood Acoustic & Soft Cinematic Slow-mo',
    specialInstructions: 'Focus on bride entry with floral umbrella and grand varmala fireworks.',
    totalPrice: 14999,
    amountPaid: 14999,
    paymentMode: 'FULL',
    paymentStatus: 'VERIFIED',
    transactionId: 'UPI-HDFC-9923847192',
    createdAt: '2026-10-10T14:20:00.000Z',
    deliverablesStatus: 'NOT_STARTED'
  },
  {
    id: 'REEL-93821',
    categoryId: 'car-bike-delivery',
    categoryName: 'Car & Bike Delivery',
    packageId: 'pkg-delivery-cinema',
    packageName: 'Supercar & Superbike Cinema',
    eventDate: '2026-10-18',
    startTime: '11:00',
    durationHours: 3,
    clientName: 'Vikramaditya Roy',
    clientPhone: '+91 99100 44556',
    clientEmail: 'vikram.roy@example.com',
    instagramHandle: '@vikram_speed',
    venueLocation: 'Ducati Showroom, Indiranagar',
    musicAestheticVibe: 'Fast Speed-ramping & Heavy Synthwave',
    specialInstructions: 'Capture first cold start revving and satin red cover reveal.',
    totalPrice: 7999,
    amountPaid: 7999,
    paymentMode: 'FULL',
    paymentStatus: 'PENDING_VERIFICATION',
    transactionId: 'UTR429188402918',
    createdAt: '2026-10-11T00:15:00.000Z',
    deliverablesStatus: 'NOT_STARTED'
  }
];

export const INITIAL_HERO_SETTINGS: HeroCoverSettings = {
  coverImage: '/src/assets/images/hero_reel_creator_1791705571989.jpg',
  badgeText: 'Deliver Reels Before Your Event Ends',
  headline: 'Book Professional Reel Creators for Marriage & Delivery Events',
  subheadline: 'Don’t let your wedding emotions or showroom car and bike delivery vanish into boring traditional edits. Shot on iPhone — plus Android Flagship creators available separately. Professional creators shoot, edit, and deliver reels before your event ends.',
  primaryCtaText: 'Select Event & Book Date',
  secondaryCtaText: 'Instant UPI & QR Full Payment',
  cameraSpecBadge: 'Shot on iPhone  |  Android Flagship  ·  Shoot, Edit & Deliver',
  statEventsCount: '500+ Events Filmed',
  statRating: '4.9 / 5.0 Rating',
  statTurnaround: 'Reels Delivered Before Your Event Ends',
};

export const INITIAL_BRAND_PROMOTIONS: BrandPromotion[] = [
  {
    id: 'BRAND-4012',
    brandName: 'Velvet Roast Coffee',
    contactName: 'Meera Nair',
    contactPhone: '+91 98201 77665',
    contactEmail: 'meera@velvetroast.in',
    instagramOrWebsite: '@velvetroast.in',
    campaignTitle: 'New Cold Brew Can Launch Reels',
    selectedWork: ['Product Launch Reel', 'Unboxing & Hook Video', 'Paid Ad Usage Rights', 'Raw Footage Handover'],
    customWorkDescription: 'Need 4 punchy 15-30s pour-shot reels with crisp ASMR sound design for Instagram Ads and our café launch page.',
    reelsCount: 4,
    shootLocation: 'Koramangala Flagship Café, Bengaluru',
    remoteShipping: false,
    preferredDate: '2026-12-28',
    customPaymentAmount: 18500,
    paymentAction: 'PAY_FULL_NOW',
    paymentStatus: 'PENDING_VERIFICATION',
    transactionId: 'UTR772910448120',
    workStatus: 'NEW',
    adminNotes: '',
    createdAt: '2026-12-18T11:30:00.000Z'
  }
];

export const INITIAL_CREATOR_APPLICATIONS: CreatorApplication[] = [
  {
    id: 'CREATOR-APP-9102',
    fullName: 'Arjun Verma',
    phone: '+91 98112 33445',
    email: 'arjun.shoots@gmail.com',
    city: 'Bengaluru / Indiranagar',
    instagramHandle: '@arjun.cinematics',
    portfolioUrl: 'https://instagram.com/arjun.cinematics',
    phoneModel: 'iPhone (Pro Series)',
    phoneStorage: '512GB',
    secondaryPhone: 'Android Flagship (256GB Backup)',
    allPhonesList: ['iPhone (Pro Series)', 'Android Flagship'],
    shootsProResLog: true,
    editingWorkflow: 'DaVinci Resolve & CapCut Pro · Deliver before event ends',
    micModel: 'Dual Wireless Lavalier Mic',
    lightingAndAccessories: 'Compact RGB light, Variable ND filters',
    phonePhotoUrl: '/src/assets/images/hero_reel_creator_1791705571989.jpg',
    gearPhotoUrl: '/src/assets/images/hero_reel_creator_1791705571989.jpg',
    eventExperience: ['Marriage & Haldi', 'Car & Bike Delivery'],
    expectedRatePerShoot: 5500,
    yearsOfExperience: '2+ years mobile cinematography',
    bioNotes: 'Experienced in slow-motion varmala shots, speed-ramping supercar unveilings, and delivering reels before your event ends.',
    status: 'APPROVED',
    appliedAt: '2026-10-09T10:00:00.000Z'
  },
  {
    id: 'CREATOR-APP-9241',
    fullName: 'Sneha Kulkarni',
    phone: '+91 99203 88123',
    email: 'sneha.reels@gmail.com',
    city: 'Mumbai / Bandra',
    instagramHandle: '@sneha.visuals',
    portfolioUrl: 'https://instagram.com/sneha.visuals',
    phoneModel: 'Android Flagship (Ultra / Pro Series)',
    phoneStorage: '256GB',
    secondaryPhone: 'iPhone Backup (Dual Angle)',
    allPhonesList: ['Android Flagship (Ultra / Pro Series)', 'iPhone (Standard / Pro)'],
    shootsProResLog: true,
    editingWorkflow: 'VN Pro & DaVinci Resolve · Deliver before event ends',
    micModel: 'Wireless Clip-On Mic with Windscreen',
    lightingAndAccessories: 'Compact Pocket LED, clip-on lens kit',
    phonePhotoUrl: '/src/assets/images/marriage_reel_event_1791705584070.jpg',
    gearPhotoUrl: '/src/assets/images/marriage_reel_event_1791705584070.jpg',
    eventExperience: ['Marriage & Haldi', 'Birthdays & Nightlife'],
    expectedRatePerShoot: 6000,
    yearsOfExperience: '3 years freelance wedding filmmaker',
    bioNotes: 'Specializes in aesthetic couple portraits, emotional family moments, and polished color grading.',
    status: 'PENDING',
    appliedAt: '2026-10-11T02:30:00.000Z'
  }
];
