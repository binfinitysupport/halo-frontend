// STEP 3 of 3 – turn the prototype into the Angular user app.
//
// Input  (from steps 1–2): <unpackDir>/logic.js and <unpackDir>/markup.html
// Output (in src/app/user): user-logic.ts, user-app.html, user-app.css  ← GENERATED, never edit them by hand
//
// What happens, in order:
//   3a. logic.js   → user-logic.ts   The prototype's React-style class becomes a plain TypeScript class.
//                                     A few small, named "patches" adjust it (each has a comment saying why).
//   3b. markup.html → user-app.html  The prototype's template tags (<sc-if>, <sc-for>, {{ }}, sc-camel-on-*)
//                                     become Angular syntax (@if, @for, (click) …). The phone frame is dropped.
//   3c. styles     → user-app.css    The prototype's CSS plus the responsive "shell" that replaces the phone frame.
//   Readability: user-logic.ts is printed with one property per line (formatTypeScript), and every screen and
//                sheet in user-app.html gets a "SCREEN: …" comment (labelScreens), so you can search for them.
//
// Usage:  node tools/convert.js <unpackDir> src/app/user      (see client/README.md "Regenerating the user app")
const fs = require('fs');
const path = require('path');
const [, , unpackDir, outputDir] = process.argv;
fs.mkdirSync(outputDir, { recursive: true });
const prototypeLogic = fs.readFileSync(path.join(unpackDir, 'logic.js'), 'utf8');
const prototypeMarkup = fs.readFileSync(path.join(unpackDir, 'markup.html'), 'utf8');

