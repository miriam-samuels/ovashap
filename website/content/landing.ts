import { EXTERNAL, SECTIONS, anchor } from "@/constants/routes";

export const site = {
  name: "Ovashap",
  title: "Ovashap · Move money between Naira, Rand and crypto",
  description:
    "Send money between Nigeria and South Africa, turn crypto into cash and get paid to any bank in minutes, at a rate you see before you confirm.",
} as const;

export const nav = {
  links: [
    { label: "Product", href: anchor(SECTIONS.problem) },
    { label: "Features", href: anchor(SECTIONS.features) },
    { label: "Customers", href: anchor(SECTIONS.customers) },
    { label: "Merchants", href: anchor(SECTIONS.merchants) },
    { label: "Reviews", href: anchor(SECTIONS.reviews) },
    { label: "FAQ", href: anchor(SECTIONS.faq) },
  ],
  forMerchants: { label: "For merchants", href: anchor(SECTIONS.merchants) },
  getTheApp: { label: "Get the app", href: anchor(SECTIONS.customers) },
  openMenu: "Open menu",
  closeMenu: "Close menu",
  menuTitle: "Menu",
  home: "Ovashap home",
} as const;

export const stores = {
  appStore: { overline: "Download on the", name: "App Store", href: EXTERNAL.appStore },
  playStore: { overline: "GET IT ON", name: "Google Play", href: EXTERNAL.playStore },
} as const;

export const hero = {
  badge: "New",
  eyebrow: "Naira, Rand and crypto in one place",
  title: "Move money between Naira, Rand and crypto. Fast.",
  lead: "Send money between Nigeria and South Africa, turn crypto into cash and get paid to any bank in minutes, at a rate you see before you confirm.",
  merchantPrompt: "Running an exchange or OTC desk?",
  merchantLink: { label: "Start selling with your brand", href: EXTERNAL.merchantSignUp },
  dashboardUrl: "Ovashap for Merchants · Dashboard",
  dashboardAlt: "The Ovashap for Merchants dashboard showing crypto sold, payouts and sales by coin",
  phoneAlt: "The Ovashap app home screen with a naira balance and recent activity",
  coins: "4 coins supported",
  payout: { title: "Payout sent to GTBank", amount: "₦759,500.00", note: "Arrived in 3 min" },
  rateLocked: { title: "Rate locked", value: "1 USDT = ₦1,519.00" },
} as const;

export const trust = {
  caption: "Built for money that moves between Nigeria, South Africa and crypto",
  points: [
    { icon: "bank", label: "NGN & ZAR bank payouts" },
    { icon: "coins", label: "USDT · BTC · ETH · USDC" },
    { icon: "lightning", label: "Payouts in minutes" },
    { icon: "eye", label: "Rate shown before you pay" },
    { icon: "shield", label: "PIN on every transfer" },
  ],
} as const;

export const problem = {
  eyebrow: "The problem",
  title: "Moving money across Africa is still slow, risky and expensive.",
  lead: "Whether you’re paying family in Johannesburg, cashing out USDT in Lagos or running an exchange, the old way costs you time, money and trust.",
  pains: [
    {
      tone: "ember",
      icon: "clock",
      title: "Transfers take days",
      body: "Sending between Nigeria and South Africa means waiting days, with fees hidden inside a bad rate.",
      stat: "Days",
      statNote: "not minutes",
    },
    {
      tone: "amber",
      icon: "users",
      title: "Crypto cash-outs feel risky",
      body: "P2P trades mean chasing strangers, unclear rates and payments that sometimes never arrive.",
      stat: "Unclear",
      statNote: "rates and no recourse",
    },
    {
      tone: "primary",
      icon: "storefront",
      title: "No rails for businesses",
      body: "Exchanges and OTC desks that want to offer crypto-to-cash have to build wallets, payouts and support from scratch.",
      stat: "Months",
      statNote: "to build in-house",
    },
  ],
} as const;

