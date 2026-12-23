/* ------------------------------------------------------------------
   Case studies.

   Blueprint §7 is explicit: use real project details, technologies and
   measurable outcomes, and do not invent metrics. If a result is not
   yet measurable, describe the delivered capability instead of
   creating a number.

   This entry is drawn from the delivered project's Software Requirements
   Specification (v1.0, July 2026). Deliberately excluded from this public
   page: the client's name and the station's identifying details (call
   sign, frequency, home town), plus all credentials, server addresses,
   API endpoint paths, repository URLs and database schema. A case study
   describes what was built and why — never who the client is or how to
   get into their system, unless the client has agreed to be named.

   To publish a study: fill every field with real copy and set
   `status: "published"`.
   ------------------------------------------------------------------ */

/* Every study, including hidden ones. Pages read WORK below, never
   this list, so a hidden study disappears everywhere at once: the home
   page, the Work page, its own /work/:slug page, the sitemap and
   llms.txt. */
const ALL_WORK = [
  {
    slug: "book-inventory-platform",

    /* The client agreed to the work being shown, not to being named.
       Their name and logo stay out of the copy, the file names and the
       screenshots — the images were edited to remove both. This repo is
       public, so do not write the name in a comment or commit either. */
    name: "Book Inventory Platform",
    subtitle: "Pre-Owned Book Intake & Shopify Automation",
    industry: "Retail & E-Commerce",
    market: "Dubai, United Arab Emirates",
    capability: "Product Engineering & Systems Integration",
    year: "2026",

    /* Flagged on the home page's work list. Not derived from `market`:
       a market string is display copy and will not stay parseable.
       `marketShort` is for the badge, where the full market string
       wrapped to three lines in the narrow name column. */
    international: true,
    marketShort: "Dubai, UAE",

    summary:
      "A Dubai bookshop moving pre-owned stock by hand, now taking a book from a barcode scan to a live Shopify listing in one pass on the shop floor.",

    challenge:
      "The client buys pre-owned books, places them on numbered shelves and sells them through Shopify. Before a book can go on sale it needs accurate details, a cover image, a price, a genre and a stock count — and the same title arrives again and again, ending up on several shelves at once when only one copy should ever be listed. Doing that by hand was slow and error-prone: details retyped from the back cover, duplicates discovered after the fact, and stock counts that drifted from what the store actually had.",

    solution:
      "We built a mobile-first platform that sits between the shop floor and the Shopify store, and owns the intake process end to end. Staff scan a barcode on their own phone; the book's details, cover and description are fetched automatically, and they add a price, a shelf and a quantity. Duplicate, blocked-title and existing-store checks run at the moment of submission rather than after review. A Super Admin and Admins work a review queue on any device — approving, rejecting or blocking — and an approved book is published to Shopify with its cover and stock. From there the two systems stay in step automatically, in both directions.",

    approach: [
      {
        title: "A scanner that works on whatever phone staff own",
        body:
          "Barcode reading uses the browser's native BarcodeDetector where it exists, and falls back to a WebAssembly decoder that is only downloaded when a device actually needs it. Where a barcode is missing or damaged, the printed ISBN is read by OCR running on the phone itself — so neither path depends on a particular handset or a trip to the server.",
      },
      {
        title: "Three catalogues asked at once, then remembered",
        body:
          "A first lookup queries every book-data provider in parallel and waits no longer than five seconds for each, so one slow catalogue cannot hold up the screen. Results are cached for thirty days, which means the second copy of a title that arrives is identified instantly and without an external call.",
      },
      {
        title: "Shopify is never called inside a transaction",
        body:
          "External calls sit outside the database transaction entirely, so a slow response from Shopify can never hold a row lock or block another user mid-approval. Bulk approvals publish in the background in batches, within the platform's API rate limits.",
      },
      {
        title: "Stock caught twice, on purpose",
        body:
          "Sales arrive as real-time webhooks, verified by signature and safe to receive twice over. A scheduled stock check runs behind them to catch anything a webhook missed. Two independent paths to the same truth is what keeps shelf counts and store counts from drifting apart.",
      },
      {
        title: "Duplicates wait their turn instead of being refused",
        body:
          "A title already live on another shelf joins a per-title queue rather than being rejected outright. When the selling copy sells out, the next shelf is promoted automatically, its quantity added to the same Shopify product — so a second copy is never lost, and never competes with the first.",
      },
    ],

    technology: [
      "React 19",
      "React Router 7",
      "Vite 8",
      "Progressive Web App",
      "WebAssembly OCR",
      "Python 3.12",
      "Django 6.1",
      "Django REST Framework",
      "MySQL 8.4",
      "JWT (Simple JWT)",
      "Shopify Admin API",
      "Nginx",
      "Gunicorn",
      "AWS EC2",
      "Ubuntu 24.04 LTS",
      "GitHub Actions",
    ],

    result:
      "The platform is live and running the shop's intake. A book goes from barcode to a published Shopify listing in a single pass on the shop floor, with duplicates resolved before they reach the store and stock counts reconciled continuously in both directions. Three roles — Super Admin, Admin and Staff — work across eighteen functional modules, and the staff app installs to a phone's home screen without an app store. The system was delivered with full documentation, automated deployment pipelines and a working tutorial for the client's team.",

    facts: [
      { k: "Platform", v: "Progressive Web App" },
      { k: "Market", v: "Dubai, UAE" },
      { k: "Integration", v: "Shopify (live)" },
      { k: "Roles", v: "Super Admin · Admin · Staff" },
      { k: "Status", v: "Live in production" },
    ],

    assurance: [
      "HTTPS everywhere, with the application server reachable only through Nginx.",
      "Signed tokens that expire in 15 minutes and renew silently; an emailed one-time code for every admin sign-in.",
      "Passwords stored only as salted, slow hashes; rate limits on every sign-in and code step.",
      "Store webhooks accepted only with a valid signature from the store's own domain.",
      "Credentials held in the server's protected configuration, never in source code or the browser.",
    ],

    media: [
      {
        src: "/work/book-inventory-platform/01-dashboard.webp",
        small: "/work/book-inventory-platform/01-dashboard-800.webp",
        width: 1600,
        height: 1000,
        alt:
          "The admin dashboard: counts for pending review, waiting list, books live on Shopify and out of stock, a list of books needing attention, and shelf distribution across the store.",
        caption: "Admin dashboard: the day's intake, review queue and stock at a glance.",
      },
      {
        src: "/work/book-inventory-platform/02-review-submission.webp",
        small: "/work/book-inventory-platform/02-review-submission-800.webp",
        width: 1600,
        height: 1000,
        alt:
          "The review screen for a submitted book, showing metadata fetched automatically, an editable form with the AED selling price, and a duplicate check confirming no other entry with the same title and author.",
        caption: "Review: fetched details, every field editable, duplicate check before approval.",
      },
      {
        src: "/work/book-inventory-platform/03-live-inventory.webp",
        small: "/work/book-inventory-platform/03-live-inventory-800.webp",
        width: 1600,
        height: 1000,
        alt:
          "The live inventory table listing books published to Shopify with their ISBN, active shelf, quantity, sync state and last sync time.",
        caption: "Live inventory, reconciled with the store on a continuous stock check.",
      },
      {
        src: "/work/book-inventory-platform/04-scan-isbn.webp",
        small: "/work/book-inventory-platform/04-scan-isbn-480.webp",
        smallWidth: 480,
        width: 780,
        height: 1688,
        alt:
          "The staff phone app scanning for an ISBN barcode, with a framed scan area, guidance text, and fallbacks to enter the ISBN by hand or read the printed number.",
        caption: "Staff app: scan the barcode, or fall back to OCR or manual entry.",
      },
      {
        src: "/work/book-inventory-platform/05-review-submit.webp",
        small: "/work/book-inventory-platform/05-review-submit-480.webp",
        smallWidth: 480,
        width: 780,
        height: 1688,
        alt:
          "The final step of the staff submission flow on a phone, showing the book's cover and details, its shelf, quantity, AED price and genre, ready to submit.",
        caption: "The last step before submission: shelf, quantity and price confirmed.",
      },
    ],

    status: "published",
  },
  {
    slug: "support-ticket-platform",

    /* Unnamed by request: the product name and logo were swapped for
       neutral ones before these screens were captured, and every person
       and company in them is made up. Do not write the name here. */
    name: "Support Ticket Platform",
    subtitle: "Customer Support & Service Desk",
    industry: "Customer Support",
    market: "India",
    capability: "Web Platform & Workflow Engineering",
    year: "2026",

    summary:
      "A support desk that sends each customer issue to the staff who know that product, and makes sure exactly one of them owns it.",

    challenge:
      "A company supporting several products for many business customers has two recurring problems. Requests reach the wrong person, or reach everyone, and then either two people work on the same issue or nobody does. And when a customer asks what happened, the answer is spread across calls, messages and memory. Support is also tied to annual maintenance contracts, so the team needs to know who is covered before the work starts.",

    solution:
      "We built one platform with three views: customers, support staff and admins. A customer registers, is checked and approved, then raises tickets against the products they actually use, with files attached. Each ticket is offered to the staff assigned to that customer and product, and the first to accept owns it. From there it can be transferred, put on hold, escalated to an admin or resolved, with a remark required at every change. Admins see the full queue, staff workload and trends, and can export filtered ticket reports to Excel.",

    approach: [
      {
        title: "One ticket, one owner",
        body:
          "Two people can press Accept in the same second. The server locks the ticket while it decides, gives it to the first, and withdraws the offer from everyone else in the same step, so nobody finds out later that they were both working on it.",
      },
      {
        title: "Routing by customer and product",
        body:
          "A ticket goes to the staff linked to that customer for that product, not to a shared inbox. When someone is deactivated, their open tickets go back to the people who can still take them instead of waiting on an account nobody can open.",
      },
      {
        title: "History that cannot be tidied up",
        body:
          "Offers, acceptances, transfers, escalations and status changes are each added as a new record with the person and time. Nothing is overwritten, so the full story of a ticket is there when a customer asks.",
      },
      {
        title: "Approval before access",
        body:
          "New customers register themselves, saving a draft as they go. An admin then reviews the company, verifies its products and assigns staff before sign-in is unlocked. A rejection keeps the record and tells the customer why.",
      },
      {
        title: "Contracts enforced, not remembered",
        body:
          "Access follows the maintenance contract dates. When a contract lapses, sign-in stops and open sessions end by themselves, then return once it is renewed. Nobody has to keep a list.",
      },
    ],

    technology: [
      "React 19",
      "React Router 7",
      "Vite 8",
      "Bootstrap 5",
      "Python",
      "Django 6",
      "Django REST Framework",
      "JWT (Simple JWT)",
      "ExcelJS",
    ],

    result:
      "Customers can raise an issue and follow it without calling to ask. Staff see only the tickets they are able to take, and each one has a single owner. Admins get one place for approvals, products, staff, workload and reporting, with a complete history behind every ticket. All three views work on a phone as well as a desktop.",

    facts: [
      { k: "Platform", v: "Responsive web app" },
      { k: "Users", v: "Admin · Staff · Customer" },
      { k: "Routing", v: "By customer & product" },
      { k: "Reports", v: "Excel export" },
    ],

    assurance: [
      "One active session per account: signing in elsewhere requires ending the first, and the old session stops working.",
      "PINs and one-time codes stored only as hashes; codes sent by email expire after ten minutes.",
      "Permissions checked on the server for each role, not only hidden in the interface.",
      "Sign-in attempts and staff actions logged with time and address.",
    ],

    media: [
      {
        src: "/work/support-ticket-platform/01-dashboard.webp",
        small: "/work/support-ticket-platform/01-dashboard-800.webp",
        width: 1600,
        height: 1000,
        alt:
          "The admin dashboard: counts of open, in-progress, on-hold and resolved tickets, a trend of opened against resolved, a breakdown by category and tickets handled per staff member.",
        caption: "Admin dashboard: the whole support queue and who is carrying it.",
      },
      {
        src: "/work/support-ticket-platform/02-ticket-assignment.webp",
        small: "/work/support-ticket-platform/02-ticket-assignment-800.webp",
        width: 1600,
        height: 1000,
        alt:
          "The ticket assignment screen, showing pending, accepted, unclaimed and escalated offers, with each ticket's priority, customer and response status.",
        caption: "Assignment: every offer, who took it and what was escalated.",
      },
      {
        src: "/work/support-ticket-platform/03-account-approval.webp",
        small: "/work/support-ticket-platform/03-account-approval-800.webp",
        width: 1600,
        height: 1000,
        alt:
          "A customer registration under review, with company, contact and maintenance contract details, and a four-step path through product verification, staff assignment and final action.",
        caption: "Account approval: four steps before a customer can sign in.",
      },
      {
        src: "/work/support-ticket-platform/04-raise-ticket.webp",
        small: "/work/support-ticket-platform/04-raise-ticket-480.webp",
        smallWidth: 480,
        width: 780,
        height: 1688,
        alt:
          "The customer's raise-a-ticket form on a phone, with subject, category, product, priority, description and attachments.",
        caption: "Customer view: raise a ticket from a phone.",
      },
      {
        src: "/work/support-ticket-platform/05-ticket-offers.webp",
        small: "/work/support-ticket-platform/05-ticket-offers-480.webp",
        smallWidth: 480,
        width: 780,
        height: 1688,
        alt:
          "A staff member's list of ticket offers on a phone, each with buttons to accept or decline.",
        caption: "Staff view: the first to accept takes the ticket.",
      },
    ],

    status: "published",
  },
  {
    slug: "fm-android-app",
    name: "FM Android & iOS App",
    subtitle: "Community Radio Streaming Platform",
    industry: "Media & Broadcasting",
    market: "India",
    capability: "Mobile & Backend Engineering",
    year: "2026",

    summary:
      "A community radio station reaching only as far as its transmitter, now reaching listeners anywhere with an internet connection.",

    challenge:
      "The station serves its community over the air, but an FM signal stops at the edge of its transmission radius — leaving listeners who had moved away, and a diaspora spread across the Gulf and beyond, cut off from their station. The station needed to reach them without a broadcast engineer on staff, without a recurring SMS gateway bill for account verification, and without asking presenters to learn anything more complicated than the studio equipment already in front of them.",

    solution:
      "We delivered an Android and iOS application and the backend platform behind it as a single system. Listeners stream the live broadcast in real time, browse the weekly programme schedule, and talk to each other in live chat while a show is on air. The audio path runs independently of the application API, so a fault in one never silences the other — the app plays directly from a self-hosted streaming server while the API supplies only the surrounding metadata, such as the current show title and presenter. Station staff manage live programmes, schedules and accounts from an admin panel that requires no technical knowledge, with limited-permission logins for day-to-day operators.",

    approach: [
      {
        title: "Streaming that survives the studio",
        body:
          "The live audio path runs from the studio mixer through encoder software to a self-hosted Icecast2 server, entirely separate from the application API. Listeners keep hearing the broadcast even if the metadata service is interrupted.",
      },
      {
        title: "Schedule-aware live status",
        body:
          "A scheduler compares the current time against the weekly programme grid every minute, and the live-status service also performs its own real-time check on each request. The station is never reported as on air when it isn't, and never shows a stale programme between scheduler runs.",
      },
      {
        title: "Account recovery without an SMS bill",
        body:
          "Registration and sign-in use a phone number, but password recovery runs on a three-step security-question flow instead of OTP delivery. That removed an ongoing per-message cost and a common point of failure for listeners on overseas numbers.",
      },
      {
        title: "Real-time chat, offloaded",
        body:
          "Live chat runs on a managed real-time database accessed directly by the app rather than being built in-house, keeping conversation instant during broadcasts without adding load or maintenance burden to the station's own server.",
      },
      {
        title: "Built for a listener base that left",
        body:
          "Phone-number validation covers 17 countries with per-country rules, so listeners in the Gulf, Europe, North America and across Asia can register with the number they actually use.",
      },
    ],

    /* Verified from the SRS "Issues Identified and Resolved" log. These
       are real engineering problems from this build, not illustrations. */
    engineering: [
      {
        problem: "Presenter's microphone was inaudible online — listeners heard only the music.",
        fix: "Traced to studio wiring rather than software: corrected the mixer's combined output routing so the encoder captured microphone and music together.",
      },
      {
        problem: "Five to fifteen seconds of lag between live speech and what listeners heard.",
        fix: "Tuned the streaming server's buffering strategy and added seek-to-live behaviour on resume, so rejoining a stream returns to the present moment rather than replaying the buffer.",
      },
      {
        problem: "Play and pause took around five seconds to respond.",
        fix: "The player now preloads on screen open, shows a buffering state, and stays initialised across pause and resume instead of tearing down and rebuilding the connection.",
      },
      {
        problem: "Programme status lagged behind the actual clock.",
        fix: "Replaced the in-process scheduler with a system-level scheduled task plus a real-time check performed on every live-status request.",
      },
      {
        problem: "Thursday to Sunday were missing from the published schedule.",
        fix: "Default result pagination was silently truncating the weekly grid. Removed it so the full seven days are always returned.",
      },
      {
        problem: "Server clock defaulted to a European timezone.",
        fix: "Set the server explicitly to Indian Standard Time, aligning every schedule comparison with the station's actual broadcast day.",
      },
    ],

    technology: [
      "Flutter",
      "Dart",
      "Android",
      "iOS",
      "Python",
      "Django",
      "Django REST Framework",
      "PostgreSQL",
      "Icecast2",
      "Firebase Firestore",
      "Nginx",
      "Gunicorn",
      "Ubuntu LTS",
      "Let's Encrypt SSL",
    ],

    result:
      "The app is live on the Google Play Store and the Apple App Store, carrying the station's broadcast beyond its FM radius to listeners across 17 supported countries. Live programme information stays accurate to the minute, chat runs in real time during shows, and station staff manage the entire weekly schedule themselves through the admin panel. The platform was delivered with full documentation and handed over to the client, with every service configured to restart automatically and SSL certificates renewing without intervention.",

    /* Delivered capabilities, not invented metrics (§7).
       Kept to a similar length each so the strip reads as one even row
       rather than a ragged mix of one- and two-line cells. */
    facts: [
      { k: "Platform", v: "Android & iOS (Flutter)" },
      { k: "Broadcast", v: "Live FM Radio" },
      { k: "Stream", v: "MP3 128 kbps" },
      { k: "Reach", v: "17 countries" },
      { k: "Status", v: "Live on Google Play & App Store" },
    ],

    /* Privacy posture is a genuine selling point on this build. */
    assurance: [
      "No camera, microphone, location, contacts or storage permissions requested.",
      "Passwords hashed before storage and never transmitted or stored in plain text.",
      "All API traffic served over HTTPS; session tokens held in the device keystore.",
      "Only a name and phone number collected, encrypted in transit and at rest.",
    ],

    media: [
      {
        src: "/work/fm-android-app/app-showcase.webp",
        small: "/work/fm-android-app/app-showcase-800.webp",
        width: 1536,
        height: 1024,
        alt:
          "Four screens from the FM Android and iOS app: the live player with today's line-up, the weekly programme schedule, the phone-number login screen, and the live chat awaiting the next broadcast.",
        caption: "Live player, weekly schedule, account access and live chat.",
      },
    ],

    status: "published",
  },
];

/** Studies shown on the site. Hidden ones are left out entirely. */
export const WORK = ALL_WORK.filter((w) => !w.hidden);

export const WORK_INTRO = {
  headline: "Built by Cresterix.",
  body:
    "We build digital products that solve real business problems. Explore selected projects across web platforms, business applications, mobile experiences, SaaS products and intelligent systems.",
};

/** The structure every published study must fill (§7). */
export const CASE_STUDY_FIELDS = [
  "Project Name",
  "Industry",
  "Market / Country",
  "The Challenge",
  "The Solution",
  "Technology",
  "Result",
];

export const findWork = (slug) => WORK.find((w) => w.slug === slug);

export const isPublished = (w) => w.status === "published";
