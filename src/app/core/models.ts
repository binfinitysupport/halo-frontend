// TypeScript shapes of the data the admin panel works with.
// Each interface matches a JSON response from the backend API (halo-backend, server/src/routes).

/** The admin pages; also used as the menu item ids (see nav.ts). */
export type PageId = 'dashboard' | 'users' | 'kyc' | 'deposits' | 'withdrawals' | 'content' | 'settings';

export type KycStatus = 'verified' | 'pending' | 'none';

/** GET /api/meta: counts shown as badges in the sidebar. */
export interface Meta {
  kycPending: number;
  withdrawalsPending: number;
}

/** One admin balance change of a user (adminBonus[] of the Users response). */
export interface AdminBonus {
  id: number;
  commission: string; // the amount as text, e.g. "10.00"
  discription: string; // the description the admin typed
  createdAt: string; // ISO date-time
  adjustMentWallet: string | null; // "Deposit" (Active strategy), "Withdraw" (Flexible) or null
}

/** One balance change shown in the user drawer's log (mapped from AdminBonus). */
export interface Adjustment {
  wallet: string; // "Active strategy wallet", "Flexible wallet", or "" when the API sends no wallet
  note: string;
  amount: number; // positive = credit, negative = debit
  createdAt: string;
}

/** One team level of a user, as levels[] of the Users response (counts and totals). */
export interface AdminTeamLevel {
  level: string; // "L1" … "L6"
  members: number;
  deposits: number;
  commission: number;
}

/** One member of a team level, as genData[].users of the Users response. */
export interface AdminTeamMember {
  UUID: string;
  Phone: string; // digits, not masked
  VIP: string; // "Level3", "N/A" or "free"
  Deposited: number;
  Joined: string; // ISO date-time
  Status: boolean; // true = active
  isDeposited?: boolean; // true = a valid member (has deposited); counted for Points mall. Older responses omit it.
}

/** The members of one team level, as genData[] of the Users response. */
export interface AdminTeamGeneration {
  level: string;
  users: AdminTeamMember[];
}

/** One member of a team level as the user drawer shows it (mapped from AdminTeamMember). */
export interface TeamMember {
  uuid: string;
  phone: string; // masked, e.g. "868****262"
  vip: string;
  deposited: number;
  joined: string;
  active: boolean;
  valid: boolean; // has deposited (the API's isDeposited); only valid members earn Points mall points
}

/** One team level as the user drawer shows it: the totals plus the members of that level. */
export interface TeamLevel {
  level: string;
  members: number;
  deposits: number;
  commission: number;
  memberList: TeamMember[];
}

/** One user of adminAvengers {screen: "Users"} (the response's `data` array), as the API sends it. */
export interface AdminUser {
  id: number;
  UUID: string;
  user: string; // display name (sometimes the email)
  email: string;
  passcode?: string; // the user's fund code, shown in the drawer
  level: string; // "Level3", "N/A" or "free"
  balance: number; // shown in the Balance column
  flexibleWallet: number;
  activeStrategy: number;
  team: number; // team size
  kyc: string; // "approved", "pending" or "not_submitted"
  status: boolean; // true = active
  joined: string; // ISO date-time
  adminBonus: AdminBonus[]; // admin balance changes, shown in the drawer's log
  directInvites: number;
  activeMembers: number;
  inactiveMembers: number;
  teamDeposits: number;
  commissionEarned: number;
  invitedBy: { phone: string; countryIso: string; UUID: string } | null; // phone is already masked
  levels: AdminTeamLevel[];
  genData: AdminTeamGeneration[]; // the members of each level
}

/** One user as the Users page and its drawer show it (mapped from AdminUser). */
export interface UserRow {
  id: string; // the API's numeric id, as text
  uuid: string;
  name: string;
  email: string;
  level: string; // shown as sent, e.g. "Level3"
  vip: number; // the number in the level ("Level3" -> 3, otherwise 0); used by the VIP filter
  balance: number; // "balance" from the API, shown in the Balance column
  activeBalance: number; // "Active strategy" wallet
  flexBalance: number; // "Flexible" wallet
  teamSize: number;
  directInvites: number;
  activeMembers: number;
  inactiveMembers: number;
  teamDeposits: number;
  commissionEarned: number;
  kycStatus: KycStatus;
  status: 'active' | 'frozen';
  joined: string;
  invitedBy: { phone: string; countryIso: string; uuid: string } | null;
  levels: TeamLevel[];
  adjustments: Adjustment[]; // newest first
  fundCode: string; // the API's passcode; empty when it sends none
}

/** One row of adminAvengers {screen: "getKycReview"} (the response's `data` array). */
export interface KycReviewRow {
  id: number;
  userId: string; // sent back with the decision; not shown
  name: string;
  phone: string;
  country: string;
  document: string; // e.g. "Aadhaar"
  number: string; // masked document number
  submitted: string; // ISO date-time
}