export const solution = {
  eyebrow: "The Ovashap way",
  title: "One simple rail from crypto and cash to any bank.",
  lead: "Ovashap holds the money, shows you the rate and pays out locally. You see exactly what arrives before you confirm.",
  steps: [
    {
      step: "Step 1",
      title: "Add money",
      body: "Deposit naira or rand from your bank, or send USDT, BTC, ETH or USDC to your wallet.",
    },
    {
      step: "Step 2",
      title: "See your rate",
      body: "Your quote shows exactly what you’ll receive. It holds until the rate changes, with no countdown pressure.",
    },
    {
      step: "Step 3",
      title: "Get paid locally",
      body: "Money lands in any bank in Nigeria or South Africa, usually within minutes. Track every step live.",
    },
  ],
  wallet: [
    { coin: "USDT", name: "Tether", balance: "1,250.00 USDT" },
    { coin: "BTC", name: "Bitcoin", balance: "0.0215 BTC" },
    { coin: "ETH", name: "Ethereum", balance: "0.4120 ETH" },
  ],
  quote: { label: "You get", amount: "₦759,500.00", note: "for 500.00 USDT", rate: "1 USDT = ₦1,519.00 · No timer" },
  timeline: [
    { label: "Sale confirmed", time: "10:42" },
    { label: "Payout sent to GTBank", time: "10:43" },
    { label: "₦759,500.00 received", time: "10:45" },
  ],
  stats: [
    { value: "Minutes", label: "not days, for most payouts" },
    { value: "2 + 4", label: "currencies and coins" },
    { value: "No hidden", label: "fees inside the rate" },
    { value: "Per transfer", label: "support chat when you need it" },
  ],
} as const;

export const calculator = {
  eyebrow: "Rate calculator",
  title: "See exactly what you’ll get before you sell.",
  lead: "Pick a coin, enter an amount and choose naira or rand. The payout updates instantly at today’s live rate.",
  points: [
    { icon: "lightning", label: "Live rates for USDT, BTC, ETH and USDC" },
    { icon: "eye", label: "The amount you see is the amount you get" },
    { icon: "lock", label: "No fees on the sale and no countdown timer" },
  ],
  sell: "You sell",
  amountLabel: "Amount to sell",
  payoutLabel: "Get paid in",
  youGet: "You get",
  live: "Live rate",
  rate: "Rate",
  fee: "Fee",
  noFee: "No fee",
  paidTo: "Paid to",
  cta: (coin: string) => `Sell ${coin} in the app`,
  footnote: "Rates refresh live. The final amount is confirmed in the app before you sell.",
} as const;

export const products = {
  eyebrow: "Two ways to use Ovashap",
  title: "One platform. Pick the Ovashap that fits you.",
  lead: "Use the app to send and cash out yourself, or put Ovashap behind your own brand and serve your customers.",
  customers: {
    tag: "Ovashap for Customers",
    title: "The app for sending, converting and cashing out.",
    body: "Formerly Gofapay. Hold naira, rand and crypto in one wallet and move it in a few taps.",
    bullets: [
      "Send money between Nigeria and South Africa",
      "Turn USDT, BTC, ETH and USDC into cash",
      "See the exact rate before you confirm",
      "Track every transfer live",
    ],
    phoneAlt: "Sending ₦216,000.00 from naira to a rand account in the Ovashap app",
    sent: { title: "Sent to Thabo Nkosi", amount: "R 2,520.40" },
  },
  merchants: {
    tag: "Ovashap for Merchants",
    title: "Your own branded crypto-to-cash storefront.",
    body: "Give your customers a storefront under your name and domain. Ovashap runs the wallets, rates and payouts in the background.",
    bullets: [
      "Launch under your brand and domain",
      "Set your margin on top of our rate",
      "NGN and ZAR payouts for your customers",
      "Dashboard for sales, earnings and chats",
    ],
    primary: { label: "Become a merchant", href: EXTERNAL.merchantSignUp },
    secondary: { label: "Talk to sales", href: EXTERNAL.sales },
    browserUrl: "Ovashap for Merchants · Earnings",
    browserAlt: "The merchant earnings page with naira and rand balances and earnings over time",
  },
} as const;

