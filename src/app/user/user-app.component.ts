// The B-Infinity user app (the customer "journey"), served at "/".
//
// How it is built – read this first:
//   - The screens (user-app.html), the styles (user-app.css) and the logic (user-logic.ts) are GENERATED from
//     prototypes/b-infinity-prototype.html by tools/convert.js. Don't edit those three files by hand.
//   - user-logic.ts is the prototype's own code: a class with `state`, `setState()` and `renderVals()`.
//     `renderVals()` returns a "view model" – every value and click handler the screens need.
//   - This component connects that generated code to Angular:
//       state changes → `version` goes up → `vm` (the view model) is recalculated → the template re-renders.
//     It also zooms the 402px-wide design to fit any phone, and hands admin logins over to the admin panel.
//
// Map of this file (top to bottom):
//   1. Sizes and timers             – the numbers at the top (phone width, coin size, refresh times)
//   2. Fields                       – the variables this component keeps
//   3. Backend calls and routing    – register/login (an admin role opens the dashboard, a user role continues),
//                                     deposits, withdrawals, transfers, KYC, password; ticker, banner and popup helpers
//   4. Screen rendering             – vm, uShow()/uSync(), Angular lifecycle hooks, placeResultCoin(), fit(), bindRefs()
import { AfterViewChecked, AfterViewInit, ChangeDetectorRef, Component, ElementRef, OnDestroy, ViewEncapsulation, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AdminAuthService } from '../core/admin-auth.service';
import { UserAppLogic } from './user-logic';
import { UMorphDirective } from './user-morph.directive';
import { ProgressBarComponent, LoaderComponent } from '../components/loader.component';
import { LoadingService } from '../core/loading';
import { PageTranslator, savedLanguage } from './user-i18n';
import { userApi, journeyApi, ActivateGameResult, AssetsHistory, DepositOption, SupportLinks, HistoryTransaction, JourneySession, KycRecord, PayinStatus, StrategyInfo, StrategyOrder, SubscriptionInfo, TeamInfo, TeamUser, connectLoadingIndicator, formatBillDate, toScreenBill, toScreenUser, toScreenUserFromSession } from './user-api';

// The prototype screens are designed 402px wide. On phones (≤ 600px) the screen is zoomed to the phone's width;
// on wider screens it is shown as a centred 402px column at normal size.
const DESIGN_WIDTH = 402;
const PHONE_MAX = 600;

// Order result screen (see placeResultCoin). In the 874px-tall design the coin rests centred 128px from the top
// at 72% size, above the result card. These numbers describe that layout.
const RESULT_CARD_BOTTOM_GAP = 22;        // card's distance from the bottom of the screen
const MIN_SPACE_FOR_COIN = 92;            // space always left free above the card
const RESULT_CARD_BOTTOM_PADDING = 16;    // card's bottom padding (removed from scrollHeight when measuring)
const ROOM_NEEDED_FOR_DESIGN_COIN = 198;  // card top below this → the coin needs to move/shrink
const COIN_SIZE = 150;                    // coin diameter at 100% scale
const COIN_MAX_SCALE = 0.72;              // the design's scale for the resting coin
const COIN_MIN_SCALE = 0.4;               // never shrink the coin below this
const COIN_VERTICAL_MARGIN = 24;          // total space kept around the coin when sizing it
const COIN_TOP_MARGIN = 8;                // minimum gap between the coin and the top of the screen

// How often the app asks for a deposit's status while it waits.
const DEPOSIT_POLL_MS = 5 * 1000;

// The four networks the deposit screen can show, in the screen's order (coin-chain labels).
const DEPOSIT_NETWORK_IDS = ['USDT-TRC20', 'USDT-BEP20', 'USDC-BEP20', 'ETH-BEP20'];
// The plan names by index (same names as the prototype's VL()).
const PLAN_NAMES = ['BI Core', 'BI Prime', 'BI Elite', 'BI Apex', 'BI Ace'];
const DAY_MS = 24 * 60 * 60 * 1000;
// The KYC status the screens use, from the API's kycStatus: pending shows "under review", approved or verified shows
// "verified", and anything else (none, rejected, empty) lets the user fill in the form.
const kycStatusOf = (status: string): 'none' | 'pending' | 'verified' => {
  const value = status.toLowerCase();
  if (value === 'pending') return 'pending';
  if (value === 'approved' || value === 'verified') return 'verified';
  return 'none';
};
// The status shown under a billing row, in the prototype's words: a finished status ("paid", "approved", "completed")
// shows the row's done word ("Completed" for withdrawals, "Credited" for deposits), "pending" and "rejected" show as they
// are. When the API sends no status, the row shows the fallback.
const BILL_PENDING_WORDS: Record<string, string> = { pending: 'Pending', rejected: 'Rejected' };
const DONE_STATUSES = ['paid', 'approved', 'completed', 'credited'];
const billStatusOf = (status: string | null, fallback: string, doneWord = 'Completed', pendingWord = 'Pending'): string => {
  if (!status) return fallback;
  const key = status.toLowerCase();
  if (DONE_STATUSES.includes(key)) return doneWord;
  if (key === 'pending') return pendingWord;
  return BILL_PENDING_WORDS[key] ?? status;
};
// A welcome (trial) bonus is marked by its description; its income is shown as Trial Income, not Daily strategy earnings.
const isWelcomeBonus = (row: any): boolean => /welcome/i.test(String(row.description ?? ''));
// The yield rate applied to a strategy order, in percent, per level sent to the activateGame API.
const YIELD_RATE_BY_LEVEL: Record<string, number> = { free: 0, Level1: 1.6, Level2: 1.8, Level3: 2, Level4: 2.25 };
// The platform fee per level, in percent of the order's total income (net income = total income − platform fee).
const FEE_RATE_BY_LEVEL: Record<string, number> = { free: 0, Level1: 0.5, Level2: 1, Level3: 1, Level4: 1 };
// The BI Core free trial order's income (USDT): its total income and profit, with no platform fee.
const TRIAL_INCOME = 3;
// Used by the header support icon and "Contact customer care" until the getSupportLink API answers (or if it fails).
const FALLBACK_SUPPORT_URL = 'https://t.me/BeyondInfinity_BI';
// The order amount per level (USDT). It is static for each level, not the account balance.
const ORDER_AMOUNT_BY_LEVEL: Record<string, number> = { Level1: 70, Level2: 230, Level3: 540, Level4: 1100 };

// The API's currectLevel as a plan index: "free" is 0 (no paid level yet); "Level1" to "Level4" are B1 to B4 (indexes 1 to 4).
const levelIndexOf = (currentLevel: string): number => {
  const digits = String(currentLevel || '').match(/\d+/);
  return digits ? Math.min(4, Number(digits[0])) : 0;
};

// How long a deposit address stays valid in the QR popup (the prototype's 30 minutes; the API sends no expiry).
const DEPOSIT_ADDRESS_MS = 30 * 60 * 1000;

// The airdrop popup's four slides: the prototype's text, used only when the API gives no popup text for that slide.
const PROTOTYPE_POPUP_SLIDES = [
  { title: '100,000 USDT giveback', sub: 'Complete KYC and make one deposit to share the pool.' },
  { title: 'Up to 3.2% daily yield', sub: 'Unlock QS-2 servers with 60-minute faster cycles.' },
  { title: 'Invite friends, earn 10%', sub: 'Get commission on every level-1 deposit your partners make.' },
  { title: 'One order. Daily profit.', sub: 'Create your strategy order every 24 hours from Strategy.' },
];