/** One KYC request as the KYC review page shows it (mapped from KycReviewRow). */
export interface KycItem {
  id: number;
  userId: string; // used for the decision call, not displayed
  name: string;
  phone: string;
  country: string;
  doc: string; // document type, e.g. "Aadhaar"
  num: string; // document number
  submittedAt: string;
}

/** One deposit or withdrawal of GET /api/transactions. */
export interface Tx {
  id: string;
  txId: string;
  type: 'deposit' | 'withdrawal';
  user: { phone: string; uuid: string };
  network: string;
  address: string;
  amount: number;
  status: 'Pending' | 'Paid' | 'Credited' | 'Rejected';
  txHash: string;
  createdAt: string;
}

/** One deposit of GET {journeyApiUrl}/adminGetDeposits (the response's data.deposits array). */
export interface AdminDeposit {
  userId: string;
  amount: number;
  status: string; // "pending" or "paid"
  countryCode: string;
  phone: string;
  transactionId: string;
  transactionAccount: { id: number; name: string; accountId: string }; // accountId = network, e.g. "TRON", "BSC"
  track_id: string;
  depositAddress: string;
  time: string; // as the server sends it, e.g. "2026-12-05 06:50 AM"
}

/** The `data` of GET {journeyApiUrl}/payin-status/{track_id}: the payment gateway's status of one deposit. */
export interface AdminPayinStatus {
  order_id: string;
  status: string; // e.g. "waiting" while the payment is pending
  txs?: { status: string; amount: number; tx_hash: string }[]; // a tx with status "confirmed" means the payment is final
}

/** The `data` of GET {journeyApiUrl}/adminGetDeposits. */
export interface AdminDepositsData {
  deposits: AdminDeposit[];
}

/** One withdrawal of adminAvengers {screen: "Withdrawals"} (the response's `data` array). */
export interface AdminWithdrawal {
  userId: string;
  amount: number;
  charge: number; // gas fee
  total: number; // amount the user receives
  countryCode: string;
  phone: string;
  withdrawAddress: string;
  withdrawId: string;
  status: string; // "pending"
}

/** One withdrawal row as the Withdrawals page shows it (mapped from AdminWithdrawal). */
export interface WithdrawalRow {
  id: string; // withdrawId
  userId: string; // shown in the UUID column
  phone: string; // shown: dial code and masked number
  rawPhone: string; // digits only, used by the search box
  network: string; // "USDT TRC20"
  address: string;
  amount: number;
  charge: number;
  total: number;
  status: string; // "Pending", "Paid" or "Rejected"
}

/** One deposit row as the Deposits page shows it (mapped from AdminDeposit). */
export interface DepositRow {
  id: string; // transactionId
  txId: string;
  trackId: string; // the gateway's track_id, used by the Retry button (payin-status)
  userId: string; // shown in the UUID column
  phone: string; // shown: dial code and masked number, e.g. "+91 868****261"
  rawPhone: string; // digits only, used by the search box
  network: string; // e.g. "USDT TRC20"
  address: string;
  amount: number;
  status: string; // "Pending" or "Credited"
  time: string;
}

/** A home or popup banner (GET /api/content). */
export interface Banner {
  id: string;
  title: string;
  subtitle: string;
  isLive: boolean;
  kind: BannerKind; // sent back when the banner is saved
  sortOrder: number; // sent back when the banner is saved
}

/** home = home page slide, popup = home popup slide, announcement = a line of the running ticker (title only). */
export type BannerKind = 'home' | 'popup' | 'announcement';

/** One banner of adminAvengers {screen: "getAdminBanners"} (the response's `data` array). */
export interface AdminBanner {
  id: string;
  kind: BannerKind;
  title: string;
  subtitle: string;
  is_live: boolean;
  sort_order: number;
}

/** The scrolling announcement text on the user app's home screen. */
export interface Announcement {
  text: string;
  isLive: boolean;
}

/** GET /api/content */
export interface ContentData {
  popup: Banner[];
  home: Banner[];
  announcement: Announcement;
}

/** One settings row of GET {journeyApiUrl}/getAdminData (the response's data[0]). The save call sends the same fields back. */
export interface AdminSettings {
  isUnderMaintainance: boolean; // maintenance mode
  telegramLinkOne: string; // WhatsApp Support
  telegramLinkTwo: string; // Telegram Support
  telegramLinkThree: string; // Telegram Channel
  telegramLinkFour?: string | null; // Forgot Password Channel
  minimumDeposit: string;
  minimumWithdrawal: string;
  maintenanceDuration: number; // hours
}

/** POST /api/adminAvengers with {screen: "Dashboard"}: the `data` object, i.e. the numbers on the dashboard cards. */
export interface DashboardData {
  totalUsers: number;
  thisWeekUsers: number;
  userBalances: number;
  depositsCredited: number;
  pendingWithdrawals: number;
  pendingWithdrawalsAmount: number;
  platformFeeRevenue: number;
  platformFeePercentage: number;
  activeTodayUsers: number;
  activeTodayComparison: string; // e.g. "0.0% vs yesterday"
}
