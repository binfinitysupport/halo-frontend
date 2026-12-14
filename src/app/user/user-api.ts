// Connects the B-Infinity user app to its backends. There are two:
//
//   1. THE JOURNEY API (journeyApi, below) – the account service that handles register, login and the
//      journey APIs. Login returns a JWT (a signed token). We keep the token, the userId and the referral code
//      in sessionStorage and send the token with every later journey call as "Authorization: Bearer <token>".
//   2. THE LEGACY SERVER (userApi, further down) – the Express server in this project. Only the public content
//      (banners, ticker, popup, maintenance) still comes from it. The other calls there are placeholders until
//      their APIs are given.
//
// Hand-written (not generated): the converter never overwrites this file.
import { environment } from '../../environments/environment';
import { LoadingService } from '../core/loading';

// The loader counter. UserAppComponent connects it to the same LoadingService the admin uses, so the top bar
// and the spinner show while any call to the journey API or the legacy server is running.
let loadingCounter: LoadingService | null = null;
export const connectLoadingIndicator = (loading: LoadingService): void => {
  loadingCounter = loading;
};

// Runs one call and keeps the loader on for as long as it takes (also when it fails).
async function tracked<T>(call: () => Promise<T>): Promise<T> {
  loadingCounter?.start();
  try {
    return await call();
  } finally {
    loadingCounter?.stop();
  }
}

// ---------- 1. Journey API: register, login and the saved session ----------

// sessionStorage keeps the session for this browser tab only (it is cleared when the tab is closed).
const JOURNEY_SESSION_KEY = 'halo.journeySession';
// Used when a token has no readable expiry time.
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

// An error from an API call. Its message is shown to the user as it is. Status 0 means "no answer from the server".
export class UserApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

// What we keep after a successful login or register.
export interface JourneySession {
  token: string;        // the JWT, sent as "Authorization: Bearer <token>" on later journey calls
  userId: string;       // the account's unique id from the API, e.g. "100008"
  email: string;
  phone: string;        // empty after an email login (the login response does not include the phone)
  countryIso: string;   // e.g. "in"
  referralCode: string; // this user's own code to share (refferalCode in the register response)
  role: string;         // "user" or "admin" (from the login response); decides where the login goes
  expiresAt: number;    // when the token stops working, as a millisecond timestamp
}

// The sign-up form values the screen passes in.
export interface RegisterForm {
  countryIso: string;
  phone: string;
  email: string;
  password: string;      // the login password
  fundPassword: string;  // sent to the API as "passcode"
  inviteCode: string;    // sent as "refferedCode" only when it is not empty
}

// The login API takes either phone + country, or email; always with the password.
export type LoginCredentials =
  | { phone: string; countryIso: string; password: string }
  | { email: string; password: string };

// One banner, popup or announcement text, as the avengers API sends it.
type BannerKind = 'popup' | 'home' | 'announcement';
interface AvengersBanner {
  id: string;
  kind: BannerKind;
  title: string;
  subtitle: string;
  is_live: boolean;
  sort_order: number;
}

// The "data" part of the avengers response for the home screen.
interface AvengersHomeData {
  totalDeposits: string;         // shown as the "Active strategy balance"
  userTodaysCommission: string;  // shown as "USDT today"
  refferalLink: string;          // the link the refer-a-friend popup copies
  refferalCode: string;          // the user's own referral code
  email: string;
  banners: AvengersBanner[];
}

// The home screen data the screens use (numbers converted, banners sorted and filtered to the live ones).
export interface HomeScreenData {
  activeBalance: number;
  todayCommission: number;
  referralLink: string;
  referralCode: string;
  email: string;
  popupBanners: { title: string; subtitle: string }[];
  homeBanners: { title: string; subtitle: string }[];
  announcements: string[]; // the titles of the live announcements: the running ticker under the home banners
}

// One network in the "deposits" avengers response: a coin and the account id that names its chain.
export interface TransactionAccount {
  id: number;
  name: string;      // the coin, e.g. "USDT"
  accountId: string; // the chain: "BSC" means BEP20, "TRON" means TRC20
}

// The "data" part of the avengers response for the deposits screen.
interface AvengersDepositData {
  transactionAccounts: TransactionAccount[];
  minimumDeposit: string; // the smallest amount the user may deposit
}

// One deposit tab: what the deposit screen shows and what the confirm call needs.
export interface DepositOption {
  optionId: string;            // e.g. "USDT-TRC20", a label for the tab
  coin: string;                // e.g. "USDT"
  chain: string;               // "TRC20" or "BEP20"
  minimum: number;             // the API's minimumDeposit
  account: TransactionAccount; // the account object exactly as the API sent it; the confirm call sends it back
}

// The "data" part of the confirm response: where to send the coins.
interface AvengersConfirmData {
  track_id: string;
  network: string;
  address: string;
  memo: string;
  qr_code: string; // an image URL for the QR code
  date: number;
}

// The deposit address the confirm call returns.
export interface DepositAddress {
  trackId: string;
  network: string;
  address: string;
  memo: string;
  qrCode: string;
}

const toDepositAddress = (data: AvengersConfirmData): DepositAddress => ({
  trackId: String(data.track_id),
  network: data.network || '',
  address: data.address || '',
  memo: data.memo || '',
  qrCode: data.qr_code || '',
});