@Component({
  selector: 'app-user',
  standalone: true,
  imports: [UMorphDirective, ProgressBarComponent, LoaderComponent],
  templateUrl: './user-app.html',
  styleUrl: './user-app.css',
  encapsulation: ViewEncapsulation.None, // the generated CSS is written for the whole page, like the prototype
  preserveWhitespaces: true,             // keep spaces between inline elements, like the prototype's runtime
})
export class UserAppComponent extends UserAppLogic implements AfterViewInit, AfterViewChecked, OnDestroy {
  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  // Shows the user journey in the language picked in the Language sheet (state.lang); see user-i18n.ts.
  private translator = new PageTranslator();
  private changeDetector = inject(ChangeDetectorRef);
  private router = inject(Router);
  private adminAuth = inject(AdminAuthService);
  // The same loading counter the admin uses: the top bar and the spinner read it (see the template wrapper in convert.js).
  readonly loading = inject(LoadingService);

  // ---- 2. Fields ----
  // Cache for the view model (vm): it is rebuilt only when the state version changes.
  private vmVersion = -1;      // the state version the cached view model was built from
  private vmCache: any = null; // the cached view model
  private lastVersion = -1;    // the state version we last ran componentDidUpdate for
  private fitScreen = () => this.fit(); // the same function every time, so the resize listener can be removed

  // Set by placeResultCoin(); the generated logic reads them (undefined = use the prototype's values).
  resCoinY: number | undefined;
  resCoinScale: number | undefined;

  // The home screen data from the avengers API (see loadHome): banner and popup texts.
  apiContent: any = null;
  // The deposit networks and minimum from the deposits API; set each time a Deposit button opens the sheet.
  depositOptions: DepositOption[] | null = null;
  private depositTimer: ReturnType<typeof setInterval> | undefined;  // checks a waiting deposit every few seconds
  private placingOrder = false; // true while an Order now call is running (a second tap is ignored)
  private orderAnimationTimers: ReturnType<typeof setTimeout>[] = []; // the order animation's caption steps and end
  // True once the profile has been read; the KYC screen then uses the KYC data from it instead of calling the API again.
  private profileLoaded = false;
  // The recent orders from the last strategy load. Order logs ("View all") reuses them instead of calling the API again.
  private strategyOrdersCache: StrategyOrder[] | null = null;
  // The history data from the last Assets load. Billing history ("View all") reuses it instead of calling the API again.
  private historyCache: AssetsHistory | null = null;
  // The links from the getSupportLink API, read once when the app loads (null until it answers).
  private supportLinks: SupportLinks | null = null;

  // Runs once when Angular creates the component.
  constructor() {
    // "?mode=login" (e.g. after being redirected from /admin) skips the splash and opens the login form.
    const opensOnLogin = inject(ActivatedRoute).snapshot.queryParamMap.get('mode') === 'login';
    super({ startScreen: opensOnLogin ? 'login' : 'splash', accent: 'Blue', motion: true, maintenance: false });
    // Every journey and legacy API call now counts on this loader (shown by the top bar and the spinner).
    connectLoadingIndicator(this.loading);
  }

  // ---- 3. Backend calls and routing after login (they use userApi / journeyApi from user-api.ts) ----

  // Runs once the screens exist: restores a saved sign-in and loads its home data.
  private connectToBackend(): void {
    // The support links come first: they are used on the screens before login. If the call fails, the fallback link is used.
    journeyApi.loadSupportLinks()
      .then((links) => (this.supportLinks = links))
      .catch(() => (this.supportLinks = null));
    // A sign-in saved in sessionStorage brings the user straight back to the home screen.
    const session = journeyApi.savedSession();
    if (session?.role === 'admin') {
      this.router.navigateByUrl('/admin');
    } else if (session) {
      this.setState({ user: toScreenUserFromSession(session) });
      this.loadHome()
        .then(() => super.go('home'))
        .catch((error) => this.toast(error.message));
    }
  }

  // The header support icon opens telegramLinkTwo; "Contact customer care" in the Forgot password popup opens telegramLinkFour.
  override supportLink(which: 'header' | 'forgot'): string {
    const link = which === 'header' ? this.supportLinks?.telegramSupport : this.supportLinks?.forgotPassword;
    return link || FALLBACK_SUPPORT_URL;
  }

  // Loads the home screen from the avengers API: the balances, the referral link and the banner and popup texts.
  // Figures the API does not give yet are shown as 0 (not the prototype's demo numbers), and the old demo bills are cleared.
  loadHome(): Promise<void> {
    return journeyApi.loadHomeScreen().then((home) => {
      this.apiContent = {
        announcements: home.announcements, // the ticker lines (titles of the live announcements)
        popupBanners: home.popupBanners,
        homeBanners: home.homeBanners,
      };
      this.setState((state: any) => ({
        wallet: {
          ...state.wallet,
          active: home.activeBalance,          // "Active strategy balance" = totalDeposits
          today: home.todayCommission,         // "USDT today" = userTodaysCommission
          flexible: 0,
          cumulative: 0,
        },
        bills: [],
        user: {
          ...state.user,
          email: home.email || state.user?.email,
          code: home.referralCode,             // refferalCode
          referralLink: home.referralLink,     // refferalLink: the refer-a-friend popup copies this
        },
      }));
    });
  }

  // Loads profile, wallets, bills and KYC status from the server into the screens' state.
  async refreshAccount(): Promise<void> {
    const [profile, wallets, bills, kyc] = await Promise.all([
      userApi.me(), userApi.wallets(), userApi.bills('All'), userApi.kycStatus(),
    ]);
    this.setState((state: any) => ({
      user: toScreenUser(profile.user),
      // Earnings figures are not stored on the server yet, so they start at 0 instead of the prototype's demo numbers.
      wallet: { ...state.wallet, flexible: wallets.flexible, active: wallets.active, today: 0, cumulative: 0 },
      bills: bills.map(toScreenBill),
      kyc: { ...state.kyc, status: kyc.status },
    }));
  }

  // Register or login succeeded: call the avengers home API first, then open the home screen with the airdrop popup.
  afterSignIn(): void {
    const session = journeyApi.savedSession();
    if (!session) return this.toast('Please log in again');
    this.setState((state: any) => ({
      user: toScreenUserFromSession(session),
      login: { ...state.login, pwd: '' },
    }));
    this.loadHome()
      .then(() => {
        this.setState({ popupOpen: true });
        super.go('home');
      })
      .catch((error) => this.toast(error.message));
  }

  registerAccount(form: any, inviteCode: string): void {
    journeyApi.register({
      countryIso: form.iso, phone: form.phone, email: String(form.email).trim(),
      password: form.pwd, fundPassword: form.fund,
      inviteCode: inviteCode || '',
    })
      .then(() => {
        this.setState((state: any) => ({
          reg: { ...state.reg, phone: '', email: '', pwd: '', fund: '', captcha: '', emailTouched: false },
          captcha: this.genCaptcha(),
        }));
        this.afterSignIn();
        this.toast('Account created successfully');
      })
      .catch((error) => {
        this.setState((state: any) => ({ captcha: this.genCaptcha() }));
        this.toast(error.message);
      });
  }

  // Login form: a phone login sends phone + country; an email login sends the email.
  loginAccount(form: any): void {
    const isEmail = form.by === 'email';
    const email = String(form.email || '').trim();
    const password = String(form.pwd || '');
    const credentials = isEmail
      ? { email, password }
      : { phone: String(form.phone || '').replace(/\D/g, ''), countryIso: form.iso, password };
    journeyApi.login(credentials)
      .then((session) => this.openAfterLogin(session))
      .catch((error) => this.toast(error.message));
  }

  // The login response's role decides the destination: "admin" opens the admin dashboard,
  // anything else continues in the normal user journey.
  private openAfterLogin(session: JourneySession): void {
    if (session.role === 'admin') {
      this.adminAuth.startSessionWithToken(session.token, session.expiresAt);
      this.router.navigateByUrl('/admin');
      return;
    }
    this.afterSignIn();
  }