// ---------- 3a. logic: React class component -> plain TypeScript class (user-logic.ts) ----------
// The prototype class extends React's component base. We replace that with a tiny base of our own:
// `state` holds the data, `setState()` merges changes and bumps `version`, and Angular re-renders when
// `version` changes (see UserAppComponent.vm). React.createElement becomes h() from user-h.ts.
let logic = prototypeLogic
  .replace(/^\s*class Component extends DCLogic \{/m,
`export class UserAppLogic {
  version = 0;
  props: any = {};
  state: any = {};
  pendingCallbacks: Array<() => void> = [];
  setState(p: any, cb?: () => void): void {
    const patch = typeof p === 'function' ? p(this.state) : p;
    if (cb) this.pendingCallbacks.push(cb);
    if (!patch) return;
    this.state = Object.assign({}, this.state, patch);
    this.version++;
  }
  forceUpdate(): void { this.version++; }
  // The deposit tabs. The base keeps the prototype's list; UserAppComponent overrides this with the deposits API's networks.
  depositNetworks(prototypeNetworks: any[]): any[] { return prototypeNetworks; }
  // Claims the free trial (plan 0) or buys a plan. UserAppComponent overrides this with the purchaseNow API.
  purchasePlan(planIndex: number): void { void planIndex; }
  // Order now on the Strategy screen. UserAppComponent overrides this with the activateGame API.
  placeOrder(order: any, task: any): void { void order; void task; }`)
  .replace(/React\.createElement/g, 'h')
  .replace(/React\.createRef\(\)/g, 'ref()')
  .replace(/\bsuper\(props\);/, 'this.props = props;');
if (/React\./.test(logic)) throw new Error('unconverted React usage: ' + logic.match(/.{40}React\..{40}/)[0]);

// Replaces exactly one occurrence in the logic; fails loudly if the prototype changed and the text is gone.
function patchOnce(from, to) {
  if (logic.split(from).length !== 2) throw new Error('expected one match for: ' + from);
  logic = logic.replace(from, to);
}

// Replaces the text from `startText` through `endText` (inclusive) with `to`. Both must match once, in that order.
// Used for multi-line prototype handlers that are swapped for a call to the component.
function patchRange(startText, endText, to) {
  if (logic.split(startText).length !== 2) throw new Error('expected one match for: ' + startText);
  const start = logic.indexOf(startText);
  const endAt = logic.indexOf(endText, start);
  if (endAt < 0) throw new Error('end not found for: ' + startText);
  logic = logic.slice(0, start) + to + logic.slice(endAt + endText.length);
}

// Order result: on phones shorter than the 874px design the result card reaches the coin's resting spot.
// The component measures the space above the card and sets resCoinY/resCoinScale; unset = prototype values.
patchOnce('coinY = done ? 128 : cy;', 'coinY = done ? (this.resCoinY ?? 128) : cy;');
patchOnce("transform: done ? 'scale(.72)' : 'scale(1)'", "transform: done ? 'scale(' + (this.resCoinScale ?? .72) + ')' : 'scale(1)'");

// startScreen 'login' (used when /admin redirects to the login form): show the auth screen in login mode,
// without the splash and without signing in the demo user.
patchOnce("screen: start || 'auth',", "screen: start === 'login' ? 'auth' : start || 'auth',");
patchOnce("user: start && start !== 'auth' ? seedUser : null", "user: start && start !== 'auth' && start !== 'login' ? seedUser : null");

// ---- Backend wiring ----
// The prototype's handlers keep their validation and screen text, but the data work is done by UserAppComponent
// (user-app.component.ts), which calls the server through user-api.ts. Inside these handlers `this` is that component.

// Login: the server checks the phone/email and password. An email that is not a user account is offered to the admin login.
patchRange("const acc = L.by === 'phone' ? s.accounts.find", "this.go('home');", "return this.loginAccount(L);");

// Register: the prototype's own checks stay; the account is created on the server.
patchRange("if (s.accounts.some(a => a.phone === digits && a.iso === R.iso))", "this.go('home'); this.toast('Account created successfully');", "return this.registerAccount(R, s.invite);");

patchOnce("logout: () => { this.setState({user: null, authMode: 'login', popupOpen: false}); this.go('auth'); this.toast('You have been logged out'); },", "logout: () => this.signOut(),");
patchRange("savePassword: () => { if (P.cur !== user.pwd)", "this.toast('Login password updated'); },", "savePassword: () => this.savePassword(P),");

patchRange("submitTransfer: () => { const a = parseFloat(T.amt) || 0;", "this.toast('Transfer successful'); },", "submitTransfer: () => this.sendTransfer(T),");

// Deposit: the address comes from the server (liveAddr); the prototype's demo address is only a fallback before a deposit starts.
patchRange("depContinue: () => { if (!depOk)", "exp: Date.now() + 30 * 60e3}})); },", "depContinue: () => this.continueDeposit(DP, NET, depOk),");
patchOnce("depLeft = DP.qr ? Math.max(0, DP.exp - Date.now()) : 0;", "depLeft = DP.qr ? Math.max(0, DP.exp - Date.now()) : 0, liveAddr = DP.live ? DP.live.addr : NET.addr;");
patchOnce("chainLabel: NET.chain, addr: NET.addr,", "chainLabel: NET.chain, addr: liveAddr,");
patchOnce("path: qrPath(NET.addr)", "path: qrPath(liveAddr)");
// The QR popup shows the QR image from the confirm API (qr_code) when there is one; the drawn code is the fallback.
patchOnce("path: qrPath(liveAddr)", "path: qrPath(liveAddr), qrImage: DP.live ? DP.live.qrImage : ''");
// Subscription screen (game avengers API, see UserAppComponent.go): the balance condition uses the API's amount,
// the partner-invitation condition uses the API's invites (s.gameInfo is set when the screen opens).
patchOnce("const uBal = totalAssets,", "const uBal = s.gameInfo ? s.gameInfo.amount : totalAssets,");
patchOnce("uGen = gens[0].v;", "uGen = s.gameInfo ? s.gameInfo.invites : gens[0].v;");
// B3 has no partner-invitation condition; B4 needs at most 4 partner invitations.
patchOnce("gen:3, tx:'480'", "gen:0, tx:'480'");
patchOnce("gen:10, tx:'1,100'", "gen:4, tx:'1,100'");
// The Bi Core free trial card shows Active while the API says the free trial is available.
patchOnce("const st = isOwned(i) ? (p.trial && OA[i] ? 'Completed' : 'Active') : eligible(i) ? 'Ready to buy' : 'Locked';", "const st = p.trial ? ((s.gameInfo ? s.gameInfo.freeTrialAvailable : !OA[i]) ? 'Active' : 'Completed') : isOwned(i) ? 'Active' : eligible(i) ? 'Ready to buy' : 'Locked';");
patchOnce("if (!eligible(pi)) {", "if (eligible(pi) && !isOwned(pi) && pi !== curLevel + 1) return this.toast('Please buy previous level');\n                if (!eligible(pi)) {");
// Free trial plan (BI Core) button: while the API says the free trial is available, it is not activated yet, so the
// button reads "Complete free trial" in white with black text (not "Free trial completed").
patchOnce("planCtaLabel: isOwned(pi) ? (sp.trial && OA[pi] ? 'Free trial completed' : 'Active · Go to Strategy')", "planCtaLabel: isOwned(pi) ? (sp.trial ? (s.gameInfo ? (s.gameInfo.freeTrialAvailable ? 'Complete free trial' : 'Free trial completed') : (OA[pi] ? 'Free trial completed' : 'Active · Go to Strategy')) : 'Active · Go to Strategy')");
patchOnce("planCtaBg: isOwned(pi) ? 'transparent' :", "planCtaBg: isOwned(pi) ? (sp.trial && s.gameInfo && s.gameInfo.freeTrialAvailable ? '#fff' : 'transparent') :");
patchOnce("planCtaColor: pi === curLevel + 1 && eligible(pi) ? '#fff' : '#fff'", "planCtaColor: sp.trial && s.gameInfo && s.gameInfo.freeTrialAvailable ? '#0A0A0A' : '#fff'");
// Subscription purchases go through the purchaseNow API (UserAppComponent.purchasePlan), not a local change.
// The free trial's button claims the free level while the API says the trial is still available.
patchOnce("planCta: () => { if (isOwned(pi)) return this.go('markets');", "planCta: () => { if (sp.trial && s.gameInfo && s.gameInfo.freeTrialAvailable) return this.purchasePlan(pi); if (isOwned(pi)) return this.go('markets');");
patchOnce("'Confirm purchase', () => { this.setState(st => ({owned: [...new Set([...(st.owned || [0]), pi])].sort((x, y) => x - y), ownedLevel: Math.max(st.ownedLevel || 0, pi), sheet: null})); this.toast(VL(pi) + ' activated'); });", "'Confirm purchase', () => this.purchasePlan(pi));");
// Strategy "Order now" (servers sheet): the order goes to the activateGame API (UserAppComponent.placeOrder). The local
// profit animation and the local wallet/bill changes are replaced by the server's result.
patchRange("orderNow: () => { if (!TS.server || !tc) return this.toast('Select a server first');", "id: 'HT' + String(Date.now()).slice(-9), time: new Date().toLocaleDateString('en-US', {month:'short', day:'numeric', year:'numeric'})}); },", "orderNow: () => this.placeOrder(tc, TS),");
// Strategy screen (the "markets" tab, see UserAppComponent.go and applyStrategyInfo): "Recent orders" shows the rows
// from the strategy API (s.strategyOrders); before that data arrives it shows the local strategy bills, as the prototype.
patchOnce("taskHistory: s.bills.filter(b => b.type === 'Strategy Income').slice(0, 4).map(b => ({title: b.title, date: b.date, amt: '+' + this.fmt(b.amt) + ' USDT'})),", "taskHistory: s.strategyOrders || s.bills.filter(b => b.type === 'Strategy Income').slice(0, 4).map(b => ({title: b.title, date: b.date, amt: '+' + this.fmt(b.amt) + ' USDT'})),");
// Assets screen (see UserAppComponent.applyAssetsHistory): the income calendar, the composition and today's note use the
// history API's data (s.assetsView). Before the Assets screen has loaded, the calendar and composition are empty.
patchRange("const cr = this.rng(2026), calAmt = {};", "pick: () => d <= 22 && this.setState({calDay: d})});", `const CAL = (s.assetsView && s.assetsView.calendar) || {label: '', lead: 0, days: 0, today: 0, amounts: {}}, calAmt = CAL.amounts;
    const todayMix = (s.assetsView && s.assetsView.today) || {strategy: 0, team: 0, admin: 0};
    const calCells = [...Array(CAL.lead).fill(null), ...Array.from({length: CAL.days}, (_, i) => i + 1)].map((d, i) => d == null
      ? {d:'', amt:'', bg:'transparent', color:'#fff', op:1, amtColor:'transparent', pick: () => {}}
      : {d: String(d), amt: d <= CAL.today ? '+' + (calAmt[d] >= 1 ? Math.round(calAmt[d]) : calAmt[d] > 0 ? calAmt[d].toFixed(2) : 0) : '',op: d > CAL.today ? .35 : 1,
         bg: s.calDay === d ? 'var(--acc,#6B7280)' : d === CAL.today ? '#1B1C1F' : 'transparent', color: '#fff', amtColor: s.calDay === d ? '#fff' : '#16C784',
         pick: () => d <= CAL.today && this.setState({calDay: d})});`);
patchOnce("calSelLabel: `Oct ${s.calDay} earnings`", "calMonth: CAL.title || '', calSelLabel: `${CAL.label} ${s.calDay} earnings`");
patchOnce("adminNote: \"Today's earnings include 24.10 USDT from tasks, 12.32 USDT team commission and a 2.00 USDT admin bonus (Weekend reward).\",", "adminNote: \"Today's earnings include \" + this.fmt(todayMix.strategy) + \" USDT from strategy, \" + this.fmt(todayMix.team) + \" USDT team commission and \" + this.fmt(todayMix.admin) + \" USDT admin rewards.\",");
patchOnce("const compData = {Week:[168.4, 82.1, 6], Month:[612.3, 298.7, 18], All:[1845.2, 920.9, 80]}[s.comp], compSum = compData.reduce((a, b) => a + b, 0), C = 2 * Math.PI * 54;", "const compData = ((s.assetsView && s.assetsView.compSums) || {Week: [0, 0, 0], Month: [0, 0, 0], All: [0, 0, 0]})[s.comp], compSum = compData.reduce((a, b) => a + b, 0), denom = compSum || 1, C = 2 * Math.PI * 54;");
patchOnce("const len = compData[i] / compSum * C;", "const len = compData[i] / denom * C;");
patchOnce("pct: (compData[i] / compSum * 100).toFixed(1) + '%'", "pct: (compData[i] / denom * 100).toFixed(1) + '%'");
// Billing history: rewards from admins have their own category and filter tab.
patchOnce("const billIcon = {'Strategy Income': [I.mission, 'var(--acc-l,#A3A9B3)'], 'Team commission': [I.team, 'var(--acc-l,#A3A9B3)'],", "const billIcon = {'Strategy Income': [I.mission, 'var(--acc-l,#A3A9B3)'], 'Team commission': [I.team, 'var(--acc-l,#A3A9B3)'], 'Admin rewards': [I.team, 'var(--acc-l,#A3A9B3)'],");
patchOnce("billTabs: ['All','Recharge','Withdrawal','Strategy Income','Team commission','Transfer'].map(l =>", "billTabs: ['All','Recharge','Withdrawal','Strategy Income','Team commission','Admin rewards','Transfer'].map(l =>");
// Partners screen (see UserAppComponent.teamViewOf): the statistics, generations and team list come from the teams API (s.teamView).
// Before the screen has loaded, the statistics are zero. The team list is only shown for the generation the API sent it for.
patchOnce("const gens = [{n:1,t:10,v:5,vol:6820,r:18.40},{n:2,t:18,v:9,vol:9140,r:12.10},{n:3,t:26,v:11,vol:7210,r:6.85},{n:4,t:14,v:6,vol:3480,r:2.20},{n:5,t:8,v:3,vol:1190,r:.65},{n:6,t:4,v:1,vol:420,r:.12}];", "const TV = s.teamView || {todayMembers: 0, todayDepositors: 0, personalCommission: 0, totalDeposits: 0, members: []};\n    const gens = s.teamView ? s.teamView.gens : [{n:1,t:0,v:0,vol:0,r:0},{n:2,t:0,v:0,vol:0,r:0},{n:3,t:0,v:0,vol:0,r:0},{n:4,t:0,v:0,vol:0,r:0},{n:5,t:0,v:0,vol:0,r:0},{n:6,t:0,v:0,vol:0,r:0}];");
patchRange("const rr = this.rng(s.gen * 97), dials = ['+1','+44','+91','+971','+63','+234'];", "team: String(Math.floor(rr() * (7 - s.gen) * 3))}; });", "const members = (TV.members && TV.members[s.gen - 1]) || [];");
patchOnce(`{k:"Today's new members", v:'3'}, {k:"Today's new depositors", v:'2'}, {k:'Total partner personal commission', v:'412.80 USDT'}, {k:'Total partner deposits', v: this.fmt(gens.reduce((a, b) => a + b.vol, 0)) + ' USDT'}`, `{k:"Today's new members", v: String(TV.todayMembers)}, {k:"Today's new depositors", v: String(TV.todayDepositors)}, {k:'Total partner personal commission', v: this.fmt(TV.personalCommission) + ' USDT'}, {k:'Total partner deposits', v: this.fmt(TV.totalDeposits) + ' USDT'}`);
// The Strategy screen's countdowns ("Next order available in") tick every second while the screen is open, also after
// the data came from the API (the prototype only ticks after a local order).
patchOnce("(this.state.screen === 'markets' && this.state.lastOrderAt) ||", "(this.state.screen === 'markets') ||");
// Withdraw review screen: the network is the one the address format implies (BEP20 for 0x, otherwise TRC20).
patchOnce("row('Network', 'USDT TRC20')", "row('Network', t.network || 'USDT TRC20')");
// Withdraw sheet: "Available" shows the balance from the withdrawal API (withdrawBalance in state), not the flexible wallet.
// The minimum withdrawal comes from the withdrawal API (withdrawMinimum in state), shown in the sheet's instructions.
patchOnce("wd: WD, onWdAddr:", "wd: WD, withdrawBalanceStr: s.withdrawBalance === undefined ? '' : this.fmt(s.withdrawBalance) + ' USDT', withdrawMinStr: s.withdrawMinimum ? String(s.withdrawMinimum) : '—', onWdAddr:");
patchOnce("depCopy: () => this.copy(NET.addr,", "depCopy: () => this.copy(liveAddr,");
patchOnce("copyAddress: () => this.copy(NET.addr,", "copyAddress: () => this.copy(liveAddr,");
patchRange("depPaid: () => { if (depLeft <= 0)", "null), 3200); },", "depPaid: () => this.confirmDepositPayment(DP, NET, depLeft),");
// The deposit tabs come from the deposits API (see UserAppComponent.depositNetworks): the prototype list is passed in as the fallback.
patchOnce("const NETS = [\n", "const NETS = this.depositNetworks([\n");
patchOnce("    ];\n    const maintActive", "    ]);\n    const maintActive");

// Withdrawal and KYC.
patchRange("submitWithdraw: () => { const a = parseFloat(WD.amt) || 0;", "st.bills]})); },", "submitWithdraw: () => this.requestWithdrawal(WD),");
patchOnce("if (f) this.upd('kyc', {[key]: URL.createObjectURL(f)}); };", "if (f) this.readImageFile(f, (url) => this.upd('kyc', {[key]: url})); };");
patchOnce("kycSubmit: () => { if (!K.front || !K.back) return this.toast('Upload both photos to continue'); this.upd('kyc', {status: 'pending'}); this.toast('Submitted for review'); },", "kycSubmit: () => { if (!K.front || !K.back) return this.toast('Upload both photos to continue'); this.submitKyc(K, kycC); },");
// The submitted KYC's nationality as the API sends it (e.g. "Indian"); before a submission it is the picked country's name.
patchOnce("{k:'Nationality', v: kycC.name}", "{k:'Nationality', v: K.nationality || kycC.name}");

// Screens that need a signed-in user go to the login screen instead of using a demo account.
patchOnce("const authed = (fn) => () => { if (!s.user) this.setState({user: s.accounts[0]}); fn(); };", "const authed = (fn) => () => { if (!s.user) return this.go('auth'); fn(); };");
patchOnce("else { this.setState({splash: false, user: s.user || s.accounts[0]}); this.go(id); }", "else { if (!s.user) return this.go('auth'); this.setState({splash: false}); this.go(id); }");

// Maintenance from the admin (apiMaintenanceOn) in addition to the prototype's own preview switch.
patchOnce("const maintActive = s.maint || !!this.props.maintenance,", "const maintActive = s.maint || s.apiMaintenanceOn || !!this.props.maintenance,");

// Popup: the admin's first popup banner; the popup only opens when there is one.
patchOnce("const popup = {tag:'Airdrop event'", "const popup = this.popupContent({tag:'Airdrop event'");
patchOnce("cta:'Join now'};", "cta:'Join now'});");
patchOnce("popupOpen: s.popupOpen && s.screen === 'home',", "popupOpen: s.popupOpen && s.screen === 'home' && this.hasPopupBanner(),");

// Home banners: the admin's titles and subtitles (slides without an admin banner keep the prototype text).
patchOnce("      banners: [\n", "      banners: this.bannerSlides([\n");
patchOnce("      ],\n      dots:", "      ]),\n      dots:");

// Ticker: the admin's announcement when live; otherwise the prototype's lines.
patchOnce("go(screen, extra) {", "go(screen: string, extra?: any) {");

// Register: the invite code comes only from a referral link (?tid=...). Without one the field is empty.
patchRange("let invite = 'QXP8L9';", "catch (e) {}", "let invite = '';\n    try { invite = new URLSearchParams(location.search).get('tid') || ''; } catch (e) {}");
// The invitation code can be typed or changed on the register screen (it is not locked): the value is kept in state.invite.
patchOnce("reg: R, invite: s.invite, regIso: R.iso,", "reg: R, invite: s.invite, inviteLocked: s.inviteLocked, onInvite: (e) => this.setState({invite: e.target.value}), regIso: R.iso,");
// The invitation code is locked (the lock icon and "Auto-filled from invite link") only when it came from a referral link.
patchOnce("captcha: this.genCaptcha(), invite,", "captcha: this.genCaptcha(), invite, inviteLocked: !!invite,");
// The login form starts empty (the prototype's demo phone number is not shown).
patchOnce("login: {by:'phone', iso:'us', phone:'2025550147', email:'', pwd:'', showPwd:false, remember:true},", "login: {by:'phone', iso:'us', phone:'', email:'', pwd:'', showPwd:false, remember:true},");
// Register: Submit is grey and does nothing until the Privacy Policy box is ticked (it is ticked by default).
patchOnce("agreeBg: R.agree ? 'var(--acc,#6B7280)' : 'transparent',", "submitBg: R.agree ? 'var(--acc,#6B7280)' : '#26272B', submitColor: R.agree ? '#fff' : 'rgba(255,255,255,.5)', submitCursor: R.agree ? 'pointer' : 'default', agreeBg: R.agree ? 'var(--acc,#6B7280)' : 'transparent',");
patchOnce("if (!R.agree) return this.toast('Please agree to the Privacy Policy');", "if (!R.agree) return;");
patchOnce("const items = ['Welcome to B-Infinity", "const items = this.tickerItems(['Welcome to B-Infinity");
patchOnce("'Airdrop event: 100,000 USDT giveback is live'];", "'Airdrop event: 100,000 USDT giveback is live']);");
// Referral: the refer-a-friend popup and "copy link" use the referral link from the avengers API (refferalLink).
patchOnce("const referral = `https://binfinity.app/reg?tid=${user.code}`;", "const referral = user.referralLink || `https://binfinity.app/reg?tid=${user.code}`;");
// Airdrop popup slides: the view model gets the four slide texts (see popupSlides() in user-app.component.ts).
patchOnce("}), popup,", "}), popup, popupSlides: this.popupSlides(),");
if (/DCLogic/.test(logic)) throw new Error('DCLogic left');
// The header every generated logic file starts with (@ts-nocheck: the prototype code is plain JavaScript).
logic = `// @ts-nocheck
// GENERATED FILE – do not edit by hand.
// Made by tools/convert.js from prototypes/b-infinity-prototype.html (the prototype's logic; React calls replaced by h()/ref()).
// To change it, change the converter or the prototype and regenerate (see client/README.md).
import { h, ref } from './user-h';
` + logic.trim() + '\n';

// ---------- Readable layout for user-logic.ts ----------
// The prototype puts many objects on one long line. TypeScript's own printer re-lays the code out: every object,
// array and block is printed over several lines and the comments are kept. Only the layout changes; the code
// does exactly the same thing (the build and a check of the compiled output confirm it).
const ts = require('typescript');
function formatTypeScript(source) {
  const sourceFile = ts.createSourceFile('user-logic.ts', source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  // Makes a copy of `node` that is always printed over several lines. The copy keeps the original position,
  // so the comments that belong to it are still printed.
  const copyAsMultiLine = (node, copy) => {
    ts.setTextRange(copy, node);
    ts.setOriginalNode(copy, node);
    return copy;
  };
  const spreadOutTransformer = (context) => {
    const visit = (node) => {
      const visited = ts.visitEachChild(node, visit, context); // handle the inner parts first
      if (ts.isObjectLiteralExpression(visited)) return copyAsMultiLine(node, ts.factory.createObjectLiteralExpression(visited.properties, true));
      if (ts.isArrayLiteralExpression(visited)) return copyAsMultiLine(node, ts.factory.createArrayLiteralExpression(visited.elements, true));
      if (ts.isBlock(visited)) return copyAsMultiLine(node, ts.factory.createBlock(visited.statements, true));
      return visited;
    };
    return (root) => ts.visitNode(root, visit);
  };
  const result = ts.transform(sourceFile, [spreadOutTransformer]);
  return ts.createPrinter({ newLine: ts.NewLineKind.LineFeed }).printFile(result.transformed[0]);
}
logic = formatTypeScript(logic);
fs.writeFileSync(path.join(outputDir, 'user-logic.ts'), logic);

// Some template values are not text but whole elements (coins, charts, the order animation) built with h().
// To render those correctly we must know which view-model keys hold elements. We find the class methods that
// return elements, then check each key's assignment in the logic for a call to one of them.
const elementBuilderMethods = new Set();
const methodDeclarationPattern = /^\s{2}([a-zA-Z_]\w*)\s*\([^)]*\)\s*\{/gm;
const methodStarts = []; // [methodName, startIndex]
let methodMatch;
while ((methodMatch = methodDeclarationPattern.exec(prototypeLogic))) methodStarts.push([methodMatch[1], methodMatch.index]);
methodStarts.forEach(([methodName, startIndex], position) => {
  const endIndex = position + 1 < methodStarts.length ? methodStarts[position + 1][1] : prototypeLogic.length;
  const methodBody = prototypeLogic.slice(startIndex, endIndex);
  if (/return\s+(React\.createElement|e\(|h\()/.test(methodBody) || /^\s{2}\w+\([^)]*\)\s*\{\s*return React\.createElement/.test(methodBody)) {
    elementBuilderMethods.add(methodName);
  }
});
const elementValuePattern = new RegExp('React\\.createElement\\(|\\be\\(\'|\\bhb\\(|this\\.(' + [...elementBuilderMethods].join('|') + ')\\(');
// True when some view-model key with this name is assigned an element (rather than text) in the logic.
function isElementKey(key) {
  const assignmentPattern = new RegExp('[{,\\s]' + key + '\\s*:\\s*([^\\n]{0,240})', 'g');
  let assignment;
  while ((assignment = assignmentPattern.exec(prototypeLogic))) {
    if (elementValuePattern.test(assignment[1].slice(0, 160))) return true;
  }
  return false;
}

// ---------- 3b. markup: dc-runtime template -> Angular template (user-app.html) ----------
// The prototype's <helmet> block holds its <style> tags: one with @font-face rules, one with the app CSS.
const helmet = prototypeMarkup.match(/<helmet>([\s\S]*?)<\/helmet>/)[1];
const helmetStyles = [...helmet.matchAll(/<style>([\s\S]*?)<\/style>/g)].map((styleMatch) => styleMatch[1]);
const fontCss = helmetStyles.find((css) => css.includes('@font-face')) || '';
const appCss = helmetStyles.find((css) => css.includes('@keyframes')) || '';

// The app screen is the 402x874 div inside the phone frame; everything outside it (frame, demo box) is dropped.
const screenOpenTagStart = prototypeMarkup.indexOf('<div style="width:402px;height:874px;');
const screenOpenTagEnd = prototypeMarkup.indexOf('>', screenOpenTagStart) + 1;
const frameCloseIndex = prototypeMarkup.lastIndexOf('</x-import>');
const screenCloseIndex = prototypeMarkup.lastIndexOf('</div>', frameCloseIndex);
let screenStyle = prototypeMarkup.slice(screenOpenTagStart, screenOpenTagEnd).match(/style="([^"]*)"/)[1]
  .replace('width:402px;height:874px;', 'width:100%;height:100%;');
let screenBody = prototypeMarkup.slice(screenOpenTagEnd, screenCloseIndex);

const openBlockScopes = []; // innermost first: '@if' or the loop variable name of an enclosing @for
const usedElementKeys = new Set();
// Prefixes a template expression with "vm." unless it starts with a loop variable or is a literal.
function scoped(expression) {
  expression = expression.trim();
  if (expression === 'true' || expression === 'false' || expression === 'null') return expression;
  const rootName = expression.split('.')[0];
  for (const scopeName of openBlockScopes) if (scopeName === rootName) return expression;
  return 'vm.' + expression;
}
const interpolationOnly = /^\{\{\s*([^}]+?)\s*\}\}$/;
const escapeTemplateText = (text) => text.replace(/@/g, '&#64;').replace(/\{/g, '&#123;').replace(/\}/g, '&#125;');
const DOM_EVENT_NAMES = { click: 'click', input: 'input', blur: 'blur', 'key-down': 'keydown', scroll: 'scroll',
  'pointer-move': 'pointermove', 'pointer-leave': 'pointerleave', 'pointer-up': 'pointerup', 'pointer-down': 'pointerdown', 'pointer-cancel': 'pointercancel' };

// Converts one HTML tag of the prototype template into its Angular form:
//   <sc-if value="{{ x }}">           → @if (vm.x) {
//   <sc-for list="{{ xs }}" as="x">   → @for (x of vm.xs; track $index) {
//   </sc-if>, </sc-for>               → }
//   sc-camel-on-click="{{ f }}"       → (click)="vm.f($event)"
//   attr="{{ x }}"                    → [attr.attr]="vm.x"
function convertTag(tag) {
  if (/^<sc-if\b/.test(tag)) {
    const condition = tag.match(/value="\{\{\s*([^}]+?)\s*\}\}"/)[1];
    openBlockScopes.unshift('@if');
    return '@if (' + scoped(condition) + ') {';
  }
  if (/^<sc-for\b/.test(tag)) {
    const listExpression = tag.match(/list="\{\{\s*([^}]+?)\s*\}\}"/)[1];
    const loopVariable = tag.match(/as="([^"]+)"/)[1];
    const forBlock = '@for (' + loopVariable + ' of ' + scoped(listExpression) + '; track $index) {';
    openBlockScopes.unshift(loopVariable);
    return forBlock;
  }
  if (/^<\/sc-(if|for)>/.test(tag)) { openBlockScopes.shift(); return '}'; }
  if (/^<\//.test(tag) || /^<!/.test(tag)) return tag;

  const tagParts = tag.match(/^<([a-zA-Z][\w-]*)([\s\S]*?)(\/?)>$/);
  if (!tagParts) throw new Error('bad tag ' + tag);
  const [, tagName, attributeText, selfClose] = tagParts;
  const isFileInput = /type="file"/.test(attributeText);
  const convertedAttributes = [];
  const attributePattern = /([^\s=]+)(?:="([^"]*)")?/g;
  let attributeMatch;
  while ((attributeMatch = attributePattern.exec(attributeText))) {
    let [, attributeName, attributeValue] = attributeMatch;
    if (attributeName.startsWith('hint-')) continue;
    if (attributeName === 'ref') { convertedAttributes.push('data-ref="' + attributeValue.match(interpolationOnly)[1] + '"'); continue; }
    if (attributeName === 'sc-camel-view-box') { convertedAttributes.push('viewBox="' + attributeValue + '"'); continue; }
    const eventMatch = attributeName.match(/^sc-camel-on-(.+)$/);
    if (eventMatch) {
      let domEventName = eventMatch[1] === 'change' ? (isFileInput ? 'change' : 'input') : DOM_EVENT_NAMES[eventMatch[1]];
      if (!domEventName) throw new Error('unknown event ' + attributeName);
      // Controlled inputs: sync bindings right after typing so a later reset to '' is detected.
      const syncAfterInput = domEventName === 'input' || domEventName === 'change' ? '; uSync()' : '';
      convertedAttributes.push('(' + domEventName + ')="' + scoped(attributeValue.match(interpolationOnly)[1]) + '($event)' + syncAfterInput + '"');
      continue;
    }
    if (attributeValue === undefined) { convertedAttributes.push(attributeName); continue; }
    if (!attributeValue.includes('{{')) { convertedAttributes.push(attributeName + '="' + attributeValue + '"'); continue; }
    if (attributeName === 'style' || attributeName === 'placeholder') {
      convertedAttributes.push(attributeName + '="' + attributeValue.replace(/\{\{\s*([^}]+?)\s*\}\}/g, (_, expression) => '{{ ' + scoped(expression) + ' }}') + '"');
      continue;
    }
    const singleInterpolation = attributeValue.match(interpolationOnly);
    if (singleInterpolation) {
      convertedAttributes.push((attributeName === 'value' ? '[value]' : '[attr.' + attributeName + ']') + '="' + scoped(singleInterpolation[1]) + '"');
      continue;
    }
    // Mixed text and interpolations -> one string-concatenation binding.
    const concatenatedParts = attributeValue.split(/(\{\{\s*[^}]+?\s*\}\})/).filter(Boolean).map((segment) => {
      const interpolation = segment.match(interpolationOnly);
      return interpolation ? '(' + scoped(interpolation[1]) + ')' : "'" + segment.replace(/'/g, "\\'") + "'";
    });
    convertedAttributes.push('[attr.' + attributeName + ']="' + concatenatedParts.join(' + ') + '"');
  }
  return '<' + tagName + (convertedAttributes.length ? ' ' + convertedAttributes.join(' ') : '') + selfClose + '>';
}