export const features = {
  eyebrow: "Features",
  title: "Everything you need to move money with confidence.",
  lead: "Built for people sending and cashing out, and for the businesses that serve them.",
  audience: {
    both: "Customers & merchants",
    customers: "Customers",
    merchants: "Merchants",
  },
  rates: {
    title: "Clear rates, no timers",
    body: "Every quote shows exactly what you’ll receive. It holds until the rate changes, so you’re never rushed by a countdown.",
    quotes: [
      { coin: "USDT", label: "1 USDT", value: "₦1,519.00" },
      { coin: "USDC", label: "1 USDC", value: "₦1,517.00" },
      { coin: "BTC", label: "1 BTC", value: "₦137,410,000.00" },
    ],
  },
  payouts: {
    title: "Bank payouts in minutes",
    body: "Paid straight to any bank in Nigeria or South Africa, with every step tracked live.",
    rows: [
      { bank: "GTBank ••4821", amount: "₦759,500.00" },
      { bank: "FNB ••9027", amount: "R 4,520.00" },
    ],
    note: "Paid in 3 min · Paid in 4 min",
  },
  wallet: {
    title: "One wallet, six currencies",
    body: "Hold naira, rand, USDT, BTC, ETH and USDC side by side.",
  },
  pin: {
    title: "PIN on every money move",
    body: "Every transfer, sale and withdrawal is confirmed with your 4-digit PIN.",
    prompt: "Enter your PIN to confirm",
  },
  help: {
    title: "Help on every transaction",
    body: "Chat with support right from the transfer you need help with.",
    question: "My payout hasn’t arrived yet.",
    answer: "Checking with the bank now 👍",
  },
  brand: {
    title: "Your brand, your margin",
    body: "Run a storefront under your own name and domain, and set your margin on top of the Ovashap rate.",
    sell: "Sell",
    storefronts: [
      { initial: "A", name: "Ade Exchange", tone: "forest" },
      { initial: "K", name: "Kobo Swap", tone: "ember" },
      { initial: "Z", name: "Zuri Pay", tone: "primary" },
    ],
  },
  earnings: {
    title: "Live sales and earnings",
    body: "See every sale, payout and the margin you earned, per currency, in one dashboard.",
    label: "Earned this week",
    amount: "₦1,284,600.00",
    change: "+18%",
  },
} as const;

export const howItWorks = {
  eyebrow: "How it works",
  title: "Up and running in three steps.",
  tabs: [
    {
      value: "customers",
      label: "For customers",
      steps: [
        { icon: "phone", title: "Download the app", body: "Get Ovashap on the App Store or Google Play and create your account in minutes." },
        { icon: "wallet", title: "Add money", body: "Deposit naira or rand from your bank, or send crypto to your wallet address." },
        { icon: "bank", title: "Send or cash out", body: "Pay any bank in Nigeria or South Africa at the rate you see on screen." },
      ],
    },
    {
      value: "merchants",
      label: "For merchants",
      steps: [
        { icon: "storefront", title: "Apply as a merchant", body: "Sign up with your business details and get verified by the Ovashap team." },
        { icon: "brush", title: "Brand your storefront", body: "Add your logo, colours and domain, then set your margin on top of our rate." },
        { icon: "chart", title: "Start selling", body: "Your customers sell crypto to you and get paid out in naira or rand, while you track every sale." },
      ],
    },
  ],
} as const;

export const getTheApp = {
  eyebrow: "Ovashap for customers",
  title: "Ovashap in your pocket.",
  lead: "Send, convert and track every transfer from your phone. Free to download on iOS and Android.",
  qrTitle: "On a computer?",
  qrBody: "Scan to download the app",
  convertAlt: "Converting naira to rand at a live quote in the Ovashap app",
  homeAlt: "The Ovashap app home screen with balances and recent activity",
} as const;

export const reviews = {
  eyebrow: "Reviews",
  title: "Trusted by people and the businesses that serve them.",
  ratings: [
    { store: "appStore", score: "4.8", label: "App Store" },
    { store: "playStore", score: "4.7", label: "Google Play" },
  ],
  starsLabel: "Rated 5 out of 5",
  roles: { customer: "Customer", merchant: "Merchant" },
  columns: [
    [
      {
        quote: "I pay my sister’s school fees in Cape Town every month. With Ovashap it lands the same day and I can see the exact rand amount before I send.",
        name: "Ngozi A.",
        detail: "Lagos",
        initials: "NA",
        tone: "rose",
        role: "customer",
      },
      {
        quote: "Finally a cash-out that doesn’t involve chasing a P2P seller. USDT in, naira in my GTBank in minutes.",
        name: "Tunde O.",
        detail: "Abuja",
        initials: "TO",
        tone: "secondary",
        role: "customer",
      },
    ],
    [
      {
        quote: "We launched our own storefront in a week. Our customers see our brand, we set our margin, and payouts just work.",
        name: "Amaka E.",
        detail: "Ade Exchange",
        initials: "AE",
        tone: "primary",
        role: "merchant",
      },
      {
        quote: "The earnings dashboard shows exactly what we made on every sale. No more spreadsheets at the end of the month.",
        name: "Kwame B.",
        detail: "Kobo Swap",
        initials: "KB",
        tone: "amber",
        role: "merchant",
      },
    ],
    [
      {
        quote: "Rates are clear and there’s no timer pressure. If the rate moves, it just asks me to confirm the new quote.",
        name: "Lerato M.",
        detail: "Johannesburg",
        initials: "LM",
        tone: "azure",
        role: "customer",
      },
      {
        quote: "Support chat on the actual transfer is brilliant. They could see my payout and sorted it in minutes.",
        name: "Sipho D.",
        detail: "Durban",
        initials: "SD",
        tone: "neutral",
        role: "customer",
      },
    ],
  ],
} as const;