// The "data" part of the avengers response for the withdrawal screen.
interface AvengersWithdrawalData {
  withdrawBalance: number | string; // the available balance
  withdrawAddress: string;          // the address used last time; empty until the first withdrawal
  minimumWithdraw: number | string; // the smallest amount per withdrawal, e.g. "20"
}

// What the withdrawal screen needs from that response.
export interface WithdrawalInfo {
  balance: number;
  address: string;
  minimum: number;
}

// The "data" part of the avengers response for the Subscription (game) screen.
interface AvengersGameData {
  isFreeTrialAvailable: boolean; // true: the Bi Core free trial is still available
  currectLevel: string;          // the current plan, e.g. "free" or "Level1"
  activatedLevels?: string[];    // the levels the user has activated, in any order, e.g. ["Level1", "Level4"]
  invites: number | string;      // partner invitations
  amount: number | string;       // the account amount used for the plan conditions
}

// What the purchase call returns: the server's message and the level and amount bought.
// orderId is empty when the server sends none.
export interface PurchaseResult {
  message: string;
  level: string;
  purchaseAmount: number;
  orderId: string;
}

// The "data" part of the activateGame response (POST /activateGame): the order result and when each level was activated.
interface AvengersActivateData {
  isFreeTrialAvailable: boolean;
  firstLevelActivatedTime: number | string | null;  // ms since epoch; null when the level is not activated
  secondLevelActivatedTime: number | string | null;
  thirdLevelActivatedTime: number | string | null;
  fourthLevelActivatedTime: number | string | null;
  TotalIncome: number | string; // the order's total income, before the platform fee
  userIncome: number | string;  // the user's profit from the order
  orderId: string;
}

// What the Order now call returns: the order's figures and the activation time of each level.
export interface ActivateGameResult {
  orderId: string;
  totalIncome: number;
  userIncome: number;
  freeTrialAvailable: boolean;
  levelActivatedAt: Record<string, number | null>; // "Level1" to "Level4" → ms since epoch
}

// What the Subscription screen needs from that response.
export interface SubscriptionInfo {
  freeTrialAvailable: boolean;
  currentLevel: string;
  activatedLevels: string[] | null; // e.g. ["Level1", "Level4"]; null when the API sends no activatedLevels
  invites: number;
  amount: number;
}

// A time from the API as milliseconds since epoch: a number or numeric string is taken as ms, a date-time string is parsed.
// Returns null for an empty value or one that is not a time.
const toEpochMs = (value: unknown): number | null => {
  if (value === null || value === undefined || value === '') return null;
  const asNumber = Number(value);
  if (Number.isFinite(asNumber)) return asNumber;
  const parsed = Date.parse(String(value));
  return Number.isFinite(parsed) ? parsed : null;
};

// One row of the strategy response's recentOrders array (as the API sends it).
interface AvengersRecentOrder {
  type: string;
  amount: string | number;
  timestamp: string;             // ISO date-time, e.g. "2026-11-30T16:48:55.837Z"
  senderUserId: string;          // the user the order belongs to
  discription: string | null;    // the API's spelling; the admin bonus text
  userLevel: string;             // "free" or "Level1".."Level4"
  server: string | null;         // e.g. "SS-1-Server2"
}

// The "data" part of the avengers response for the Strategy screen.
interface AvengersStrategyData {
  deposits: number | string;                       // the active strategy balance
  levelActivationTimes: Record<string, number | string | null>; // per level: ms since epoch (or a date-time), null when not activated
  recentOrders: AvengersRecentOrder[];
}

// One recent order, read for the Strategy screen.
export interface StrategyOrder {
  type: string;
  amount: number;
  timestamp: number;             // ms since epoch
  senderUserId: string;
  description: string | null;
  userLevel: string;
  server: string | null;
}

// What the Strategy screen needs from the strategy response.
export interface StrategyInfo {
  deposits: number;
  levelActivationTimes: Record<string, number | null>;
  recentOrders: StrategyOrder[];
}

// The "data" part of the convert-earnings response: the transfer that was made.
interface AvengersConvertData {
  transactionId: string;
  type: string;
  senderUserId: string;
  reciverUserId: string;
  amount: string;
}

// What the convert-earnings call returns: the server's message and the transfer's id and amount.
export interface ConvertEarningsResult {
  message: string;
  transactionId: string;
  amount: number;
}

// The "data" part of the teams response (POST /avengers with screen "teams").
interface AvengersTeamGeneration {
  members: number;
  effectiveMembers: number;
  structuralVolume: number | string;
  dailyPartnerReward: number | string;
}
interface AvengersTeamUser {
  userId: string;
  phone: string;             // digits only, without the country code
  registeredAt: string;      // ISO date-time
  userLevel?: string | null; // "Level1" to "Level4", or null for a member without a plan
  isDeposited?: boolean;     // true once the member has deposited: a valid member (only they earn points)
  depositAmount: number | string;
  teamCount: number | string;
}
interface AvengersTeamData {
  todaysNewMembers: number | string;
  todaysNewDepositors: number | string;
  totalPartnerPersonalCommission: number | string;
  totalPartnerDeposits: number | string;
  partnerStatistics?: Record<string, AvengersTeamGeneration>; // genOne to genSix
  teamList?: Record<string, { members: number; users: AvengersTeamUser[] }>; // genOne to genSix
}