  // Log out: removes the saved login (sessionStorage) and forgets everything loaded for this user, so the next user
  // who logs in on this tab never sees the previous user's history, orders, profile, banners or deposit networks.
  signOut(): void {
    journeyApi.signOut();
    this.stopDepositWatch();
    this.historyCache = null;
    this.strategyOrdersCache = null;
    this.profileLoaded = false;
    this.apiContent = null;
    this.depositOptions = null;
    this.setState({
      user: null, popupOpen: false, tx: null, bills: [], authMode: 'login',
      wallet: { flexible: 0, active: 0, today: 0, cumulative: 0 },
    });
    this.go('auth');
    this.toast('You have been logged out');
  }

  savePassword(form: any): void {
    if (!form.next) return this.toast('Enter a new password');
    if (form.next !== form.confirm) return this.toast('New passwords do not match');
    journeyApi.changePassword(form.cur, form.next, form.confirm)
      .then(() => {
        this.setState({ sheet: null, pwdForm: { cur: '', next: '', confirm: '' } });
        this.toast('Login password updated');
      })
      .catch((error) => this.toast(error.message));
  }

  // Every Deposit button in the journey opens the deposit sheet (the generated code calls sheet('deposit')).
  // The networks and the minimum come from the deposits API, so the API is called first and the sheet opens after it.
  // The sheet always opens with an empty amount, so an amount from an earlier deposit (finished, or closed before
  // paying) is not shown again.
  override sheet(name: string, ctx?: any): void {
    if (name === 'withdraw') return this.openWithdrawSheet(ctx);
    if (name !== 'deposit') return super.sheet(name, ctx);
    journeyApi.loadDepositOptions()
      .then((options) => {
        const known = options.filter((option) => DEPOSIT_NETWORK_IDS.includes(option.optionId));
        if (!known.length) return this.toast('No deposit networks are available');
        this.depositOptions = known;
        this.setState((state: any) => ({ dep: { ...state.dep, amt: '' } }));
        super.sheet(name, ctx);
      })
      .catch((error) => this.toast(error.message));
  }

  // Opening the Subscription screen (bottom menu or its buttons) loads the plan data from the game avengers API first.
  // The current level sets which plans are owned; the amount and invitations feed the plan conditions.
  // The Strategy screen (the "markets" tab) needs the same plan data plus the strategy data, so it loads both first.
  override go(screen: string, extra?: any): void {
    // Home (the bottom Home tab, the Done button and the back arrow) reloads the home data from the avengers API first.
    if (screen === 'home') {
      this.loadHome()
        .then(() => super.go('home', extra))
        .catch((error) => this.toast(error.message));
      return;
    }
    // Profile (the avatar at the top of Home): the phone, country and UUID, and today's and cumulative earnings come from the
    // profile API. The earnings figures are the same ones the Home and Assets screens show, so they are updated here too.
    if (screen === 'profile') {
      journeyApi.loadProfileInfo()
        .then((info) => {
          this.setState((state: any) => ({
            user: { ...state.user, iso: info.countryIso || state.user?.iso, phone: info.phone || state.user?.phone, uuid: info.userId },
            wallet: { ...state.wallet, today: info.todayEarnings, cumulative: info.cumulativeIncome },
            kyc: this.kycFromProfile(state.kyc, info.kyc),
            supportLinks: { whatsapp: info.whatsappSupport, telegram: info.telegramSupport, channel: info.telegramChannel }, // Profile › Support sheet
          }));
          this.profileLoaded = true;
          super.go('profile', extra);
        })
        .catch((error) => this.toast(error.message));
      return;
    }
    // KYC: the form is shown only when the profile's kycStatus is not pending or verified, so the status is read on open.
    if (screen === 'kyc') {
      // The profile was already read on this visit (the Profile screen's KYC row), so its KYC data is used as it is.
      if (this.profileLoaded) return super.go('kyc', extra);
      journeyApi.loadProfileInfo()
        .then((info) => {
          this.setState((state: any) => ({ kyc: this.kycFromProfile(state.kyc, info.kyc) }));
          super.go('kyc', extra);
        })
        .catch((error) => this.toast(error.message));
      return;
    }
    // Partners: the team statistics, the six generations and the team list come from the teams API.
    if (screen === 'team') {
      journeyApi.loadTeamInfo()
        .then((info) => {
          this.setState({ teamView: this.teamViewOf(info) });
          super.go('team', extra);
        })
        .catch((error) => this.toast(error.message));
      return;
    }
    // Points mall: the points come from the user's team (teams API), counted per generation (see pointsViewOf).
    if (screen === 'points') {
      journeyApi.loadTeamInfo()
        .then((info) => {
          this.setState({ pointsView: this.pointsViewOf(info) });
          super.go('points', extra);
        })
        .catch((error) => this.toast(error.message));
      return;
    }
    // Assets: the balances, the income calendar and composition, today's mix and the billing rows come from the history API.
    if (screen === 'assets') {
      journeyApi.loadAssetsHistory()
        .then((history) => {
          this.historyCache = history;
          this.applyAssetsHistory(history);
          super.go('assets', extra);
        })
        .catch((error) => this.toast(error.message));
      return;
    }
    // Billing history ("View all" on Assets) reuses the history data the Assets screen loaded.
    if (screen === 'txhistory') {
      const openBilling = (history: AssetsHistory) => {
        this.setState({ bills: this.billRows(history) });
        super.go('txhistory', extra);
      };
      if (this.historyCache) return openBilling(this.historyCache);
      journeyApi.loadAssetsHistory()
        .then((history) => {
          this.historyCache = history;
          openBilling(history);
        })
        .catch((error) => this.toast(error.message));
      return;
    }
    // Order logs ("View all" on Strategy, and the Assets menu) list every strategy order, so the strategy data is loaded first.
    if (screen === 'bills') {
      const showOrderLogs = (orders: StrategyOrder[]) => {
        // Order logs lists only the signed-in user's orders (Recent orders on Strategy still shows every row).
        const me = String(journeyApi.savedSession()?.userId ?? '');
        this.setState({ orders: orders.filter((order) => order.senderUserId === me).map((order) => this.orderLog(order)) });
        super.go('bills', extra);
      };
      if (this.strategyOrdersCache) return showOrderLogs(this.strategyOrdersCache); // already loaded by the Strategy screen
      journeyApi.loadStrategyInfo()
        .then((strategy) => {
          this.strategyOrdersCache = strategy.recentOrders;
          showOrderLogs(strategy.recentOrders);
        })
        .catch((error) => this.toast(error.message));
      return;
    }
    if (screen === 'plans') {
      journeyApi.loadSubscriptionInfo()
        .then((info) => {
          this.applySubscriptionInfo(info);
          // Subscription always opens on B1 (plan index 1; 0 is the free trial), not on the last plan viewed.
          this.setState({ planIdx: 1 });
          super.go('plans', extra);
        })
        .catch((error) => this.toast(error.message));
      return;
    }
    if (screen === 'markets') {
      Promise.all([journeyApi.loadSubscriptionInfo(), journeyApi.loadStrategyInfo()])
        .then(([info, strategy]) => {
          this.applySubscriptionInfo(info);
          this.applyStrategyInfo(strategy, info.freeTrialAvailable);
          super.go('markets', extra);
        })
        .catch((error) => this.toast(error.message));
      return;
    }
    super.go(screen, extra);
  }