export const faq = {
  eyebrow: "FAQ",
  title: "Questions, answered.",
  lead: "Can’t find what you need? Our team replies fast.",
  contact: { label: "Contact support", href: EXTERNAL.support },
  items: [
    {
      question: "How much does it cost to send money?",
      answer: "There are no hidden fees. The rate you see before you confirm is exactly what you get, including what your recipient receives.",
    },
    {
      question: "How long do payouts take?",
      answer: "Most payouts land in the recipient’s bank within minutes. You can track every step live in the app, from confirmation to arrival.",
    },
    {
      question: "Which countries and currencies do you support?",
      answer: "You can hold and send Nigerian naira (NGN) and South African rand (ZAR), with payouts to any bank in Nigeria or South Africa.",
    },
    {
      question: "Which coins can I cash out?",
      answer: "You can sell USDT, BTC, ETH and USDC and get paid in naira or rand at the live rate shown before you confirm.",
    },
    {
      question: "Is my money safe with Ovashap?",
      answer: "Every transfer, sale and withdrawal is confirmed with your 4-digit PIN, and you can chat with support from any transaction.",
    },
    {
      question: "How do merchants earn with Ovashap?",
      answer: "Merchants set a margin on top of the Ovashap rate. Every sale on their storefront earns that margin, shown per currency in the earnings dashboard.",
    },
    {
      question: "How do I become a merchant?",
      answer: "Apply through Ovashap for Merchants with your business details. Once you’re verified, you can brand your storefront and start selling.",
    },
  ],
} as const;

export const finalCta = {
  title: "Start moving money the Ovashap way.",
  lead: "Get the app to send and cash out, or bring Ovashap to your customers under your own brand.",
  primary: { label: "Get the app", href: anchor(SECTIONS.getTheApp) },
  secondary: { label: "Become a merchant", href: EXTERNAL.merchantSignUp },
} as const;

type FooterLink = { label: string; href?: string };

export const footer = {
  blurb: "Cross-border payments and crypto cash-outs for Nigeria and South Africa, for people and for businesses.",
  columns: [
    {
      title: "Products",
      links: [
        { label: "Ovashap for Customers", href: anchor(SECTIONS.customers) },
        { label: "Ovashap for Merchants", href: anchor(SECTIONS.merchants) },
        { label: "Rates", href: anchor(SECTIONS.rates) },
        { label: "Download the app", href: anchor(SECTIONS.getTheApp) },
      ],
    },
    {
      title: "Company",
      links: [{ label: "About" }, { label: "Careers" }, { label: "Press" }, { label: "Contact", href: EXTERNAL.support }],
    },
    {
      title: "Support",
      links: [
        { label: "Help centre", href: anchor(SECTIONS.faq) },
        { label: "Contact support", href: EXTERNAL.support },
        { label: "Service status" },
        { label: EXTERNAL.supportEmail, href: EXTERNAL.support },
      ],
    },
    {
      title: "Legal",
      links: [{ label: "Terms of service" }, { label: "Privacy policy" }, { label: "AML policy" }, { label: "Cookie policy" }],
    },
  ] satisfies { title: string; links: FooterLink[] }[],
  copyright: `© ${new Date().getFullYear()} Ovashap. Lagos · Johannesburg.`,
  socials: [
    { network: "x", label: "Ovashap on X", href: EXTERNAL.x },
    { network: "linkedin", label: "Ovashap on LinkedIn", href: EXTERNAL.linkedin },
    { network: "instagram", label: "Ovashap on Instagram", href: EXTERNAL.instagram },
  ],
  theme: "Theme",
} as const;