// One generation's numbers on the Partners screen (from partnerStatistics).
export interface TeamGeneration {
  n: number;          // 1 to 6
  t: number;          // members
  v: number;          // effective members
  vol: number;        // structural volume
  r: number;          // daily partner reward
}

// One member of the team list the API sends (for the generation in teamList).
export interface TeamUser {
  phone: string;
  registeredAt: number;      // ms since epoch
  userLevel: string | null;
  isDeposited: boolean;      // a valid member: only deposited members earn Points mall points
  depositAmount: number;
  teamCount: number;
}

// What the Partners screen needs from the teams response.
export interface TeamInfo {
  todayMembers: number;
  todayDepositors: number;
  personalCommission: number;
  totalDeposits: number;
  gens: TeamGeneration[];   // generations 1 to 6
  users: TeamUser[][];      // the team list of each generation (index 0 is generation 1)
}

const GEN_STAT_KEYS = ['genOne', 'genTwo', 'genThree', 'genFour', 'genFive', 'genSix'];

// The keys of the history response's gens object, in order: the first to sixth partner generation.
const GEN_KEYS = ['firstGen', 'secondGen', 'thirdGen', 'fourthGen', 'fifthGen', 'sixthGen'];

// One row of the history response's transactions: a reward (commission, bonus or strategy income), a deposit or a withdrawal.
interface AvengersHistoryRow {
  type: string;                        // "reward", "deposit" or "withdraw"
  amount: string | number;
  timestamp: string;                   // ISO date-time
  senderUserId?: string | null;        // the user the reward came from (rewards only)
  discription?: string | null;         // the API's spelling
  userLevel?: string | null;
  server?: string | null;
  adminReward?: boolean;               // true for a reward an admin sent
  transactionAccount?: TransactionAccount; // deposits only
  status?: string;                     // deposits and withdrawals
  reciverUserId?: string | null;       // transfers: the user who received it (the API's spelling)
  transactionId?: string;              // transfers, conversions, deposits and withdrawals
}

// The "data" part of the avengers response for the Assets screen.
interface AvengersHistoryData {
  gens?: Record<string, (string | number)[]>; // the user ids in each generation
  totalAssets: string;
  activeStrategy: string;
  flexibleWallet: string;
  todaysEarnings: string;
  cumulativeEarnings: string;
  transactions: AvengersHistoryRow[];
}

// One transaction the Assets screen reads.
export interface HistoryTransaction {
  type: string;                        // "reward", "deposit" or "withdraw"
  amount: number;
  timestamp: number;                   // ms since epoch
  senderUserId: string | null;
  description: string | null;
  userLevel: string | null;
  server: string | null;
  adminReward: boolean;
  transactionAccount: TransactionAccount | null;
  status: string | null;
  receiverUserId: string | null;       // transfers: the user who received it
  transactionId: string | null;
}

// What the Assets screen needs from the history response.
export interface AssetsHistory {
  totalAssets: number;
  activeStrategy: number;
  flexibleWallet: number;
  todaysEarnings: number;
  cumulativeEarnings: number;
  genOf: Record<string, number>;       // user id → partner generation (1 to 6), for the users in the gens lists
  transactions: HistoryTransaction[];
}

const toHistoryTransaction = (row: AvengersHistoryRow): HistoryTransaction => ({
  type: row.type,
  amount: Number(row.amount) || 0,
  timestamp: toEpochMs(row.timestamp) ?? 0,
  senderUserId: row.senderUserId == null ? null : String(row.senderUserId),
  description: row.discription ?? null,
  userLevel: row.userLevel ?? null,
  server: row.server ?? null,
  adminReward: row.adminReward === true,
  transactionAccount: row.transactionAccount ?? null,
  status: row.status ?? null,
  receiverUserId: row.reciverUserId == null ? null : String(row.reciverUserId),
  transactionId: row.transactionId ?? null,
});

// The "data" part of the withdraw response.
interface AvengersWithdrawData {
  remainingBalance: number | string; // the balance left after this withdrawal
  withdrawId: string;                // the request id shown as "Request ID"
  withdrawAddress: string;           // the address the withdrawal was sent to
}

// What the withdrawal screen needs from that response.
export interface WithdrawalResult {
  remainingBalance: number;
  withdrawId: string;
  withdrawAddress: string;
}

// One payment received on a deposit address: an entry of "txs" in the payin-status response.
interface AvengersPayinTx {
  date: number;      // unix time in seconds
  amount: number;
  status: string;    // "confirmed" when the payment is final
  tx_hash: string;
  network: string;
  currency: string;
}

// The payin-status response. Only order_id and txs are used; the other fields are already known from the confirm call.
interface AvengersPayinStatus {
  success: boolean;
  message?: string;
  data: {
    order_id: string;
    status: string;  // "waiting" while the payment is pending
    txs: AvengersPayinTx[];
  };
}

// A payment the network has confirmed.
export interface ConfirmedPayment {
  amount: number;
  txHash: string;
  date: number;  // unix time in seconds
  network: string;
  currency: string;
}

// What the payment check returns: the order id, the status, and the confirmed payment if there is one.
export interface PayinStatus {
  orderId: string;
  status: string;
  confirmedPayment: ConfirmedPayment | null;
}

const CHAIN_BY_ACCOUNT_ID: Record<string, string> = { BSC: 'BEP20', TRON: 'TRC20' };