  // Keeps the Subscription data from the game API. The owned plans are the free trial (0) and exactly the levels in
  // activatedLevels (any order, e.g. ["Level1", "Level4"] → B1 and B4). If the API sends no activatedLevels, every level
  // up to currectLevel is owned (the old rule).
  private applySubscriptionInfo(info: SubscriptionInfo): void {
    const owned = info.activatedLevels
      ? [0, ...new Set(info.activatedLevels.map(levelIndexOf).filter((index) => index > 0))].sort((a, b) => a - b)
      : Array.from({ length: levelIndexOf(info.currentLevel) + 1 }, (_, index) => index);
    this.setState({ gameInfo: info, owned });
  }

  // Keeps the Strategy data from the strategy API: the active balance, today's profit, the order cycle of each plan and
  // the recent orders. A level's 24-hour order cycle starts at its activation time; the free trial is only shown as used or not.
  private applyStrategyInfo(info: StrategyInfo, freeTrialAvailable: boolean): void {
    // Strategy profit and Recent orders count only the signed-in user's own orders (senderUserId is the user's id).
    const me = String(journeyApi.savedSession()?.userId ?? '');
    const today = new Date().toDateString();
    const profitToday = info.recentOrders
      .filter((order) => order.senderUserId === me)
      .filter((order) => new Date(order.timestamp).toDateString() === today)
      .reduce((sum, order) => sum + order.amount, 0);
    this.strategyOrdersCache = info.recentOrders; // Order logs reads this, so it is not requested again
    const orderAt: Record<number, number> = {}; // plan index → time of its last order (the screen's 24-hour rule reads this)
    if (!freeTrialAvailable) orderAt[0] = Date.now(); // the free trial's order is used; its exact time is not shown
    for (let level = 1; level <= 4; level++) {
      const activatedAt = info.levelActivationTimes['Level' + level];
      if (activatedAt) orderAt[level] = activatedAt;
    }
    this.setState((state: any) => ({
      taskToday: profitToday,
      orderAt,
      wallet: { ...state.wallet, active: info.deposits },
      // Recent orders: the user's own 4 latest strategy orders. Other users' orders and trial (free-level) rows are not listed.
      strategyOrders: info.recentOrders
        .filter((order) => order.senderUserId === me && order.userLevel !== 'free')
        .slice(0, 4)
        .map((order) => this.strategyRow(order)),
    }));
  }