// Converts the text between tags. Each {{ value }} becomes one of:
//   - inside an SVG: plain text (an HTML <span> is not drawn inside SVG)
//   - an element value: <span [uMorph]> which renders the element and keeps its animations running
//   - plain text: <span class="sc-interp">, exactly like the prototype's runtime does
function convertText(text) {
  return text.split(/(\{\{\s*[^}]+?\s*\}\})/).map((segment) => {
    const interpolation = segment.match(interpolationOnly);
    if (!interpolation) return escapeTemplateText(segment);
    const expression = interpolation[1].trim();
    const key = expression.split('.').pop(); // "tx.title" -> "title"
    // Inside SVG an HTML span is not rendered (the prototype loses these labels); use plain text.
    if (svgDepth > 0) return '{{ uShow(' + scoped(expression) + ') ? ' + scoped(expression) + " : '' }}";
    // uMorph patches the DOM in place, so animations inside these elements keep running across re-renders.
    if (isElementKey(key)) { usedElementKeys.add(expression); return '<span style="display:contents" [uMorph]="' + scoped(expression) + '"></span>'; }
    return '@if (uShow(' + scoped(expression) + ')) {<span class="sc-interp">{{ ' + scoped(expression) + ' }}</span>}';
  }).join('');
}

// Walk the screen markup piece by piece: each piece is either a tag ("<...>") or the text between tags.
let html = '';
let svgDepth = 0; // > 0 while we are inside an <svg> element
const tagOrTextPattern = /<[^>]+>|[^<]+/g;
let token;
while ((token = tagOrTextPattern.exec(screenBody))) {
  const tokenText = token[0];
  if (/^<svg\b/.test(tokenText) && !/\/>$/.test(tokenText)) svgDepth++;
  if (/^<\/svg>/.test(tokenText)) svgDepth--;
  html += tokenText[0] === '<' ? convertTag(tokenText) : convertText(tokenText);
}
if (svgDepth) throw new Error('unbalanced svg');
if (openBlockScopes.length) throw new Error('unbalanced sc blocks');