// The live banners of one kind, in the order the API gives them (sort_order).
const liveBanners = (banners: AvengersBanner[], kind: BannerKind) =>
  banners
    .filter((banner) => banner.kind === kind && banner.is_live)
    .sort((first, second) => first.sort_order - second.sort_order)
    .map((banner) => ({ title: banner.title, subtitle: banner.subtitle }));

const toHomeScreenData = (data: AvengersHomeData): HomeScreenData => ({
  activeBalance: Number(data.totalDeposits) || 0,
  todayCommission: Number(data.userTodaysCommission) || 0,
  referralLink: data.refferalLink || '',
  referralCode: data.refferalCode || '',
  email: data.email || '',
  popupBanners: liveBanners(data.banners || [], 'popup'),
  homeBanners: liveBanners(data.banners || [], 'home'),
  announcements: liveBanners(data.banners || [], 'announcement').map((banner) => banner.title).filter((title) => title.trim()),
});

// Keeps only the digits of a phone number, e.g. "+91 86885-20268" -> "918688520268".
const digitsOnly = (value: string): string => String(value || '').replace(/\D/g, '');

// Sends a JSON POST to the journey API. Returns the parsed body, or throws a UserApiError with the server's message.
// Every journey call shows the loader.
function postToJourneyApi(path: string, body: unknown): Promise<any> {
  return tracked(() => sendJourneyPost(path, body));
}

async function sendJourneyPost(path: string, body: unknown): Promise<any> {
  let response: Response;
  try {
    response = await fetch(environment.journeyApiUrl + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    throw new UserApiError('Cannot reach the server. Check your connection and try again.', 0);
  }
  const json = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new UserApiError(json.message || 'Something went wrong. Please try again.', response.status);
  }
  return json;
}

// Sends a GET to the journey API (no token, as the payment-status call needs none). Returns the parsed body or throws a UserApiError.
async function sendJourneyGet(path: string): Promise<any> {
  let response: Response;
  try {
    response = await fetch(environment.journeyApiUrl + path, { method: 'GET' });
  } catch {
    throw new UserApiError('Cannot reach the server. Check your connection and try again.', 0);
  }
  const json = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new UserApiError(json.message || 'Something went wrong. Please try again.', response.status);
  }
  return json;
}

// A JWT is three parts separated by dots. The middle part is base64-encoded JSON that includes "exp"
// (the expiry time in seconds). This reads that expiry time and converts it to milliseconds.
function tokenExpiryMs(token: string): number {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const details = JSON.parse(atob(base64));
    if (typeof details.exp === 'number') return details.exp * 1000;
  } catch {
    // Not a readable token: use the default lifetime below.
  }
  return Date.now() + ONE_DAY_MS;
}

// Saves the session in sessionStorage. If storage is blocked, the user stays signed in until the page is reloaded.
function saveSession(session: JourneySession): void {
  try {
    sessionStorage.setItem(JOURNEY_SESSION_KEY, JSON.stringify(session));
  } catch {
    // storage unavailable
  }
}

// Reads the saved session. Returns null when there is none or its token has expired.
function readSession(): JourneySession | null {
  try {
    const stored = sessionStorage.getItem(JOURNEY_SESSION_KEY);
    if (!stored) return null;
    const session = JSON.parse(stored) as JourneySession;
    return session.expiresAt > Date.now() ? session : null;
  } catch {
    return null;
  }
}

// The links from GET /getSupportLink that the app uses before login ('' when the API sends none).
export interface SupportLinks {
  telegramSupport: string; // telegramLinkTwo: the support icon in every screen's header
  forgotPassword: string;  // telegramLinkFour: "Contact customer care" in the Forgot password popup
}

// The "data" part of the profile response (POST /avengers with screen "profile").
interface AvengersProfileData {
  phoneNumber: string;          // digits only, without the country code
  countryCode: string;          // the country as an ISO code, e.g. "in"
  userId: string;
  todaysEarnings: number | string;
  cumulativeIncome: number | string;
  telegramLinkOne?: string;     // Profile › Support › WhatsApp support
  telegramLinkTwo?: string;     // Profile › Support › Telegram support
  telegramLinkThree?: string;   // Profile › Support › Stay updated: Telegram channel
  kycData?: AvengersKycRecord | null; // the submitted KYC; { status: "Not Submited" } when there is none
}

// The KYC record in the profile response.
interface AvengersKycRecord {
  status?: string;            // "pending", "approved", "Not Submited", ...
  nationality?: string;
  name?: string;
  certificateType?: string;
  certificateNumber?: string;
}

// The KYC the profile response gives: the status and the submitted details (empty when none was submitted).
export interface KycRecord {
  status: string;
  nationality: string;
  name: string;
  certificateType: string;
  certificateNumber: string;
}

// What the Profile screen needs from the profile response.
export interface ProfileInfo {
  phone: string;
  countryIso: string;
  userId: string;
  todayEarnings: number;
  cumulativeIncome: number;
  kyc: KycRecord;
  whatsappSupport: string;  // telegramLinkOne: the WhatsApp support tile ('' when the API sends none)
  telegramSupport: string;  // telegramLinkTwo: "Message our support desk" ('' when the API sends none)
  telegramChannel: string;  // telegramLinkThree: "Official news and announcements" ('' when the API sends none)
}

