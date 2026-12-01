import { ROUTES } from "@/constants/routes";

export type TourTarget = { selector: string; text?: string };

export type TourStep = {
  route: string;
  target: TourTarget;
  title: string;
  body: string;
};

type TourChapter = { route: string; steps: readonly Omit<TourStep, "route">[] };

const nav = (href: string): TourTarget => ({ selector: `nav a[href="${href}"]` });
const firstRow: TourTarget = { selector: "main tbody tr" };
const rowMenu: TourTarget = { selector: 'main tbody tr [aria-label="Row actions"]' };
const search: TourTarget = { selector: 'main label:has(input[placeholder^="Search"])' };
const button = (text: string): TourTarget => ({ selector: "main button, main a", text });
const tab = (text: string): TourTarget => ({ selector: "main [role=tab]", text });
const tabLink = (href: string): TourTarget => ({ selector: `main [role=tab][href="${href}"]` });

const CHAPTERS: readonly TourChapter[] = [
  {
    route: ROUTES.dashboard,
    steps: [
      {
        target: nav(ROUTES.dashboard),
        title: "Your console at a glance",
        body: "Volumes, provider balances and anything that needs attention today. Use this menu to get around.",
      },
      {
        target: { selector: `main a[href="${ROUTES.approvals}"]` },
        title: "Jump to what needs you",
        body: "These cards open the queue behind them, like payouts waiting for approval or deposits to review.",
      },
    ],
  },
  {
    route: ROUTES.transactions,
    steps: [
      { target: nav(ROUTES.transactions), title: "Every transaction", body: "Deposits, conversions and payouts across all customers." },
      { target: tab("Processing"), title: "Filter by status", body: "Jump to processing, under review, failed, disputed and more." },
      { target: search, title: "Find a transaction", body: "Search by name, ID, reference or account number, and filter by type, rail or date." },
      { target: firstRow, title: "Open a transaction", body: "See its full timeline, amounts, rate and the customer behind it." },
      { target: rowMenu, title: "Re-assign or dispute", body: "Use a row’s actions to re-assign a payout or mark it disputed." },
    ],
  },
  {
    route: ROUTES.approvals,
    steps: [
      { target: nav(ROUTES.approvals), title: "Approvals queue", body: "Payouts that need a decision wait here, by currency." },
      {
        target: firstRow,
        title: "Decide on a payout",
        body: "Open a request to see who it’s going to and why it’s held, then approve or reject it with a reason.",
      },
    ],
  },
  {
    route: ROUTES.deposits,
    steps: [
      { target: nav(ROUTES.deposits), title: "Review deposits", body: "Deposits with a name mismatch, unmatched ones, and reports of missing deposits." },
      { target: firstRow, title: "Match a deposit", body: "Open a deposit to credit it to the right customer, or return it to the sender." },
    ],
  },
  {
    route: ROUTES.customers,
    steps: [
      { target: nav(ROUTES.customers), title: "Customers", body: "Everyone using Ovashap, with their KYC status and balances." },
      { target: tab("Pending KYC"), title: "Filter customers", body: "Switch between pending KYC, all customers and frozen accounts." },
      {
        target: firstRow,
        title: "Open a customer",
        body: "See their details, balances and transactions. Masked details can be revealed with a reason.",
      },
      { target: rowMenu, title: "Freeze an account", body: "Use a row’s actions to freeze or unfreeze a customer." },
    ],
  },
  {
    route: ROUTES.kyc,
    steps: [
      { target: nav(ROUTES.kyc), title: "Verify customers", body: "ID submissions from customers wait here." },
      {
        target: firstRow,
        title: "Check an ID",
        body: "Open a submission, compare the document with the details, then approve or reject it so the customer can start transacting.",
      },
    ],
  },
  {
    route: ROUTES.chats,
    steps: [
      { target: nav(ROUTES.chats), title: "Customer chats", body: "Unassigned chats, your own chats, and every chat with customers." },
      { target: { selector: "main form:has(textarea)" }, title: "Reply to a customer", body: "Write back, or open the customer or transaction the chat is about." },
      { target: button("Reassign"), title: "Reassign or close", body: "Hand a chat to a teammate, or close it once it’s sorted." },
    ],
  },
  {
    route: ROUTES.rates(),
    steps: [
      { target: nav(ROUTES.rates()), title: "Rates and fees", body: "The rates and fees customers get on every conversion and payout." },
      { target: { selector: "main tbody tr button", text: "Edit" }, title: "Change a rate", body: "Edit Ovashap’s rate for a pair. Big changes need a second approval." },
      { target: tabLink(ROUTES.rates("fees")), title: "Change fees", body: "Every fee change goes to another Super Admin for approval." },
    ],
  },
  {
    route: ROUTES.limits(),
    steps: [
      { target: nav(ROUTES.limits()), title: "Limits", body: "How much customers can send, and when a payout is held for review." },
      { target: { selector: "main tbody tr button", text: "Edit" }, title: "Change a limit", body: "Edit a limit. Raising one needs a second approval." },
      { target: tabLink(ROUTES.limits("overrides")), title: "Give a customer their own limit", body: "Set a higher or lower limit for one customer." },
    ],
  },
  {
    route: ROUTES.autopay(),
    steps: [
      { target: nav(ROUTES.autopay()), title: "Autopay", body: "Whether approved payouts go to the provider automatically, per rail." },
      {
        target: { selector: 'main button[aria-label$="autopay"]' },
        title: "Turn autopay on or off",
        body: "Switch a rail to manual sending if a provider has problems. Turning it back on needs a second approval.",
      },
    ],
  },
  {
    route: ROUTES.balances(),
    steps: [
      { target: nav(ROUTES.balances()), title: "Provider balances", body: "How much is left with each payout provider." },
      { target: button("Refresh"), title: "Refresh a balance", body: "Pull the latest balance from the provider." },
      { target: button("Edit alert level"), title: "Set an alert level", body: "Get alerted before a provider runs low." },
    ],
  },
  {
    route: ROUTES.rebalancing,
    steps: [
      { target: nav(ROUTES.rebalancing), title: "Rebalancing", body: "Moves of money between provider accounts." },
      { target: { selector: `main a[href="${ROUTES.newRebalance}"]` }, title: "Start a rebalance", body: "Top up a provider that’s running low from another account." },
    ],
  },
  {
    route: ROUTES.team(),
    steps: [
      { target: nav(ROUTES.team()), title: "Your team", body: "Who has access to the console, and what each role can do." },
      { target: button("Invite team member"), title: "Invite a teammate", body: "Send an invite and pick their role." },
      { target: tabLink(ROUTES.team("roles")), title: "See what each role can do", body: "The permission matrix for Super Admin, Operations, Support and Finance." },
    ],
  },
  {
    route: ROUTES.secondApprovals,
    steps: [
      { target: nav(ROUTES.secondApprovals), title: "Second approvals", body: "Big money changes made by other Super Admins wait here for you." },
      { target: firstRow, title: "Approve someone else’s change", body: "Review the before and after, then approve or reject it." },
    ],
  },
  {
    route: ROUTES.reports(),
    steps: [
      { target: nav(ROUTES.reports()), title: "Reports", body: "Volumes, revenue and team activity over time." },
      { target: button("Export"), title: "Export a report", body: "Download the report for the period you’re looking at." },
    ],
  },
  {
    route: ROUTES.audit,
    steps: [
      { target: nav(ROUTES.audit), title: "Audit log", body: "Every action your team takes, with who did it and when." },
      { target: search, title: "Search the log", body: "Search by action or record." },
    ],
  },
  {
    route: ROUTES.profile(),
    steps: [{ target: button("Take the tour"), title: "That’s the tour", body: "You can take it again any time from here in your Profile." }],
  },
];

export const TOUR_STEPS: readonly (TourStep & { chapter: number })[] = CHAPTERS.flatMap((chapter, index) =>
  chapter.steps.map((step) => ({ ...step, route: chapter.route, chapter: index })),
);

export const TOUR_CHAPTERS = CHAPTERS.length;

export const TOUR_COPY = {
  label: "Product tour",
  of: (step: number, total: number) => `${step} of ${total}`,
  skip: "Skip tour",
  back: "Back",
  next: "Next",
  finish: "Finish",
  done: {
    title: "You’re all set",
    description: "You can take this tour again any time from Profile → General → Product tour.",
  },
  profile: {
    title: "Product tour",
    body: "A one-minute walk through the main parts of the console. Take it again whenever you like.",
    action: "Take the tour",
  },
} as const;