// Full-height screens were fixed to the prototype phone's 874px; let them fill the real screen instead.
html = html.replace(/height:874px;/g, 'min-height:100%;');

// Exact-match replacement in the converted template (fails loudly if the text is not there exactly once).
function patchHtmlOnce(from, to) {
  if (html.split(from).length !== 2) throw new Error('expected one template match for: ' + from);
  html = html.replace(from, () => to);
}
// Deposit QR popup: the QR image from the confirm API replaces the drawn code (the drawn one stays as the fallback).
patchHtmlOnce('<svg width="172" height="172" viewBox="0 0 29 29" shape-rendering="crispEdges"><path [attr.d]="vm.depQr.path" fill="#0A0A0A"></path></svg>', '@if (vm.depQr.qrImage) {<img [src]="vm.depQr.qrImage" alt="Deposit QR code" width="172" height="172" style="display:block;width:172px;height:172px"/>} @else {<svg width="172" height="172" viewBox="0 0 29 29" shape-rendering="crispEdges"><path [attr.d]="vm.depQr.path" fill="#0A0A0A"></path></svg>}');
patchHtmlOnce('<span style="color:rgba(255,255,255,.5)">Available @if (uShow(vm.flexStr)) {<span class="sc-interp">{{ vm.flexStr }}</span>}</span></div><div style="height:50px;border-radius:14px;background:#18191C;border:1px solid rgba(255,255,255,.09);display:flex;align-items:center"><input [value]="vm.wd.amt"', '<span style="color:rgba(255,255,255,.5)">Available @if (uShow(vm.withdrawBalanceStr)) {<span class="sc-interp">{{ vm.withdrawBalanceStr }}</span>}</span></div><div style="height:50px;border-radius:14px;background:#18191C;border:1px solid rgba(255,255,255,.09);display:flex;align-items:center"><input [value]="vm.wd.amt"');
// Deposit sheet: the minimum in the instructions comes from the deposits API (vm.depMin), not the prototype's fixed "70 USDT".
patchHtmlOnce('The minimum recharge amount is 70 USDT. Deposits require', 'The minimum recharge amount is {{ vm.depMin }}. Deposits require');
// Withdraw sheet: the minimum in the instructions comes from the withdrawal API (vm.withdrawMinStr), not the prototype's "20 USDT".
patchHtmlOnce('The minimum withdrawal amount per transaction is 20 USDT to 50,000 USDT.', 'The minimum withdrawal amount per transaction is {{ vm.withdrawMinStr }} USDT to 50,000 USDT.');
// Register screen: the "Auto-filled from invite link" label only shows when a referral code is present.
// The calendar header is the current month (it was the prototype's "October 2026").
patchHtmlOnce('>October 2026</div>', '>{{ vm.calMonth }}</div>');
patchHtmlOnce('<span style="color:var(--acc-l,#A3A9B3)">Auto-filled from invite link</span>','@if (vm.inviteLocked) {<span style="color:var(--acc-l,#A3A9B3)">Auto-filled from invite link</span>}');
// The invitation field looks like the other fields (not the blue box); the lock icon shows only with a referral-link code.
patchHtmlOnce('height:52px;border-radius:14px;background:rgba(var(--acc-rgb,107,114,128),.1);border:1px solid rgba(var(--acc-rgb,107,114,128),.45);display:flex;align-items:center;padding:0 14px;gap:10px', 'height:52px;border-radius:14px;background:#141517;border:1px solid rgba(255,255,255,.09);display:flex;align-items:center;padding:0 14px;gap:10px');
patchHtmlOnce('<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="stroke:var(--acc-l,#A3A9B3)"><path d="M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4"></path></svg>', '@if (vm.inviteLocked) {<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="stroke:var(--acc-l,#A3A9B3)"><path d="M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4"></path></svg>}');
// The invitation code box is an input (it was a read-only text box): typing updates state.invite, which the register call sends.
patchHtmlOnce('<div style="flex:1;font-size:16px;font-weight:800;letter-spacing:.12em">@if (uShow(vm.invite)) {<span class="sc-interp">{{ vm.invite }}</span>}</div>', '<input [value]="vm.invite" (input)="vm.onInvite($event); uSync()" placeholder="Enter invitation code" autocomplete="off" style="flex:1;min-width:0;height:100%;padding:0;background:none;border:none;outline:none;color:#fff;font:600 15px \'Manrope\',sans-serif">');
// Replaces the converted template text from `startText` through `endText` (inclusive). Both must match once, in order.
function patchHtmlRange(startText, endText, to) {
  if (html.split(startText).length !== 2) throw new Error('expected one template match for: ' + startText);
  const start = html.indexOf(startText);
  const endAt = html.indexOf(endText, start);
  if (endAt < 0) throw new Error('end not found for: ' + startText);
  html = html.slice(0, start) + to + html.slice(endAt + endText.length);
}
// "How B-Infinity works": the placeholder box becomes the explainer video (served from src/assets/videos).
// preload="metadata" so the video file is only downloaded when someone presses play.
patchHtmlRange(
  '<div (click)="vm.playVideo($event)" style="position:relative;height:204px;',
  'project explainer video</div>\n    </div>',
  '<div style="position:relative;height:204px;border-radius:24px;border:1px solid rgba(255,255,255,.09);overflow:hidden;background:#000">' +
  '<video src="/assets/videos/how-b-infinity-works.mp4" controls playsinline preload="metadata" ' +
  'style="width:100%;height:100%;object-fit:contain;display:block"></video></div>'
);
// Home screen: the "Markets" section is removed (everything from its heading up to "Trusted partners").
// The stop text is kept. patchHtmlRemove fails loudly if the template changes.
function patchHtmlRemove(startText, stopText) {
  if (html.split(startText).length !== 2) throw new Error('expected one template match for: ' + startText);
  const start = html.indexOf(startText);
  const stopAt = html.indexOf(stopText, start);
  if (stopAt < 0) throw new Error('stop text not found for: ' + startText);
  html = html.slice(0, start) + html.slice(stopAt);
}
patchHtmlRemove(
  '<div style="font-size:19px;font-weight:800;margin:28px 0 0">Markets</div>',
  '<div style="font-size:19px;font-weight:800;margin:28px 0 14px">Trusted partners</div>'
);