export class JourneyApi {
  // Creates the account. The register response has no token, so we log in right after to get one.
  async register(form: RegisterForm): Promise<JourneySession> {
    const phone = digitsOnly(form.phone);
    const body: Record<string, string> = {
      countryIso: form.countryIso,
      phone,
      email: form.email.trim(),
      password: form.password,
      passcode: form.fundPassword,
    };
    if (form.inviteCode) body.refferedCode = form.inviteCode; // optional: only sent when a referral link gave a code

    const created = await postToJourneyApi('/create-account', body);
    const session = await this.login({ phone, countryIso: form.countryIso, password: form.password });
    const withReferral: JourneySession = {
      ...session,
      userId: String(created.data?.userId ?? session.userId),
      referralCode: created.data?.refferalCode ?? '',
    };
    saveSession(withReferral);
    return withReferral;
  }

  // Logs in with phone + country, or with email, and keeps the token.
  async login(credentials: LoginCredentials): Promise<JourneySession> {
    const json = await postToJourneyApi('/login', { ...credentials, isLogin: true });
    const details = json.data ?? {};
    if (!details.token) throw new UserApiError('Login failed. Please try again.', 0);
    if (details.isActiveUser === false) {
      throw new UserApiError('This account is not active. Please contact support.', 403);
    }

    const isPhoneLogin = 'phone' in credentials;
    const session: JourneySession = {
      token: details.token,
      userId: String(details.userId),
      email: details.email ?? '',
      phone: isPhoneLogin ? credentials.phone : '',
      countryIso: isPhoneLogin ? credentials.countryIso : '',
      referralCode: '',
      role: details.role ?? 'user',
      expiresAt: tokenExpiryMs(details.token),
    };
    saveSession(session);
    return session;
  }

  // The saved session, or null when nobody is signed in (or the token has expired).
  savedSession(): JourneySession | null {
    return readSession();
  }

  // The home screen data from the avengers API (POST /avengers with screen "home" and the saved userId).
  // Other screens will call the same endpoint with a different "screen" value.
  async loadHomeScreen(): Promise<HomeScreenData> {
    const session = readSession();
    if (!session) throw new UserApiError('Please log in again.', 401);
    const response = await this.authorizedRequest<{ data: AvengersHomeData }>(
      'POST', '/avengers', { screen: 'home', userId: session.userId }
    );
    return toHomeScreenData(response.data);
  }

  // The support links (GET /getSupportLink, no token). Called once when the app loads, before login.
  async loadSupportLinks(): Promise<SupportLinks> {
    const response = await sendJourneyGet('/getSupportLink');
    const data = response.data || {};
    return {
      telegramSupport: String(data.telegramLinkTwo || ''),
      forgotPassword: String(data.telegramLinkFour || ''),
    };
  }

  // The deposit networks and the minimum deposit (POST /avengers with screen "deposits").
  // Called every time a Deposit button opens the deposit screen.
  async loadDepositOptions(): Promise<DepositOption[]> {
    const session = readSession();
    if (!session) throw new UserApiError('Please log in again.', 401);
    const response = await this.authorizedRequest<{ data: AvengersDepositData }>(
      'POST', '/avengers', { screen: 'deposits', userId: session.userId }
    );
    const minimum = Number(response.data.minimumDeposit) || 0;
    return response.data.transactionAccounts.flatMap((account): DepositOption[] => {
      const chain = CHAIN_BY_ACCOUNT_ID[account.accountId];
      if (!chain) return []; // an account on a chain the app does not know is not offered
      return [{ optionId: `${account.name}-${chain}`, coin: account.name, chain, minimum, account }];
    });
  }

  // Asks for the deposit address for this amount and network (POST /confirm). The address and QR code are shown in the QR popup.
  async confirmDeposit(amount: number, account: TransactionAccount): Promise<DepositAddress> {
    const session = readSession();
    if (!session) throw new UserApiError('Please log in again.', 401);
    const response = await this.authorizedRequest<{ data: AvengersConfirmData }>(
      'POST', '/confirm', { userId: session.userId, amount, transactionAccount: account }
    );
    return toDepositAddress(response.data);
  }

  // Buys a plan (POST /purchaseNow). level is "free" for the free trial, or "Level1" to "Level4". userId is sent as a number, as the API expects.
  async purchaseNow(level: string): Promise<PurchaseResult> {
    const session = readSession();
    if (!session) throw new UserApiError('Please log in again.', 401);
    const response = await this.authorizedRequest<{
      message: string;
      data: { Level: string; purchaseAmount: number | string; orderId?: string | number };
    }>('POST', '/purchaseNow', { userId: Number(session.userId), Level: level });
    return {
      message: response.message || 'Purchased',
      level: response.data?.Level || level,
      purchaseAmount: Number(response.data?.purchaseAmount) || 0,
      orderId: String(response.data?.orderId ?? ''),
    };
  }

  // Places a strategy order (POST /activateGame). level is "free" (BI Core) or "Level1" to "Level4"; server is the chosen
  // server, e.g. "GS-0-Server2". The activation time in the response locks that level for 24 hours on the Strategy screen.
  async activateGame(level: string, server: string): Promise<ActivateGameResult> {
    const session = readSession();
    if (!session) throw new UserApiError('Please log in again.', 401);
    const response = await this.authorizedRequest<{ message?: string; data?: AvengersActivateData }>(
      'POST', '/activateGame', { userId: Number(session.userId), level, server }
    );
    const data = response.data;
    if (!data) throw new UserApiError(response.message || 'The order could not be placed. Please try again.', 0);
    return {
      orderId: String(data.orderId ?? ''),
      totalIncome: Number(data.TotalIncome) || 0,
      userIncome: Number(data.userIncome) || 0,
      freeTrialAvailable: data.isFreeTrialAvailable === true,
      levelActivatedAt: {
        Level1: toEpochMs(data.firstLevelActivatedTime),
        Level2: toEpochMs(data.secondLevelActivatedTime),
        Level3: toEpochMs(data.thirdLevelActivatedTime),
        Level4: toEpochMs(data.fourthLevelActivatedTime),
      },
    };
  }