  // One row of "Recent orders" (always the user's own order): its plan and server, e.g. "Strategy order · BI Apex · Server2".
  private strategyRow(order: StrategyOrder): { title: string; date: string; amt: string } {
    const date = new Date(order.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const amt = '+' + this.fmt(order.amount) + ' USDT';
    const plan = PLAN_NAMES[levelIndexOf(order.userLevel)];
    const server = order.server ? order.server.split('-').pop() : null; // "GS-0-Server2" shows as "Server2"
    return { title: 'Strategy order · ' + plan + (server ? ' · ' + server : ''), date, amt };
  }

  // The Partners screen's data: the statistics, the generations, and the team list rows. The list is only shown for the
  // generation the API sent it for; the other generations use their statistics only.
  // The Points mall's data. Points are given only for valid members (isDeposited: true in teamList): 3, 2, 2, 2, 1 and
  // 1 PM per valid member of generations 1 to 6. "This week" counts the valid members who joined in the last 7 days.
  // "Team Partners" still shows every member (members).
  private pointsViewOf(info: TeamInfo): { members: number[]; validMembers: number[]; validJoinedThisWeek: number[] } {
    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const valid = info.users.map((users) => users.filter((user) => user.isDeposited));
    return {
      members: info.gens.map((gen) => gen.t),
      validMembers: valid.map((users) => users.length),
      validJoinedThisWeek: valid.map((users) => users.filter((user) => user.registeredAt >= weekAgo).length),
    };
  }

  private teamViewOf(info: TeamInfo): any {
    return {
      todayMembers: info.todayMembers,
      todayDepositors: info.todayDepositors,
      personalCommission: info.personalCommission,
      totalDeposits: info.totalDeposits,
      // valid: the generation's deposited members, for "Total Points Redemption" (points count valid members only)
      gens: info.gens.map((gen, index) => ({ ...gen, valid: (info.users[index] || []).filter((user) => user.isDeposited).length })),
      members: info.users.map((users) => users.map((user) => this.teamMemberRow(user))), // per generation
    };
  }

  // One row of the team list: the phone masked like the prototype, the registration date, the member's plan (from userLevel),
  // the deposit and the team count.
  private teamMemberRow(user: TeamUser): any {
    const plan = levelIndexOf(user.userLevel || '');
    const vip = plan > 0;
    const digits = user.phone.replace(/\D/g, '');
    const at = new Date(user.registeredAt);
    const pad = (value: number) => String(value).padStart(2, '0');
    return {
      phone: digits.length > 6 ? digits.slice(0, 3) + '****' + digits.slice(-3) : digits,
      date: at.getFullYear() + '-' + pad(at.getMonth() + 1) + '-' + pad(at.getDate()),
      level: vip ? PLAN_NAMES[plan] : 'Ordinary User',
      lvlBg: vip ? 'rgba(var(--acc-rgb,107,114,128),.2)' : '#1B1C1F',
      lvlColor: vip ? 'var(--acc-l,#A3A9B3)' : 'rgba(255,255,255,.75)',
      dep: this.fmt(user.depositAmount) + ' USDT',
      team: String(user.teamCount),
    };
  }

  // Keeps the Assets data: the balances, the income calendar of this month, the composition for the Week, Month and All
  // periods, today's mix of income, and the billing rows.
  private applyAssetsHistory(history: AssetsHistory): void {
    const me = String(journeyApi.savedSession()?.userId ?? '');
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const weekStart = todayStart - 6 * DAY_MS;
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1).getTime();
    const rewards = history.transactions.filter((row) => row.type === 'reward');
    const inRange = (from: number, to: number) => rewards.filter((row) => row.timestamp >= from && row.timestamp < to);
    // Strategy income is your own orders, admin rewards are the admin's, and anything else is team commission.
    const totalsOf = (rows: HistoryTransaction[]) => {
      const totals = [0, 0, 0]; // strategy, team, admin
      for (const row of rows) {
        const index = row.adminReward ? 2 : row.senderUserId === me ? 0 : 1;
        totals[index] += row.amount;
      }
      return totals.map((value) => Math.round(value * 100) / 100);
    };
    const todayTotals = totalsOf(rewards.filter((row) => new Date(row.timestamp).toDateString() === now.toDateString()));
    const amounts: Record<number, number> = {}; // day of this month → the rewards added that day
    for (const row of inRange(monthStart, monthEnd)) {
      const day = new Date(row.timestamp).getDate();
      amounts[day] = (amounts[day] || 0) + row.amount;
    }
    this.setState((state: any) => ({
      wallet: {
        ...state.wallet,
        active: history.activeStrategy,
        flexible: history.flexibleWallet,
        today: history.todaysEarnings,
        cumulative: history.cumulativeEarnings,
      },
      calDay: now.getDate(),
      bills: this.billRows(history),
      assetsView: {
        calendar: {
          label: now.toLocaleDateString('en-US', { month: 'short' }),
          title: now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }), // the header, e.g. "December 2026"
          lead: new Date(now.getFullYear(), now.getMonth(), 1).getDay(), // blank cells before day 1 (Sunday first)
          days: new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate(),
          today: now.getDate(),
          amounts,
        },
        compSums: {
          Week: totalsOf(inRange(weekStart, Infinity)),
          Month: totalsOf(inRange(monthStart, monthEnd)),
          All: totalsOf(rewards),
        },
        today: { strategy: todayTotals[0], team: todayTotals[1], admin: todayTotals[2] },
      },
    }));
  }

  // Billing history rows, newest first as the API sends them. Deposits and withdrawals show their amounts; rewards are
  // admin rewards, your own strategy income, or team commission. All commission from one partner generation is summed
  // into a single "Gen N partner commission" row, placed where that generation's newest commission is.
  private billRows(history: AssetsHistory): any[] {
    const me = String(journeyApi.savedSession()?.userId ?? '');
    const rows: any[] = [];
    const generationRows = new Map<number, any>();
    const seenTransfers = new Set<string>(); // a transfer can be listed twice (once per user); it is shown once
    for (const row of history.transactions) {
      const date = formatBillDate(new Date(row.timestamp).toISOString());
      if (row.type === 'conversion') {
        rows.push({ type: 'Transfer', title: 'Flexible → Deposit wallet', date, amt: row.amount, status: billStatusOf(row.status, 'Completed') });
        continue;
      }
      if (row.type === 'transfer') {
        if (row.transactionId) {
          if (seenTransfers.has(row.transactionId)) continue;
          seenTransfers.add(row.transactionId);
        }
        if (row.senderUserId === me) {
          rows.push({ type: 'Transfer', title: 'Transfer to UUID ' + row.receiverUserId, date, amt: -row.amount, status: billStatusOf(row.status, 'Completed') });
        } else {
          rows.push({ type: 'Transfer', title: 'Received from UUID ' + row.senderUserId, date, amt: row.amount, status: billStatusOf(row.status, 'Completed') });
        }
        continue;
      }
      if (row.type === 'deposit') {
        const network = (row.transactionAccount?.name || 'USDT') + ' ' + (row.transactionAccount?.accountId === 'TRON' ? 'TRC20' : 'BEP20');
        rows.push({ type: 'Recharge', title: 'Deposit · ' + network, date, amt: row.amount, status: billStatusOf(row.status, 'Credited', 'Credited', 'Processing') });
        continue;
      }
      if (row.type === 'withdraw') {
        rows.push({ type: 'Withdrawal', title: 'Withdrawal', date, amt: -row.amount, status: billStatusOf(row.status, 'Completed', 'Completed', 'Processing') });
        continue;
      }
      if (row.adminReward) {
        rows.push({ type: 'Admin rewards', title: row.description || 'Admin reward', date, amt: row.amount, status: billStatusOf(row.status, 'Completed') });
        continue;
      }
      if (row.senderUserId === me) {
        rows.push({ type: 'Strategy Income', title: isWelcomeBonus(row) ? 'Trial Income Earnings' : 'Daily strategy earnings', date, amt: row.amount, status: billStatusOf(row.status, 'Completed') });
        continue;
      }
      const generation = history.genOf[row.senderUserId ?? ''];
      if (!generation) {
        rows.push({ type: 'Team commission', title: row.description || 'Team commission', date, amt: row.amount, status: billStatusOf(row.status, 'Completed') });
        continue;
      }
      const existing = generationRows.get(generation);
      if (existing) {
        existing.amt = Math.round((existing.amt + row.amount) * 100) / 100;
      } else {
        // The generation row adds several commissions together, so it shows the done status.
        const summed = { type: 'Team commission', title: 'Gen ' + generation + ' partner commission', date, amt: row.amount, status: 'Completed' };
        generationRows.set(generation, summed);
        rows.push(summed);
      }
    }
    return rows;
  }

  // One strategy order as an "Order logs" card. The order amount is the level's static amount.
  // The figures are worked out like the backend does, but shown with 4 decimals instead of the backend's 2:
  //   total income = amount × the level's yield % ;  platform fee = total income × the level's fee % ;
  //   net income = total income − platform fee      (Level1: 70 × 1.6% = 1.1200, fee 0.0056, net 1.1144).
  // A trial income has no level: its whole amount is the income, with no fee.
  private orderLog(order: StrategyOrder): any {
    const isBonus = order.userLevel === 'free';
    const feeRate = FEE_RATE_BY_LEVEL[order.userLevel] ?? 0;
    const yieldRate = YIELD_RATE_BY_LEVEL[order.userLevel] ?? 0;
    const amount = ORDER_AMOUNT_BY_LEVEL[order.userLevel] ?? 0;
    const fourDecimals = (value: number) => Math.round(value * 10000) / 10000;
    const total = isBonus || !amount ? order.amount : fourDecimals((amount * yieldRate) / 100);
    const fee = isBonus || !amount ? 0 : fourDecimals((total * feeRate) / 100);
    const income = fourDecimals(total - fee);
    const at = new Date(order.timestamp);
    const stamp = at.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) + ' | '
      + at.toLocaleTimeString('en-US', { hour12: false });
    return {
      id: '',
      vip: isBonus ? 'Trial Income' : PLAN_NAMES[levelIndexOf(order.userLevel)],
      server: isBonus ? (order.description || '') : (order.server || ''),
      amount: isBonus ? income : amount,
      rate: isBonus ? '100%' : yieldRate,
      lev: 0,
      start: stamp,
      end: stamp,
      total,
      fee,
      income,
    };
  }

  // Claims the free trial (plan 0, sent as "free") or buys a level (sent as "Level1" to "Level4"). Then the game data is
  // reloaded, so the plan statuses and buttons follow the server.
  override purchasePlan(planIndex: number): void {
    const level = planIndex === 0 ? 'free' : 'Level' + planIndex;
    this.setState({ sheet: null }); // the confirmation closes at once; the server's message shows when the call succeeds
    journeyApi.purchaseNow(level)
      .then(() => {
        this.toast(PLAN_NAMES[planIndex] + ' activated'); // the prototype's success message; an error shows the API's message instead
        return journeyApi.loadSubscriptionInfo().then((info) => this.applySubscriptionInfo(info));
      })
      .catch((error) => this.toast(error.message));
  }

  // Order now (Strategy → Create → pick a server → Order now). The level and the server ("GS-0-Server2") go to the
  // activateGame API. On success the level is locked from its activation time, and the "Profit booked" page shows:
  // Total income = TotalIncome, profit = userIncome, platform fee = TotalIncome − profit, order ID = orderId.
  // The wallet is not changed locally; the Strategy data is reloaded from the server afterwards.
  // The BI Core free trial is not an activateGame order: it calls purchaseNow with level "free", and its result is
  // fixed: order amount 0, platform fee 0, yield rate 0%, total income and profit 3 USDT (TRIAL_INCOME).
  // While the call runs, the prototype's order animation plays (see playOrderAnimation); the result page shows when
  // both are done. If the call fails, the animation stops and the servers sheet is back, with the API's message.
  override placeOrder(order: any, task: any): void {
    if (this.placingOrder) return;
    if (!task?.server) return this.toast('Select a server first');
    const isTrial = !!order.p.trial;
    const level = isTrial ? 'free' : 'Level' + order.i;
    const serverName = String(task.server).split(' · ')[1];   // "Server2"
    const server = task.group + '-' + serverName;              // "GS-0-Server2"
    this.placingOrder = true;
    const sheetBefore = this.state.sheet;
    const animation = this.playOrderAnimation(serverName);
    let resultShown = false;
    const call: Promise<ActivateGameResult> = isTrial
      ? journeyApi.purchaseNow('free').then((purchase) => ({
          orderId: purchase.orderId || '—',
          totalIncome: TRIAL_INCOME,
          userIncome: TRIAL_INCOME,
          freeTrialAvailable: false,
          levelActivatedAt: {},
        }))
      : journeyApi.activateGame(level, server);
    call
      .then((result) => animation.then(() => result))
      .then((result) => {
        this.placingOrder = false;
        resultShown = true;
        const lockedFrom = isTrial ? Date.now() : (result.levelActivatedAt[level] ?? Date.now());
        const profit = result.userIncome;
        const fee = Math.round((result.totalIncome - profit) * 10000) / 10000;
        this.setState((state: any) => ({
          sheet: null,
          orderAt: { ...(state.orderAt || {}), [order.i]: lockedFrom },
          task: {
            ...state.task, phase: 'done', lvl: order.i,
            result: {
              name: PLAN_NAMES[order.i], group: task.group, server: serverName, ping: task.ping, cycle: task.cycle,
              amount: ORDER_AMOUNT_BY_LEVEL[level] ?? 0, total: result.totalIncome, fee, rate: YIELD_RATE_BY_LEVEL[level] ?? 0,
              profit, id: result.orderId,
              trial: isTrial, // the result card's "credited to" line has its own text for the free trial
            },
          },
        }));
        return Promise.all([journeyApi.loadSubscriptionInfo(), journeyApi.loadStrategyInfo()])
          .then(([info, strategy]) => {
            this.applySubscriptionInfo(info);
            this.applyStrategyInfo(strategy, info.freeTrialAvailable);
          });
      })
      .catch((error) => {
        this.placingOrder = false;
        if (!resultShown) this.stopOrderAnimation(sheetBefore);
        this.toast(error.message);
      });
  }

  // The prototype's order animation (its startFx): a full-screen beam, glow and coin (CSS animations in fxEl) with the
  // captions "Connecting to <server>" → "Executing strategy" (1.7 s) → "Booking profit" (3.2 s); it ends at 4.3 s.
  // fxTick only picks the caption, so it is set at those two moments. Resolves when the 4.3 s are over.
  private playOrderAnimation(server: string): Promise<void> {
    this.stopOrderAnimationTimers();
    this.setState((state: any) => ({ sheet: null, fxTick: 0, task: { ...state.task, phase: 'fx', pending: { server } } }));
    return new Promise((resolve) => {
      this.orderAnimationTimers = [
        setTimeout(() => this.setState({ fxTick: 1700 }), 1700),
        setTimeout(() => this.setState({ fxTick: 3200 }), 3200),
        setTimeout(resolve, 4300),
      ];
    });
  }

  // The order failed: leave the animation and show the screen as it was before Order now.
  private stopOrderAnimation(sheet: string | null): void {
    this.stopOrderAnimationTimers();
    this.setState((state: any) => ({ sheet, fxTick: 0, task: { ...state.task, phase: null, pending: null } }));
  }

  private stopOrderAnimationTimers(): void {
    this.orderAnimationTimers.forEach(clearTimeout);
    this.orderAnimationTimers = [];
  }

  // Every Withdraw button opens the withdraw sheet. The available balance and the saved address come from the
  // withdrawal avengers API. The address is prefilled only while the field is empty, so a typed address is kept.
  private openWithdrawSheet(ctx?: any): void {
    journeyApi.loadWithdrawalInfo()
      .then((info) => {
        this.setState((state: any) => ({
          withdrawBalance: info.balance,
          withdrawMinimum: info.minimum,
          wd: { ...state.wd, addr: state.wd.addr || info.address },
        }));
        super.sheet('withdraw', ctx);
      })
      .catch((error) => this.toast(error.message));
  }

  // The deposit tabs: only the networks the API returns, in the screen's order, each with the API's minimum.
  // The prototype's colour, icon and quick amounts are kept, because the API does not send them.
  override depositNetworks(prototypeNetworks: any[]): any[] {
    if (!this.depositOptions) return prototypeNetworks;
    const options = this.depositOptions;
    return prototypeNetworks.flatMap((style) => {
      const option = options.find((item) => item.optionId === `${style.coin}-${style.chain}`);
      return option ? [{ ...style, optionId: option.optionId, min: option.minimum, account: option.account }] : [];
    });
  }

  // Continue on the deposit sheet: the amount must reach the minimum; then the deposit address is requested.
  continueDeposit(DP: any, NET: any, isAmountEnough: boolean): void {
    if (!isAmountEnough) {
      const amount = parseFloat(DP.amt) || 0;
      return this.toast(amount ? 'Minimum deposit is ' + NET.min + ' ' + NET.coin : 'Enter a deposit amount');
    }
    if (!NET.account) return this.toast('Deposit options are still loading');
    this.startDeposit(NET, parseFloat(DP.amt) || 0);
  }

  // Asks the confirm API for the address and QR code of this network and amount, then shows them in the QR popup.
  // The API gives no expiry, so the address is treated as valid for DEPOSIT_ADDRESS_MS (the prototype's 30 minutes).
  startDeposit(network: any, amount: number): void {
    journeyApi.confirmDeposit(amount, network.account)
      .then((deposit) => {
        this.setState((state: any) => ({
          sheet: null,
          dep: {
            ...state.dep, qr: true, exp: Date.now() + DEPOSIT_ADDRESS_MS,
            live: {
              network, amount, trackId: deposit.trackId, addr: deposit.address, qrImage: deposit.qrCode,
              memo: deposit.memo, apiNetwork: deposit.network,
            },
          },
        }));
      })
      .catch((error) => this.toast(error.message));
  }

  // "I have made the payment": the deposit is now waiting for the network; the status is checked until it is credited.
  confirmDepositPayment(DP: any, NET: any, msLeft: number): void {
    const live = DP.live;
    if (!live) return;
    if (msLeft <= 0) return this.startDeposit(live.network, live.amount); // the address expired: make a new one
    this.setState((state: any) => ({
      dep: { ...state.dep, qr: false, amt: '' },
      sheet: null,
      tx: {
        kind: 'dep', state: 'pending', amt: live.amount, net: NET.coin + ' ' + NET.chain, coin: NET.coin,
        addr: live.addr, id: live.trackId, trackId: live.trackId, time: formatBillDate(new Date().toISOString()),
      },
    }));
    this.watchDeposit(live.trackId);
  }

  // Checks the payment now (with the loader), then every few seconds (silently) until it is confirmed or expires.
  private watchDeposit(trackId: string): void {
    this.stopDepositWatch();
    const check = (showLoader: boolean) => journeyApi.payinStatus(trackId, showLoader)
      .then((payin) => this.applyPayinStatus(trackId, payin))
      .catch((error) => { if (showLoader) this.toast(error.message); });
    check(true);
    this.depositTimer = setInterval(() => check(false), DEPOSIT_POLL_MS);
  }

  // Shows the right screen for the payment check: pending (the order id is shown), confirmed (the transaction
  // details are shown), or expired. A payment is confirmed when "txs" has a transaction with status "confirmed".
  private applyPayinStatus(trackId: string, payin: PayinStatus): void {
    const isThisDeposit = (state: any) => !!state.tx && state.tx.trackId === trackId;
    if (payin.confirmedPayment) {
      const paid = payin.confirmedPayment;
      this.stopDepositWatch();
      this.setState((state: any) => (isThisDeposit(state)
        ? {
          tx: {
            ...state.tx, state: 'done', id: payin.orderId || state.tx.id, amt: paid.amount,
            hash: paid.txHash || 'Confirmed on the network', time: formatBillDate(new Date(paid.date * 1000).toISOString()),
          },
        }
        : {}));
      this.loadHome().catch(() => undefined); // the active balance now includes this deposit
    } else if (payin.status === 'expired') {
      this.stopDepositWatch();
      this.setState((state: any) => (isThisDeposit(state) ? { tx: null } : {}));
      this.toast('No payment was received before the address expired');
    } else if (payin.orderId) {
      this.setState((state: any) => (isThisDeposit(state) && state.tx.id !== payin.orderId
        ? { tx: { ...state.tx, id: payin.orderId } }
        : {}));
    }
  }

  private stopDepositWatch(): void {
    if (this.depositTimer !== undefined) clearInterval(this.depositTimer);
    this.depositTimer = undefined;
  }

  // Withdraw: the amount, the fund password (as passcode) and the wallet address go to the withdraw API.
  // Its response fills the review screen (request ID, address, remaining balance). The network is chosen from the address format.
  requestWithdrawal(form: any): void {
    const amount = parseFloat(form.amt) || 0;
    const address = String(form.addr || '').trim();
    if (!address) return this.toast('Enter a valid TRC20 address');
    if (amount <= 0) return this.toast('Enter an amount');
    const minimum = Number((this.state as any).withdrawMinimum) || 0; // from the withdrawal API when the sheet opened
    if (minimum > 0 && amount < minimum) return this.toast(`Minimum withdrawal is ${minimum} USDT`);
    if (!form.fund) return this.toast('Enter your fund password');
    const network = address.startsWith('0x') ? 'USDT BEP20' : 'USDT TRC20';
    journeyApi.submitWithdrawal({ amount, passcode: form.fund, withdrawAddress: address })
      .then((result) => {
        this.setState((state: any) => ({
          sheet: null,
          wd: { addr: '', amt: '', fund: '' },
          withdrawBalance: result.remainingBalance,
          tx: {
            kind: 'wd', state: 'review', amt: amount, network, addr: result.withdrawAddress || address, id: result.withdrawId,
            time: formatBillDate(new Date().toISOString()),
          },
        }));
        return this.loadHome().catch(() => undefined); // the home balances may have changed
      })
      .catch((error) => this.toast(error.message));
  }

  // Transfer sheet: "To another user" sends isTransfer to the 7-digit UUID; "Between wallets" sends isConverted to the
  // user's own id. The minimums and the balance are checked first, as in the prototype; the server checks the passcode.
  // On success the server's message is shown and the Assets data is reloaded so the balances and the list follow.
  sendTransfer(form: any): void {
    const amount = parseFloat(form.amt) || 0;
    const toWallet = form.mode === 'wallet';
    const me = String(journeyApi.savedSession()?.userId ?? '');
    if (!toWallet && String(form.to || '').length !== 7) return this.toast('Enter a valid 7-digit UUID');
    if (!toWallet && String(form.to) === me) return this.toast('You cannot transfer to your own account');
    const minimum = toWallet ? 10 : 70;
    if (amount < minimum) return this.toast('Minimum transfer amount is ' + minimum + ' USDT');
    if (amount > this.state.wallet.flexible) return this.toast('Insufficient balance'); // the sheet's Available is the Flexible wallet (flexibleWallet)
    if (!form.fund) return this.toast('Enter your fund password');
    journeyApi.convertEarnings({
      type: toWallet ? 'isConverted' : 'isTransfer',
      amount,
      receiverUserId: toWallet ? me : String(form.to),
      passcode: form.fund,
    })
      .then((result) => {
        this.setState((state: any) => ({ sheet: null, transfer: { ...state.transfer, amt: '', to: '', fund: '' } }));
        this.toast('Transfer successful'); // the prototype's success text
        return journeyApi.loadAssetsHistory().then((history) => {
          this.historyCache = history;
          this.applyAssetsHistory(history);
        });
      })
      .catch((error) => this.toast(error.message));
  }

  // KYC: the photos are read as data URLs so they can be sent to the server.
  readImageFile(file: File, onLoaded: (dataUrl: string) => void): void {
    const reader = new FileReader();
    reader.onload = () => onLoaded(String(reader.result));
    reader.readAsDataURL(file);
  }

  // The KYC state from the profile's kycData. A submitted KYC (pending or verified) shows its details on the status screen;
  // "Not Submited" (or any other status) keeps the form, so the user uploads the documents.
  private kycFromProfile(kyc: any, record: KycRecord): any {
    const status = kycStatusOf(record.status);
    if (status === 'none') return { ...kyc, status, nationality: '', name: '', type: kyc.type, number: '' };
    return {
      ...kyc,
      status,
      nationality: record.nationality,
      name: record.name,
      type: record.certificateType,
      number: record.certificateNumber,
    };
  }

  // Sends the KYC form (POST /submitKycRequest). The photos were only needed on this screen: they are not sent and are
  // cleared after submitting. The screen then shows the status as under review.
  submitKyc(form: any, country: any): void {
    journeyApi.submitKycRequest({
      nationality: String(country?.name || ''),
      name: String(form.name || '').trim(),
      certificateType: String(form.type || ''),
      certificateNumber: String(form.number || '').trim(),
    })
      .then(() => {
        this.setState((state: any) => ({
          kyc: { ...state.kyc, status: 'pending', front: null, back: null, nationality: String(country?.name || '') },
        }));
        this.toast('Submitted for review');
      })
      .catch((error) => this.toast(error.message));
  }

  // Ticker under the home banners: the titles of the admin's live announcements (kind "announcement"),
  // in sort_order; the prototype's default lines only until the home data has loaded.
  tickerItems(fallback: string[]): string[] {
    return this.apiContent ? this.apiContent.announcements : fallback;
  }

  // Home banners: the admin's titles and subtitles replace the prototype's text, slide by slide.
  bannerSlides(slides: any[]): any[] {
    const homeBanners = this.apiContent?.homeBanners || [];
    return slides.map((slide, index) => (homeBanners[index]
      ? { ...slide, title: homeBanners[index].title, sub: homeBanners[index].subtitle }
      : slide));
  }

  // The airdrop popup only opens when the API gives at least one popup text.
  hasPopupBanner(): boolean {
    return (this.apiContent?.popupBanners?.length || 0) > 0;
  }

  // The four popup slides: the API's popup texts, or the prototype's text for a slide the API does not fill.
  popupSlides(): { title: string; sub: string }[] {
    return PROTOTYPE_POPUP_SLIDES.map((fallback, index) => {
      const banner = this.apiContent?.popupBanners?.[index];
      return banner ? { title: banner.title, sub: banner.subtitle } : fallback;
    });
  }

  popupContent(fallback: any): any {
    const banner = this.apiContent?.popupBanners?.[0];
    if (!banner) return fallback;
    return { ...fallback, tag: 'Announcement', title: banner.title, sub: banner.subtitle, body: banner.subtitle };
  }

  // ---- 4. Screen rendering ----

  // Speed: the view model is rebuilt on every state change (the market prices change every 1.6 s), and it rebuilds
  // the decorative 3D coins, rings and glows of every screen each time. Those pictures depend only on their
  // arguments, so each one is built once and reused. Same HTML as before, just not rebuilt; and because the value
  // is the very same object, [uMorph] has nothing to compare or patch.
  private decorCache = new Map<string, any>();
  private cachedDecor(name: string, args: any[], build: () => any): any {
    const key = name + JSON.stringify(args) + this.motion;
    let value = this.decorCache.get(key);
    if (value === undefined) this.decorCache.set(key, (value = build()));
    return value;
  }
  override coin3d(...args: [any, any, any, any?, any?, any?]) { return this.cachedDecor('coin3d', args, () => super.coin3d(...args)); }
  override ring(...args: [any, any]) { return this.cachedDecor('ring', args, () => super.ring(...args)); }
  override glow(...args: [any]) { return this.cachedDecor('glow', args, () => super.glow(...args)); }
  override heroObj(...args: [any?]) { return this.cachedDecor('heroObj', args, () => super.heroObj(...args)); }
  override pairObj() { return this.cachedDecor('pairObj', [], () => super.pairObj()); }
  override barsObj() { return this.cachedDecor('barsObj', [], () => super.barsObj()); }
  override orbObj(...args: [any?]) { return this.cachedDecor('orbObj', args, () => super.orbObj(...args)); }
  override giftObj() { return this.cachedDecor('giftObj', [], () => super.giftObj()); }
  override bnTrio() { return this.cachedDecor('bnTrio', [], () => super.bnTrio()); }
  override maintObj() { return this.cachedDecor('maintObj', [], () => super.maintObj()); }
  override stackObj(...args: [any, any, any]) { return this.cachedDecor('stackObj', args, () => super.stackObj(...args)); }
  // The partner logos come from a data script; cache only once it has loaded.
  override partnersEl() {
    return (window as any).HALO_PARTNERS ? this.cachedDecor('partnersEl', [], () => super.partnersEl()) : super.partnersEl();
  }

  // Number formatting: the same result as n.toLocaleString('en-US', …), but the formatter is made once per
  // number of decimals instead of on every call (it runs dozens of times per update).
  private numberFormats = new Map<number, Intl.NumberFormat>();
  override fmt(n: any, d = 2) {
    if (typeof n !== 'number') return super.fmt(n, d);
    let format = this.numberFormats.get(d);
    if (!format) this.numberFormats.set(d, (format = new Intl.NumberFormat('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })));
    return format.format(n);
  }

  // An amount as the API sends it, without rounding to a whole number and without trailing zeros:
  // 1.50 → "1.5", 70 → "70", 1100 → "1,100", 0.25 → "0.25" (at most 2 decimals, like the API's amounts).
  private amountFormat = new Intl.NumberFormat('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  fmtAmount(n: number): string {
    return this.amountFormat.format(Number(n) || 0);
  }

  // Every state change asks Angular to update the screen, as React does after setState in the prototype. Taps run
  // outside Angular's zone here, so a timer started by a tap (a toast hiding, the splash steps after login, the order
  // animation's captions) changed the state without an update: it showed only at the next background tick (up to
  // 1.6 s late). markForCheck schedules one update (at most one per frame), also from outside the zone.
  // (?.: the prototype logic may set state while it is constructed, before changeDetector exists.)
  override setState(patch: any, callback?: () => void): void {
    super.setState(patch, callback);
    this.changeDetector?.markForCheck();
  }

  override forceUpdate(): void {
    super.forceUpdate();
    this.changeDetector?.markForCheck();
  }

  // The view model the template reads (vm.something). Rebuilt only when the state has changed.
  get vm(): any {
    if (this.vmVersion !== this.version) {
      this.vmCache = this.renderVals();
      this.vmVersion = this.version;
    }
    return this.vmCache;
  }

  // Used by the template to decide whether to show a value.
  // Same rule as the prototype: null, undefined, true and false show nothing.
  uShow(value: any): boolean {
    return value !== null && value !== undefined && typeof value !== 'boolean';
  }

  // Runs after every keystroke in an input field.
  // It makes Angular note what was typed right away; without it, clearing a field back to '' (e.g. after
  // sending a chat message) can look like "no change" and the old text stays visible.
  uSync(): void {
    this.changeDetector.detectChanges();
  }

  // Runs once, after the screens are first on the page.
  ngAfterViewInit(): void {
    this.bindRefs();
    this.fit();
    window.addEventListener('resize', this.fitScreen);
    this.componentDidMount();
    this.translator.attach(this.host.nativeElement);
    // The language picked last time (kept in localStorage); English needs nothing. Set after this first check
    // (the header's flag changes with it; changing it inside the check is NG0100 in development).
    const language = savedLanguage();
    if (language !== 'en') queueMicrotask(() => this.setState({ lang: language }));
    this.connectToBackend();
  }

  // Runs after every Angular update of the screens.
  ngAfterViewChecked(): void {
    // The state changed since last time: let the prototype logic react (like React's componentDidUpdate).
    if (this.version !== this.lastVersion) {
      this.lastVersion = this.version;
      this.bindRefs();
      this.componentDidUpdate();
    }
    // setState(change, callback): run the callbacks now that the screen shows the change.
    if (this.pendingCallbacks.length) {
      const callbacks = this.pendingCallbacks.splice(0);
      for (const callback of callbacks) callback();
    }
    this.placeResultCoin();
    // The order animation or its result page is showing: the API loader stays hidden over it (see .u-order-fx).
    const phase = this.state.task?.phase;
    this.host.nativeElement.classList.toggle('u-order-fx', phase === 'fx' || phase === 'done');
    // A language was picked in the Language sheet: show the page in it (and remember it).
    if (this.state.lang !== this.translator.current) this.translator.use(this.state.lang);
  }

  // Runs when the user leaves the user app: stop listening for resizes and stop the prototype's timers.
  ngOnDestroy(): void {
    this.translator.detach();
    window.removeEventListener('resize', this.fitScreen);
    this.stopDepositWatch();
    this.stopOrderAnimationTimers();
    this.componentWillUnmount();
  }

  // Order result screen on short phones. In the design the coin sits above the result card; on a short screen
  // the card would cover it. So we measure the free space above the card and move/shrink the coin to fit.
  // On very short phones the card itself is also limited in height (CSS class .u-res-fit in user-app.css).
  private placeResultCoin(): void {
    let coinCenterY: number | undefined;
    let coinScale: number | undefined;

    const resultIsShowing = this.state.task?.phase === 'done';
    const card = resultIsShowing ? this.host.nativeElement.querySelector<HTMLElement>('.u-res-card') : null;

    if (card && card.offsetParent) {
      // Limit the card (scrolling content, pinned buttons) only when it can't fit with room for the coin.
      const screenHeight = (card.offsetParent as HTMLElement).clientHeight;
      const maxCardHeight = screenHeight - RESULT_CARD_BOTTOM_GAP - MIN_SPACE_FOR_COIN;
      const isAlreadyLimited = card.classList.contains('u-res-fit');
      const naturalCardHeight = isAlreadyLimited ? card.scrollHeight - RESULT_CARD_BOTTOM_PADDING : card.offsetHeight;
      card.classList.toggle('u-res-fit', naturalCardHeight > maxCardHeight);
    }

    if (card && card.offsetTop < ROOM_NEEDED_FOR_DESIGN_COIN) {
      const spaceAboveCard = card.offsetTop;
      const scaleThatFits = (spaceAboveCard - COIN_VERTICAL_MARGIN) / COIN_SIZE;
      coinScale = Math.round(Math.max(COIN_MIN_SCALE, Math.min(COIN_MAX_SCALE, scaleThatFits)) * 100) / 100;
      coinCenterY = Math.round(Math.max(spaceAboveCard / 2, (COIN_SIZE * coinScale) / 2 + COIN_TOP_MARGIN));
    }

    if (coinCenterY === this.resCoinY && coinScale === this.resCoinScale) return; // nothing changed

    // Done on the next tick: Angular doesn't allow changing what the screen shows while it is drawing it.
    setTimeout(() => {
      this.resCoinY = coinCenterY;
      this.resCoinScale = coinScale;
      this.forceUpdate();
    });
  }

  // Runs on start and on every window resize: zoom the 402px design to the phone's width and fill its height.
  private fit(): void {
    const screenElement = this.host.nativeElement.querySelector<HTMLElement>('[data-ref="screenRef"]');
    if (!screenElement) return;
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const zoom = viewportWidth <= PHONE_MAX ? viewportWidth / DESIGN_WIDTH : 1;
    screenElement.style.setProperty('zoom', String(zoom));
    screenElement.style.height = viewportHeight / zoom + 'px'; // zoomed, so divide to fill the real height
  }

  // The prototype logic uses React-style refs (rootRef.current etc.) to reach a few elements.
  // Point them at the elements marked data-ref="..." in the template. Runs after every update.
  bindRefs(): void {
    const hostElement = this.host.nativeElement as HTMLElement;
    const findRef = (name: string) => hostElement.querySelector<HTMLElement>('[data-ref="' + name + '"]');
    this.rootRef.current = findRef('rootRef');
    this.scrollRef.current = findRef('scrollRef');
    this.plansRef.current = findRef('plansRef');
    this.chatRef.current = findRef('chatRef');
  }
}