// Airdrop popup: each slide's title and subtitle come from vm.popupSlides (the API's popup texts). The tags and
// buttons stay as in the prototype.
patchHtmlOnce('>100,000 USDT giveback<', '>{{ vm.popupSlides[0].title }}<');
patchHtmlOnce('>Complete KYC and make one deposit to share the pool.<', '>{{ vm.popupSlides[0].sub }}<');
patchHtmlOnce('>Up to 3.2% daily yield<', '>{{ vm.popupSlides[1].title }}<');
patchHtmlOnce('>Unlock QS-2 servers with 60-minute faster cycles.<', '>{{ vm.popupSlides[1].sub }}<');
patchHtmlOnce('>Invite friends, earn 10%<', '>{{ vm.popupSlides[2].title }}<');
patchHtmlOnce('>Get commission on every level-1 deposit your partners make.<', '>{{ vm.popupSlides[2].sub }}<');
patchHtmlOnce('>One order. Daily profit.<', '>{{ vm.popupSlides[3].title }}<');
patchHtmlOnce('>Create your strategy order every 24 hours from Strategy.<', '>{{ vm.popupSlides[3].sub }}<');
// Register screen: Submit colour follows the Privacy Policy box.
patchHtmlOnce('(click)="vm.submitRegister($event)" style="height:56px;border-radius:999px;background:var(--acc,#6B7280);', '(click)="vm.submitRegister($event)" style="height:56px;border-radius:999px;background:{{ vm.submitBg }};color:{{ vm.submitColor }};');
patchHtmlOnce('cursor:pointer;margin-top:4px" style-hover="background:var(--acc-h,#7C838E)">Submit</div>', 'cursor:{{ vm.submitCursor }};margin-top:4px" style-hover="background:var(--acc-h,#7C838E)">Submit</div>');