  // The Subscription screen's data (POST /avengers with screen "game"): the free-trial flag, the current level,
  // the partner invitations and the account amount.
  async loadSubscriptionInfo(): Promise<SubscriptionInfo> {
    const session = readSession();
    if (!session) throw new UserApiError('Please log in again.', 401);
    const response = await this.authorizedRequest<{ data: AvengersGameData }>(
      'POST', '/avengers', { screen: 'game', userId: session.userId }
    );
    return {
      freeTrialAvailable: response.data.isFreeTrialAvailable === true,
      currentLevel: String(response.data.currectLevel || 'free'),
      activatedLevels: Array.isArray(response.data.activatedLevels) ? response.data.activatedLevels.map(String) : null,
      invites: Number(response.data.invites) || 0,
      amount: Number(response.data.amount) || 0,
    };
  }

  // The Strategy screen's data (POST /avengers with screen "strategy"): the active balance, when each level was
  // activated (the 24-hour order cycle starts there) and the recent orders.
  async loadStrategyInfo(): Promise<StrategyInfo> {
    const session = readSession();
    if (!session) throw new UserApiError('Please log in again.', 401);
    const response = await this.authorizedRequest<{ data: AvengersStrategyData }>(
      'POST', '/avengers', { screen: 'strategy', userId: session.userId }
    );
    const activation = response.data.levelActivationTimes || {};
    return {
      deposits: Number(response.data.deposits) || 0,
      levelActivationTimes: Object.fromEntries(
        Object.entries(activation).map(([level, value]) => [level, toEpochMs(value)])
      ),
      recentOrders: (response.data.recentOrders || []).map((order) => ({
        type: order.type,
        amount: Number(order.amount) || 0,
        timestamp: toEpochMs(order.timestamp) ?? 0,
        senderUserId: String(order.senderUserId),
        description: order.discription ?? null,
        userLevel: String(order.userLevel || 'free'),
        server: order.server ?? null,
      })),
    };
  }

  // Moves money with the convert-earnings API (POST /convert-earnings). "isTransfer" sends to another user (receiverUserId is
  // that user); "isConverted" moves Flexible earnings to the deposit wallet (receiverUserId is the user's own id).
  // The passcode is the fund password.
  async convertEarnings(request: { type: 'isTransfer' | 'isConverted'; amount: number; receiverUserId: string; passcode: string }): Promise<ConvertEarningsResult> {
    const session = readSession();
    if (!session) throw new UserApiError('Please log in again.', 401);
    const response = await this.authorizedRequest<{ message?: string; data?: AvengersConvertData }>(
      'POST', '/convert-earnings', {
        type: request.type,
        amount: request.amount,
        userId: session.userId,
        reciverUserId: request.receiverUserId,
        passcode: request.passcode,
      }
    );
    return {
      message: response.message || 'Transfer successful',
      transactionId: String(response.data?.transactionId ?? ''),
      amount: Number(response.data?.amount) || request.amount,
    };
  }

    // The Profile screen's data (POST /avengers with screen "profile"): the phone and country, the user id (shown as the UUID),
  // today's and cumulative earnings, and the Telegram links of the Support sheet. Called when the Profile screen opens.
  async loadProfileInfo(): Promise<ProfileInfo> {
    const session = readSession();
    if (!session) throw new UserApiError('Please log in again.', 401);
    const response = await this.authorizedRequest<{ data: AvengersProfileData }>(
      'POST', '/avengers', { screen: 'profile', userId: session.userId }
    );
    const data = response.data;
    return {
      phone: String(data.phoneNumber || ''),
      countryIso: String(data.countryCode || ''),
      userId: String(data.userId || session.userId),
      todayEarnings: Number(data.todaysEarnings) || 0,
      cumulativeIncome: Number(data.cumulativeIncome) || 0,
      kyc: {
        status: String(data.kycData?.status || ''),
        nationality: String(data.kycData?.nationality || ''),
        name: String(data.kycData?.name || ''),
        certificateType: String(data.kycData?.certificateType || ''),
        certificateNumber: String(data.kycData?.certificateNumber || ''),
      },
      whatsappSupport: String(data.telegramLinkOne || ''),
      telegramSupport: String(data.telegramLinkTwo || ''),
      telegramChannel: String(data.telegramLinkThree || ''),
    };
  }

  // Changes the login password (POST /change-password). The server checks the current password.
  async changePassword(currentPassword: string, newPassword: string, confirmPassword: string): Promise<void> {
    const session = readSession();
    if (!session) throw new UserApiError('Please log in again.', 401);
    await this.authorizedRequest('POST', '/change-password', {
      userId: session.userId, currentPassword, newPassword, confirmPassword,
    });
  }

  // Sends the KYC form (POST /submitKycRequest): the nationality, the name, the certificate type and number, and the user id.
  // The photos are not sent. Returns the status the API gives (e.g. "pending").
  async submitKycRequest(request: { nationality: string; name: string; certificateType: string; certificateNumber: string }): Promise<string> {
    const session = readSession();
    if (!session) throw new UserApiError('Please log in again.', 401);
    const response = await this.authorizedRequest<{ message?: string; data?: { status?: string } }>(
      'POST', '/submitKycRequest', { userId: session.userId, ...request }
    );
    return response.data?.status || 'pending';
  }

// The Partners screen's data (POST /avengers with screen "teams"): today's new members and depositors, the commission and
  // deposits, the six generations, and the team list (the API sends the list for one generation).
  async loadTeamInfo(): Promise<TeamInfo> {
    const session = readSession();
    if (!session) throw new UserApiError('Please log in again.', 401);
    const response = await this.authorizedRequest<{ data: AvengersTeamData }>(
      'POST', '/avengers', { screen: 'teams', userId: session.userId }
    );
    const data = response.data;
    const stats = data.partnerStatistics ?? {};
    return {
      todayMembers: Number(data.todaysNewMembers) || 0,
      todayDepositors: Number(data.todaysNewDepositors) || 0,
      personalCommission: Number(data.totalPartnerPersonalCommission) || 0,
      totalDeposits: Number(data.totalPartnerDeposits) || 0,
      gens: GEN_STAT_KEYS.map((key, index) => {
        const gen = stats[key];
        return {
          n: index + 1,
          t: Number(gen?.members) || 0,
          v: Number(gen?.effectiveMembers) || 0,
          vol: Number(gen?.structuralVolume) || 0,
          r: Number(gen?.dailyPartnerReward) || 0,
        };
      }),
      users: GEN_STAT_KEYS.map((key) => (data.teamList?.[key]?.users ?? []).map((user) => ({
        phone: String(user.phone || ''),
        registeredAt: toEpochMs(user.registeredAt) ?? 0,
        userLevel: user.userLevel ?? null,
        isDeposited: user.isDeposited === true,
        depositAmount: Number(user.depositAmount) || 0,
        teamCount: Number(user.teamCount) || 0,
      }))),
    };
  }

  // The Assets screen's data (POST /avengers with screen "history"): the balances, the partner generations and the transactions.
  async loadAssetsHistory(): Promise<AssetsHistory> {
    const session = readSession();
    if (!session) throw new UserApiError('Please log in again.', 401);
    const response = await this.authorizedRequest<{ data: AvengersHistoryData }>(
      'POST', '/avengers', { screen: 'history', userId: session.userId }
    );
    const data = response.data;
    const genOf: Record<string, number> = {};
    GEN_KEYS.forEach((key, index) => {
      for (const id of data.gens?.[key] ?? []) genOf[String(id)] = index + 1;
    });
    return {
      totalAssets: Number(data.totalAssets) || 0,
      activeStrategy: Number(data.activeStrategy) || 0,
      flexibleWallet: Number(data.flexibleWallet) || 0,
      todaysEarnings: Number(data.todaysEarnings) || 0,
      cumulativeEarnings: Number(data.cumulativeEarnings) || 0,
      genOf,
      transactions: (data.transactions || []).map(toHistoryTransaction),
    };
  }

  // The withdrawal screen's data (POST /avengers with screen "withdrawal"): the available balance and the saved address.
  async loadWithdrawalInfo(): Promise<WithdrawalInfo> {
    const session = readSession();
    if (!session) throw new UserApiError('Please log in again.', 401);
    const response = await this.authorizedRequest<{ data: AvengersWithdrawalData }>(
      'POST', '/avengers', { screen: 'withdrawal', userId: session.userId }
    );
    return {
      balance: Number(response.data.withdrawBalance) || 0,
      address: response.data.withdrawAddress || '',
      minimum: Number(response.data.minimumWithdraw) || 0,
    };
  }

  // Sends a withdrawal request (POST /withdraw) with the amount, the fund password (sent as passcode) and the wallet address.
  async submitWithdrawal(request: { amount: number; passcode: string; withdrawAddress: string }): Promise<WithdrawalResult> {
    const session = readSession();
    if (!session) throw new UserApiError('Please log in again.', 401);
    const response = await this.authorizedRequest<{ data: AvengersWithdrawData }>(
      'POST', '/withdraw', { userId: session.userId, ...request }
    );
    return {
      remainingBalance: Number(response.data.remainingBalance) || 0,
      withdrawId: String(response.data.withdrawId || ''),
      withdrawAddress: response.data.withdrawAddress || '',
    };
  }

  // Checks the payment of one deposit (GET /payin-status/{trackId}). A confirmed transaction in "txs" means the payment succeeded.
  // showLoader is set for the check made when the user taps "I have made the payment"; the background checks stay silent.
  async payinStatus(trackId: string, showLoader: boolean): Promise<PayinStatus> {
    const send = () => sendJourneyGet('/payin-status/' + encodeURIComponent(trackId));
    const json: AvengersPayinStatus = await (showLoader ? tracked(send) : send());
    if (!json.success) throw new UserApiError(json.message || 'Could not check the payment.', 0);
    const data = json.data;
    const confirmed = (data.txs || []).find((tx) => tx.status === 'confirmed');
    return {
      orderId: data.order_id || '',
      status: data.status || '',
      confirmedPayment: confirmed
        ? { amount: Number(confirmed.amount) || 0, txHash: confirmed.tx_hash || '', date: confirmed.date, network: confirmed.network || '', currency: confirmed.currency || '' }
        : null,
    };
  }