// ---------- Readable template: a comment before each screen and sheet ----------
// The template is one long tree, so these comments make each screen easy to find (search for "SCREEN:").
// A comment is removed when Angular builds the page, so the screen looks the same.
const SCREEN_LABELS = {
  isAuth: 'Sign in / sign up (start screen)',
  isRegister: 'Register form',
  isLogin: 'Login form',
  isHome: 'Home tab',
  isPlans: 'Subscription (plans) screen',
  isMarkets: 'Strategy (markets) tab',
  isDetail: 'Coin detail screen',
  isTrade: 'Trade (buy / sell) screen',
  isSuccess: 'Order result screen',
  isTeam: 'Team screen',
  isAssets: 'Assets tab (wallet)',
  isBills: 'Bills (billing history) screen',
  isHelp: 'Help center screen',
  isPoints: 'Points mall screen',
  isAgency: 'Agency alliance screen',
  isAbout: 'About us screen',
  isTxHistory: 'Transaction history screen',
  isProfile: 'Profile tab',
  isKyc: 'KYC (identity check) screen',
  sheetCountry: 'Sheet: country picker',
  sheetLang: 'Sheet: language picker',
  sheetChat: 'Sheet: chat with support',
  sheetInfo: 'Sheet: information message',
  sheetPassword: 'Sheet: change login password',
  sheetTransfer: 'Sheet: transfer',
  sheetDeposit: 'Sheet: deposit',
  sheetWithdraw: 'Sheet: withdraw',
  sheetSupport: 'Sheet: support',
  sheetServers: 'Sheet: choose a server (strategy order)',
  sheetSalary: 'Sheet: salary',
  popupOpen: 'Airdrop popup (over the home screen)',
  referOn: 'Refer-a-friend overlay',
  maintOn: 'Maintenance page (covers the app)',
  txOn: 'Transaction result overlay',
  depQrOn: 'Deposit QR overlay',
  fxOn: 'Order animation overlay',
  toastOn: 'Toast message',
};
const seenLabels = new Set();
html = html.replace(/^([ ]*)@if \(vm\.(\w+)\) \{/gm, (whole, indent, flag) => {
  const label = SCREEN_LABELS[flag];
  if (!label) return whole;
  // The second "isDetail" block is the bottom buy/sell bar of the same coin detail screen.
  const displayLabel = flag === 'isDetail' && seenLabels.has(flag) ? 'Coin detail: bottom buy / sell bar' : label;
  seenLabels.add(flag);
  return indent + '<!-- SCREEN: ' + displayLabel + ' -->\n' + whole;
});

// Phones are shorter than the 874px design: hooks so the server sheet can keep its button on screen (see CSS).
function addClassToOnlyMatch(divPattern, className) {
  const matchCount = (html.match(divPattern) || []).length;
  if (matchCount !== 1) throw new Error('expected one match for ' + divPattern + ', found ' + matchCount);
  html = html.replace(divPattern, (divTag) => divTag.replace('<div ', '<div class="' + className + '" '));
}
addClassToOnlyMatch(/<div style="position:absolute;left:0;right:0;bottom:0;z-index:61;max-height:82%;[^"]*">/, 'u-sheet');
addClassToOnlyMatch(/<div style="overflow-y:auto;flex:1;min-height:0;max-height:430px;[^"]*">/, 'u-srv-list');
addClassToOnlyMatch(/<div style="position:absolute;left:16px;right:16px;bottom:22px;z-index:151;[^"]*">/, 'u-res-card');
addClassToOnlyMatch(/<div style="display:flex;gap:10px;margin-top:12px;animation:hRise \.7s cubic-bezier\(\.2,\.8,\.2,1\) \.7s both">/, 'u-res-actions');
// Wrap the screen in our responsive shell (styled in user-app.css) instead of the prototype's phone frame.
const GENERATED_HTML_HEADER = `<!--
  GENERATED FILE – do not edit by hand.
  Made by tools/convert.js from prototypes/b-infinity-prototype.html (the prototype's screens).
  To change it, change the converter or the prototype and regenerate (see client/README.md).
-->
`;
// The shell also shows the loader for every API call: the same top bar and spinner the admin uses.
// <app-progress-bar> reads LoadingService; the overlay appears while a call is running.
const template = GENERATED_HTML_HEADER + `<div class="u-root" data-ref="rootRef">
  <app-progress-bar />
  @if (loading.busy()) {
    <div class="u-loading"><app-loader [compact]="true" /></div>
  }
  <div class="u-screen" data-ref="screenRef">
    <div style="${screenStyle}">${html}</div>
  </div>
</div>
`;
fs.writeFileSync(path.join(outputDir, 'user-app.html'), template);

// ---------- 3c. css: prototype styles + responsive shell (user-app.css) ----------
// Keep only the Inter font faces (Manrope comes from @fontsource) and point them at src/assets/fonts/.
const interFontFaces = (fontCss.match(/@font-face\s*\{[^}]*\}/g) || []).filter((fontFace) => /'Inter'/.test(fontFace));
const fontFiles = [];
const interFontCss = interFontFaces.map((fontFace) => fontFace.replace(/url\("([^"]+)"\)/, (_, fontFile) => {
  fontFiles.push(fontFile);
  return 'url("/assets/fonts/' + fontFile + '")';
})).join('\n');
// Global rules from the prototype (body, a, input placeholder) are limited to the user app (.u-root)
// so they don't leak into the admin panel.
const scopedAppCss = appCss
  .replace(/^body\{[^}]*\}\s*$/m, '')
  .replace(/^a\{/m, '.u-root a{').replace(/\}a:hover\{/, '}.u-root a:hover{')
  .replace(/^input::placeholder/m, '.u-root input::placeholder').trim();
fs.writeFileSync(path.join(outputDir, 'user-app.css'), `/* GENERATED FILE – do not edit by hand.
   Made by tools/convert.js from prototypes/b-infinity-prototype.html (the prototype's styles + the responsive shell).
   To change it, change the converter or the prototype and regenerate (see client/README.md). */
${interFontCss}
${scopedAppCss}

/* Responsive shell (replaces the prototype's phone frame). The screen keeps the 402px design width;
   the component zooms it to the phone's width so every screen matches the prototype on any phone. */
.u-root { width: 100%; height: 100dvh; overflow: hidden; display: flex; justify-content: center; background: #050506; }
.u-screen { position: relative; flex: none; width: 402px; height: 100dvh; overflow: hidden; background: #0A0A0A; }
@media (min-width: 601px) { .u-screen { box-shadow: 0 0 0 1px rgba(255,255,255,.08), 0 30px 80px rgba(0,0,0,.6); } }
/* The admin's global reset uses border-box; the prototype screens are laid out with the browser default. */
.u-screen *, .u-screen *::before, .u-screen *::after { box-sizing: content-box; }
/* Server sheet: lay out as a column so the server list shrinks and scrolls and "Order now" stays visible.
   (The prototype marks the list flex:1 and the rest flex:none, but its sheet is display:block.) */
.u-screen .u-sheet:has(> .u-srv-list) { display: flex !important; flex-direction: column; overflow: hidden !important; }
/* Order result card on very short phones (the component adds .u-res-fit only when the card doesn't fit):
   leave room above it for the coin, scroll its content, and keep "View bills / Done" pinned to its bottom. */
.u-screen .u-res-card.u-res-fit { max-height: calc(100% - 22px - 92px); overflow-y: auto; }
.u-screen .u-res-fit .u-res-actions { position: sticky; bottom: -16px; align-self: stretch; margin-top: 0 !important; margin-bottom: -16px; padding: 12px 0 16px; background: #111214; }
/* Loader for every API call: covers the screen while a request runs (the top bar is in app-progress-bar). */
.u-loading { position: fixed; inset: 0; z-index: 1000; display: flex; align-items: center; justify-content: center; background: rgba(0,0,0,.45); }
/* The admin's loader is a card; in the overlay it is just the spinner and its text, with no card or minimum height. */
.u-loading .loader { min-height: 0; background: transparent; border: 0; animation: none; }
/* The top bar shows at once while a call runs (no fade, which can stay at 0 in a background tab). Scoped to the user app. */
.u-root .progress-bar.on { opacity: 1; transition: none; }
`);

// Font files the CSS references; copy these into src/assets/fonts/ if the prototype's fonts change.
fs.writeFileSync(path.join(unpackDir, 'fonts.txt'), fontFiles.join('\n'));
console.log('elem methods:', [...elementBuilderMethods].join(','));
console.log('elem keys used:', [...usedElementKeys].join(','));
console.log('html', template.length, 'logic', logic.length, 'fonts', fontFiles.length);