  // Forgets the session in this browser tab.
  signOut(): void {
    try {
      sessionStorage.removeItem(JOURNEY_SESSION_KEY);
    } catch {
      // nothing to clear
    }
  }

  // For the journey APIs you will share later: a call that sends the saved token.
  // If the server answers 401 (token no longer valid), the saved session is removed. Shows the loader.
  authorizedRequest<T>(method: 'GET' | 'POST' | 'PUT' | 'PATCH', path: string, body?: unknown): Promise<T> {
    return tracked(() => this.sendAuthorized<T>(method, path, body));
  }

  private async sendAuthorized<T>(method: 'GET' | 'POST' | 'PUT' | 'PATCH', path: string, body?: unknown): Promise<T> {
    const session = readSession();
    if (!session) throw new UserApiError('Please log in again.', 401);

    const headers: Record<string, string> = { Authorization: `Bearer ${session.token}` };
    if (body !== undefined) headers['Content-Type'] = 'application/json';

    let response: Response;
    try {
      response = await fetch(environment.journeyApiUrl + path, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    } catch {
      throw new UserApiError('Cannot reach the server. Check your connection and try again.', 0);
    }
    const json = await response.json().catch(() => ({}));
    if (response.status === 401) this.signOut();
    if (!response.ok) {
      throw new UserApiError(json.message || 'Something went wrong. Please try again.', response.status);
    }
    return json as T;
  }
}

export const journeyApi = new JourneyApi();

// Journey session -> the user object the screens read. userId is shown as the UUID; the referral code as "code".
export const toScreenUserFromSession = (session: JourneySession) => ({
  iso: session.countryIso,
  phone: session.phone,
  email: session.email,
  uuid: session.userId,
  code: session.referralCode,
  name: session.email.split('@')[0],
});

// ---------- 2. Legacy server (this project's Express API) ----------
// Only the public content is used now. The other calls are placeholders for screens whose APIs are not given yet;
// they are sent without a login token, so the server answers "Please log in".

export class UserApi {
  private readonly baseUrl = environment.apiUrl + '/app';

  // Placeholders until the APIs for these screens are given.
  me() {
    return this.request<any>('GET', '/me');
  }

  wallets() {
    return this.request<any>('GET', '/wallets');
  }

  bills(filter: string) {
    return this.request<any[]>('GET', '/bills?type=' + encodeURIComponent(filter));
  }

  transfer(form: { mode: 'user' | 'wallet'; recipientUuid?: string; amount: number; fundPassword: string }) {
    return this.request<any>('POST', '/transfers', form);
  }

  kycStatus() {
    return this.request<any>('GET', '/kyc');
  }

  submitKyc(form: { nationality: string; fullName: string; idType: string; idNumber: string; frontImage: string; backImage: string }) {
    return this.request<any>('POST', '/kyc', form);
  }

  changePassword(currentPassword: string, newPassword: string) {
    return this.request<any>('POST', '/auth/password', { currentPassword, newPassword });
  }

  // Sends one request to the legacy server and returns its JSON, or throws a UserApiError.
  // Every other legacy call shows the loader.
  private request<T>(method: string, path: string, body?: unknown): Promise<T> {
    return tracked(() => this.sendRequest<T>(method, path, body));
  }

  private async sendRequest<T>(method: string, path: string, body?: unknown): Promise<T> {
    const headers: Record<string, string> = {};
    if (body !== undefined) headers['Content-Type'] = 'application/json';

    let response: Response;
    try {
      response = await fetch(this.baseUrl + path, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    } catch {
      throw new UserApiError('Cannot reach the server. Check your connection and try again.', 0);
    }

    const json = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new UserApiError(json.message || 'Something went wrong. Please try again.', response.status);
    }
    return json as T;
  }
}

export const userApi = new UserApi();

// ---------- 3. Shapes used by the screens ----------

// Server profile (legacy) -> the user object the screens read.
export const toScreenUser = (profile: any) => ({
  iso: profile.countryIso,
  phone: profile.phone,
  email: profile.email || '',
  uuid: profile.uuid,
  code: profile.inviteCode,
  name: profile.name,
});

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const formatBillDate = (isoDate: string): string => {
  const date = new Date(isoDate);
  return `${MONTHS[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
};

// Ledger line -> bill row. Server "kinds" are grouped into the bill filters the screens show.
const BILL_TYPE_BY_KIND: Record<string, string> = {
  recharge: 'Recharge',
  withdrawal: 'Withdrawal',
  withdrawal_refund: 'Withdrawal',
  transfer_in: 'Transfer',
  transfer_out: 'Transfer',
  wallet_transfer_in: 'Transfer',
  wallet_transfer_out: 'Transfer',
  admin_adjustment: 'Recharge',
};
const BILL_STATUS_TEXT: Record<string, string> = {
  Pending: 'Under review',
  Paid: 'Completed',
  Completed: 'Completed',
  Rejected: 'Rejected',
  Refunded: 'Refunded',
};

export const toScreenBill = (row: any) => ({
  type: BILL_TYPE_BY_KIND[row.kind] || 'Recharge',
  title: row.note || row.kind,
  date: formatBillDate(row.createdAt),
  amt: Number(row.amount),
  status: BILL_STATUS_TEXT[row.status] || 'Completed',
});
