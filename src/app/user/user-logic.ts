// @ts-nocheck
// GENERATED FILE – do not edit by hand.
// Made by tools/convert.js from prototypes/b-infinity-prototype.html (the prototype's logic; React calls replaced by h()/ref()).
// To change it, change the converter or the prototype and regenerate (see client/README.md).
import { h, ref } from './user-h';
import { environment } from '../../environments/environment';
export class UserAppLogic {
    version = 0;
    props: any = {};
    state: any = {};
    pendingCallbacks: Array<() => void> = [];
    setState(p: any, cb?: () => void): void {
        const patch = typeof p === 'function' ? p(this.state) : p;
        if (cb)
            this.pendingCallbacks.push(cb);
        if (!patch)
            return;
        this.state = Object.assign({}, this.state, patch);
        this.version++;
    }
    forceUpdate(): void {
        this.version++;
    }
    // The deposit tabs. The base keeps the prototype's list; UserAppComponent overrides this with the deposits API's networks.
    depositNetworks(prototypeNetworks: any[]): any[] {
        return prototypeNetworks;
    }
    // Claims the free trial (plan 0) or buys a plan. UserAppComponent overrides this with the purchaseNow API.
    purchasePlan(planIndex: number): void {
        void planIndex;
    }
    // Order now on the Strategy screen. UserAppComponent overrides this with the activateGame API.
    placeOrder(order: any, task: any): void {
        void order;
        void task;
    }
    // Opens an outside link (e.g. Telegram) in a new tab; without a link the user is told it is not available yet.
    openLink(url: string | undefined, name: string): void {
        if (!url)
            return (this as any).toast(name + ' link is not available yet');
        window.open(url, '_blank', 'noopener');
    }
    // The support link for the header support icon ('header') or "Contact customer care" in the Forgot password popup ('forgot').
    // UserAppComponent overrides this with the links from the getSupportLink API.
    supportLink(which: 'header' | 'forgot'): string | undefined {
        void which;
        return undefined;
    }
    base = [
        {
            id: 'btc', sym: 'BTC', name: 'Bitcoin', price: 67412.2, chg: 2.84, glyph: '₿', cap: '$1.33T', vol: '$38.2B'
        },
        {
            id: 'eth', sym: 'ETH', name: 'Ethereum', price: 3284.55, chg: 1.92, glyph: 'Ξ', cap: '$394.8B', vol: '$17.6B'
        },
        {
            id: 'bch', sym: 'BCH', name: 'Bitcoin Cash', price: 482.3, chg: 4.21, glyph: 'B', cap: '$9.5B', vol: '$410M'
        },
        {
            id: 'xrp', sym: 'XRP', name: 'XRP', price: 0.6123, chg: 1.08, glyph: 'X', cap: '$34.5B', vol: '$1.4B'
        },
        {
            id: 'doge', sym: 'DOGE', name: 'Dogecoin', price: 0.1621, chg: 8.73, glyph: 'Ð', cap: '$23.6B', vol: '$2.3B'
        },
        {
            id: 'ltc', sym: 'LTC', name: 'Litecoin', price: 84.6, chg: 3.12, glyph: 'Ł', cap: '$6.3B', vol: '$520M'
        },
        {
            id: 'sol', sym: 'SOL', name: 'Solana', price: 172.4, chg: -3.41, glyph: 'S', cap: '$80.2B', vol: '$4.1B'
        },
        {
            id: 'avax', sym: 'AVAX', name: 'Avalanche', price: 38.12, chg: -1.12, glyph: 'A', cap: '$15.6B', vol: '$612M'
        },
        {
            id: 'ada', sym: 'ADA', name: 'Cardano', price: 0.4512, chg: -0.62, glyph: '₳', cap: '$16.0B', vol: '$388M'
        },
    ];
    icons = {
        home: 'M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1z', markets: 'M3 17l6-6 4 4 8-8M15 7h6v6', user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
        wallet: 'M3 7a2 2 0 0 1 2-2h13v4M3 7v11a2 2 0 0 0 2 2h15V9H5a2 2 0 0 1-2-2zM16 14.5h.01',
        deposit: 'M12 3v12M7 10l5 5 5-5M5 21h14', withdraw: 'M12 21V9M7 14l5-5 5 5M5 3h14', orders: 'M6 3h12v18H6zM9 8h6M9 12h6M9 16h4',
        refer: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M19 8v6M16 11h6', agency: 'M4 8h16v12H4zM9 8V5h6v3M4 13h16',
        about: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 11v6M12 7h.01', help: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.7M12 17h.01',
        mission: 'M12 2l8.5 4.9v9.8L12 21.6l-8.5-4.9V6.9zM3.5 6.9L12 11.8l8.5-4.9M12 11.8v9.8M7.75 4.45l8.5 4.9M16.25 4.45l-8.5 4.9M3.5 11.8l8.5 4.9 8.5-4.9M7.75 9.35v9.8M16.25 9.35v9.8', plans: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5M3 17l9 5 9-5', team: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M17 3.5a4 4 0 0 1 0 7.5M22 21a7 7 0 0 0-4-6.3',
        salary: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM15 8.5c-.5-1-1.7-1.5-3-1.5-1.7 0-3 .9-3 2.2 0 3 6 1.6 6 4.6 0 1.3-1.3 2.2-3 2.2-1.4 0-2.6-.6-3-1.6M12 5v2M12 17v2',
        telegram: 'M22 2L11 13M22 2l-7 20-4-9-9-4z', bill: 'M6 2h12v20l-3-2-3 2-3-2-3 2zM9 7h6M9 11h6M9 15h4', mall: 'M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2',
        kyc: 'M12 2l8 3v7c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V5zM9 12l2 2 4-4', lock: 'M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4',
        globe: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20',
        care: 'M4 15v-3a8 8 0 0 1 16 0v3M4 15a2 2 0 0 0 2 2h1v-5H6a2 2 0 0 0-2 2zM20 15a2 2 0 0 1-2 2h-1v-5h1a2 2 0 0 1 2 2z',
        transfer: 'M7 4v14M7 4L3 8M7 4l4 4M17 20V6M17 20l-4-4M17 20l4-4',
        eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
        eyeOff: 'M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.8 8.4 2 12 2 12s3.5 7 10 7c1.8 0 3.4-.5 4.8-1.3M9.9 9.9a3 3 0 0 0 4.2 4.2',
    };
    cache = {};
    rootRef = ref();
    applyAccent() {
        const el = this.rootRef.current;
        if (!el)
            return;
        const ACC = {
            Gray: {
                p: '#6B7280', l: '#A3A9B3', h: '#7C838E', l2: '#959CA6', d: '#25282D', d1: '#454A52', d2: '#1B1D21', d3: '#121316', xl: '#D9DCE1', rgb: '107,114,128', lrgb: '163,169,179'
            },
            Blue: {
                p: '#0A63F1', l: '#4C8DFF', h: '#1A70FF', l2: '#3D86FF', d: '#04276B', d1: '#0745B0', d2: '#031E52', d3: '#021640', xl: '#B8D2FF', rgb: '10,99,241', lrgb: '76,141,255'
            },
        };
        const a = ACC[this.props.accent] || ACC.Gray;
        const map = {
            '--acc': a.p, '--acc-l': a.l, '--acc-h': a.h, '--acc-l2': a.l2, '--acc-d': a.d, '--acc-d1': a.d1, '--acc-d2': a.d2, '--acc-d3': a.d3, '--acc-xl': a.xl, '--acc-rgb': a.rgb, '--acc-l-rgb': a.lrgb
        };
        for (const k in map)
            el.style.setProperty(k, map[k]);
    }
    plansRef = ref();
    componentDidUpdate() {
        this.applyAccent();
        if (this.state.screen === 'plans' && !this._plansPlaced && this.plansRef.current) {
            this._plansPlaced = true;
            this.plansRef.current.scrollLeft = this.state.planIdx * 312;
        }
        if (this.state.screen !== 'plans')
            this._plansPlaced = false;
    }
    startFx(pending) {
        clearInterval(this.fxI);
        this.fxT0 = Date.now();
        this.setState(s => ({
            sheet: null, fxTick: 0, task: {
                ...s.task, phase: 'fx', pending
            }
        }));
        this.fxI = setInterval(() => {
            const t = Date.now() - this.fxT0;
            if (t < 4300) {
                const phase = (v) => v < 1700 ? 0 : v < 3200 ? 1 : 2;
                if (phase(t) !== phase(this.state.fxTick || 0))
                    this.setState({
                        fxTick: t
                    });
                return;
            }
            clearInterval(this.fxI);
            this.setState(s => {
                const p = s.task.pending, u = {
                    ...s.ordersUsed
                };
                u[p.lvl] = (u[p.lvl] || 0) + 1;
                return {
                    ordersUsed: u, lastOrderAt: Date.now(), orderAt: {
                        ...(s.orderAt || {}), [p.lvl]: Date.now()
                    }, taskToday: s.taskToday + p.profit,
                    wallet: {
                        ...s.wallet, flexible: s.wallet.flexible + p.profit, today: s.wallet.today + p.profit, cumulative: s.wallet.cumulative + p.profit
                    },
                    bills: [
                        {
                            type: 'Strategy Income', title: 'Strategy order · ' + p.name + ' · ' + p.server, date: new Date().toLocaleDateString('en-US', {
                                month: 'short', day: 'numeric', year: 'numeric'
                            }), amt: p.profit, status: 'Completed'
                        }, ...s.bills
                    ],
                    orders: [
                        {
                            id: p.id, vip: p.name, server: p.group + '-' + p.server, amount: p.amount, rate: p.rate, lev: p.lev, start: p.start, end: p.end, total: p.total, fee: p.fee, income: p.profit
                        }, ...s.orders
                    ],
                    task: {
                        ...s.task, phase: 'done', result: p
                    }
                };
            });
        }, 70);
    }
    fxEl() {
        const e = h, t = this.state.fxTick || 0, p = this.state.task.pending || {}, done = this.state.task.phase === 'done';
        const cx = 201, cy = 400, coinY = done ? (this.resCoinY ?? 128) : cy;
        const caption = t < 1700 ? 'Connecting to ' + p.server : t < 3200 ? 'Executing strategy' : 'Booking profit';
        return e('div', {
            style: {
                position: 'absolute', inset: 0, zIndex: 150, background: '#050506', overflow: 'hidden', animation: 'hFade .4s ease'
            }
        }, e('div', {
            style: {
                position: 'absolute', left: cx - 9, top: 0, width: 18, height: cy, transformOrigin: 'top center', borderRadius: '0 0 9px 9px',
                background: 'linear-gradient(90deg, #0A63F1 0%, #4C8DFF 22%, #EAF2FF 50%, #4C8DFF 78%, #0A63F1 100%)', boxShadow: '0 0 16px rgba(76,141,255,.95), 0 0 48px rgba(10,99,241,.9), 0 0 120px rgba(10,99,241,.7)', WebkitMaskImage: 'linear-gradient(180deg, transparent 0%, #000 35%)', maskImage: 'linear-gradient(180deg, transparent 0%, #000 35%)',
                animation: 'hBeamFall 1.8s cubic-bezier(.55,0,.25,1) both'
            }
        }), e('div', {
            style: {
                position: 'absolute', left: cx, top: cy, transform: 'translate(-50%,-50%)', borderRadius: '50%',
                background: 'radial-gradient(closest-side, #F2F7FF 0%, #8DB6FF 28%, rgba(76,141,255,.75) 52%, rgba(10,99,241,.35) 76%, rgba(10,99,241,0) 100%)', boxShadow: '0 0 70px rgba(10,99,241,.55)',
                animation: 'hOpen 1.8s cubic-bezier(.3,0,.2,1) 1.5s both'
            }
        }), e('div', {
            style: {
                position: 'absolute', left: cx, top: coinY, width: 420, height: 420, transform: 'translate(-50%,-50%)', borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(10,99,241,.55), rgba(0,0,0,0))', opacity: t > 2200 ? 1 : 0, transition: 'opacity 1.2s ease, top .9s cubic-bezier(.2,.85,.2,1)'
            }
        }), e('div', {
            style: {
                position: 'absolute', left: cx - 75, top: coinY - 75, width: 150, height: 150, transform: done ? 'scale(' + (this.resCoinScale ?? .72) + ')' : 'scale(1)', transition: 'top .9s cubic-bezier(.2,.85,.2,1), transform .9s cubic-bezier(.2,.85,.2,1)'
            }
        }, e('div', {
            style: {
                width: 150, height: 150, animation: 'hCoinIn 1.2s cubic-bezier(.2,.8,.2,1) 2.3s both'
            }
        }, this.coin3d(150, 'Ξ', done ? 4 : 1.8, 'blue', true))), e('div', {
            style: {
                position: 'absolute', left: 0, right: 0, bottom: 90, textAlign: 'center', fontSize: 15, fontWeight: 700, color: 'rgba(255,255,255,.75)', opacity: done ? 0 : 1, transition: 'opacity .4s ease'
            }
        }, caption));
    }
    giftObj() {
        const e = h, W = 96;
        const box = e('div', {
            style: {
                position: 'absolute', left: '50%', top: 58, marginLeft: -W / 2, width: W, height: W, animation: 'hBob 3.2s ease-in-out infinite'
            }
        }, e('div', {
            style: {
                position: 'absolute', left: 6, right: 6, top: 30, bottom: 0, borderRadius: 14, background: 'linear-gradient(160deg,#4C8DFF 0%,#0A63F1 45%,#06327A 100%)', boxShadow: 'inset 0 2px 0 rgba(255,255,255,.35), inset -10px -12px 24px rgba(0,0,0,.25), 0 20px 40px rgba(10,99,241,.5)'
            }
        }), e('div', {
            style: {
                position: 'absolute', left: W / 2 - 8, top: 30, width: 16, bottom: 0, background: 'linear-gradient(90deg,#DDE7FF,#FFFFFF,#BFD3FF)'
            }
        }), e('div', {
            style: {
                position: 'absolute', left: 0, right: 0, top: 14, height: 24, borderRadius: 10, background: 'linear-gradient(180deg,#7AAAFF 0%,#2F7BFF 100%)', boxShadow: 'inset 0 2px 0 rgba(255,255,255,.45), 0 6px 12px rgba(0,0,0,.3)'
            }
        }), e('div', {
            style: {
                position: 'absolute', left: W / 2 - 9, top: 14, width: 18, height: 24, background: 'linear-gradient(90deg,#DDE7FF,#FFFFFF,#BFD3FF)'
            }
        }), e('div', {
            style: {
                position: 'absolute', left: W / 2 - 30, top: -4, width: 28, height: 22, borderRadius: '50% 50% 10% 50%', border: '6px solid #F2F6FF', transform: 'rotate(-20deg)', boxSizing: 'border-box'
            }
        }), e('div', {
            style: {
                position: 'absolute', left: W / 2 + 2, top: -4, width: 28, height: 22, borderRadius: '50% 50% 50% 10%', border: '6px solid #F2F6FF', transform: 'rotate(20deg)', boxSizing: 'border-box'
            }
        }));
        const coin = (x, y, s, g, d) => e('div', {
            style: {
                position: 'absolute', left: x, top: y, animation: 'hBob 2.6s ease-in-out ' + d + 's infinite'
            }
        }, this.coin3d(s, g, 0, 'silver', false, 20));
        return e('div', {
            style: {
                position: 'absolute', inset: 0
            }
        }, this.glow(240), this.ring(170, 14), box, coin(46, 40, 38, '₿', .4), coin(250, 54, 32, 'Ξ', 1.1), coin(232, 128, 26, '₮', .7));
    }
    bnTrio() {
        const e = h, at = (l, t, c) => e('div', {
            style: {
                position: 'absolute', left: l, top: t
            }
        }, c);
        return e('div', {
            style: {
                position: 'relative', width: 220, height: 200
            }
        }, this.glow(220), at(60, 46, this.coin3d(104, '₮', 6, 'blue')), at(4, 18, this.coin3d(58, '₿', 0, 'silver', false, -20)), at(158, 128, this.coin3d(50, 'Ξ', 0, 'silver', false, 24)));
    }
    maintObj() {
        const e = h;
        return e('div', {
            style: {
                position: 'relative', width: 220, height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center'
            }
        }, this.glow(300), this.ring(220, 18), this.ring(170, 11), this.coin3d(120, 'B', 5, 'blue'));
    }
    referObj(user) {
        const e = h;
        const av = (x, label, bg, delay) => e('div', {
            style: {
                position: 'absolute', left: x - 36, top: 70, width: 72, height: 72, animation: 'hBob 3s ease-in-out ' + delay + 's infinite'
            }
        }, e('div', {
            style: {
                position: 'absolute', inset: -6, borderRadius: '50%', border: '2px solid rgba(76,141,255,.6)', animation: 'hPulse 2s ease-out ' + delay + 's infinite'
            }
        }), e('div', {
            style: {
                width: 72, height: 72, borderRadius: '50%', background: bg, boxShadow: 'inset 0 2px 0 rgba(255,255,255,.35), 0 14px 30px rgba(10,99,241,.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 800, color: '#fff'
            }
        }, label));
        const path = 'M 90 92 C 140 20, 210 20, 260 92';
        return e('div', {
            style: {
                position: 'absolute', inset: 0
            }
        }, e('svg', {
            width: 350, height: 210, viewBox: '0 0 350 210', style: {
                position: 'absolute', inset: 0
            }
        }, e('path', {
            d: path, fill: 'none', style: {
                stroke: 'rgba(76,141,255,.7)', strokeWidth: 2, strokeDasharray: '6 6', animation: 'hDash 1s linear infinite'
            }
        })), e('div', {
            style: {
                position: 'absolute', left: 0, top: 0, offsetPath: "path('" + path + "')", offsetRotate: '0deg', animation: 'hTravel 2.4s cubic-bezier(.45,0,.25,1) infinite'
            }
        }, e('div', {
            style: {
                marginLeft: -20, marginTop: -20
            }
        }, this.coin3d(40, '₮', 1.2, 'blue'))), av(90, (user.name || 'Me').slice(0, 2).toUpperCase(), 'linear-gradient(145deg,#4C8DFF,#0A63F1 55%,#06327A)', 0), av(260, '+', 'linear-gradient(145deg,#2A2D33,#16181C)', 1.2), e('div', {
            style: {
                position: 'absolute', left: 54, top: 150, width: 72, textAlign: 'center', fontSize: 11, fontWeight: 800, color: 'rgba(255,255,255,.7)'
            }
        }, 'You'), e('div', {
            style: {
                position: 'absolute', left: 224, top: 150, width: 72, textAlign: 'center', fontSize: 11, fontWeight: 800, color: 'rgba(255,255,255,.7)'
            }
        }, 'Friend'));
    }
    txVals() {
        const t = this.state.tx;
        if (!t)
            return {
                txOn: false, tx: {
                    steps: [], rows: []
                }
            };
        const done = (label, note) => ({
            label, note, bg: '#16C784', ring: '#16C784', tick: '#fff', line: '#16C784', color: '#fff'
        });
        const cur = (label, note, c) => ({
            label, note, bg: 'transparent', ring: c, tick: 'transparent', line: '#26272B', color: '#fff'
        });
        const todo = (label, note) => ({
            label, note, bg: 'transparent', ring: '#3A3B40', tick: 'transparent', line: '#26272B', color: 'rgba(255,255,255,.45)'
        });
        const last = (arr) => {
            arr[arr.length - 1].line = 'transparent';
            return arr;
        };
        const row = (k, v, c) => ({
            k, v, color: c || '#fff', line: 'rgba(255,255,255,.06)'
        });
        const short = (a) => a.length > 18 ? a.slice(0, 8) + '…' + a.slice(-6) : a;
        const CK = 'M5 12l5 5 9-10', CL = 'M12 7v5l3 2M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z';
        let tx;
        if (t.kind === 'dep') {
            const ok = t.state === 'done';
            tx = {
                spin: !ok, color: ok ? '#16C784' : '#4C8DFF', glow: ok ? 'rgba(22,199,132,.35)' : 'rgba(10,99,241,.4)', iconBg: ok ? '#16C784' : '#0A63F1', icon: ok ? CK : 'M12 3v12M7 10l5 5 5-5M5 21h14',
                pill: ok ? 'Deposit successful' : 'Awaiting network confirmation', pillBg: ok ? 'rgba(22,199,132,.15)' : 'rgba(10,99,241,.18)',
                title: ok ? 'Funds credited' : 'Confirming your deposit', amount: '+' + this.fmt(t.amt) + ' ' + t.coin,
                sub: ok ? 'Added to your Active strategy assets. You can start today\'s task now.' : 'We received the payment signal. Network nodes are confirming the transaction, usually within 3–5 minutes.',
                steps: last([
                    done('Payment detected', t.time), ok ? done('Network confirmed', 'Blockchain confirmations complete') : cur('Network confirmation', 'In progress', '#4C8DFF'), ok ? done('Credited to account', 'Active strategy assets') : todo('Credit to account', 'Pending')
                ]),
                rows: last([
                    row('Network', t.net), row('Deposit address', short(t.addr)), row('Order ID', t.id), row('Transaction hash', ok ? t.hash : 'Pending', ok ? '#fff' : 'rgba(255,255,255,.5)'), row('Status', ok ? 'Completed' : 'Confirming', ok ? '#16C784' : '#4C8DFF')
                ]),
                doneLabel: ok ? 'Done' : 'Close'
            };
        }
        else {
            const fee = t.amt * .06;
            tx = {
                spin: false, color: '#F5A524', glow: 'rgba(245,165,36,.3)', iconBg: '#F5A524', icon: CL, pill: 'Request submitted · Under review', pillBg: 'rgba(245,165,36,.15)',
                title: 'Withdrawal under review', amount: '-' + this.fmt(t.amt) + ' USDT', sub: 'Your request is with our review team. Withdrawals are normally processed within 12–24 hours.',
                steps: last([
                    done('Request submitted', t.time), cur('Under review', 'Usually within 12–24 hours', '#F5A524'), todo('Sent to your wallet', 'On-chain transfer')
                ]),
                rows: last([
                    row('Network', t.network || 'USDT TRC20'), row('Receiving address', short(t.addr)), row('Withdrawal amount', this.fmt(t.amt) + ' USDT'), row('GAS fee (6%)', '-' + this.fmt(fee) + ' USDT', '#F5A524'), row('You will receive', this.fmt(t.amt - fee) + ' USDT', '#16C784'), row('Request ID', t.id)
                ]),
                doneLabel: 'Done'
            };
        }
        return {
            txOn: true, tx, txDone: () => this.setState({
                tx: null
            }), txBills: () => {
                const k = this.state.tx && this.state.tx.kind;
                this.setState({
                    tx: null, billFilter: k === 'wd' ? 'Withdrawal' : k === 'dep' ? 'Recharge' : 'All'
                });
                this.go('txhistory');
            }
        };
    }
    scrollToPlan(i) {
        const el = this.plansRef.current;
        this._planTarget = i;
        clearTimeout(this._planTargetTimer);
        this._planTargetTimer = setTimeout(() => {
            this._planTarget = null;
        }, 900);
        if (i !== this.state.planIdx)
            this.setState({
                planIdx: i
            });
        if (el)
            el.scrollTo({
                left: i * 312, behavior: 'smooth'
            });
    }
    stackObj(n, m, top) {
        const e = h, discs = [];
        for (let i = 0; i < n; i++)
            discs.push(e('div', {
                key: i, style: {
                    position: 'absolute', left: 24, bottom: 16 + i * 10, width: 72, height: 25, borderRadius: '50%',
                    background: `radial-gradient(ellipse at 34% 30%, #fff 0%, ${m[0]} 22%, ${m[1]} 72%)`, boxShadow: `inset 0 0 0 3px rgba(255,255,255,.28), 0 8px 0 ${m[2]}, 0 13px 16px rgba(0,0,0,.5)`
                }
            }));
        return e('div', {
            style: {
                position: 'relative', width: 120, height: 200
            }
        }, e('div', {
            style: {
                position: 'absolute', left: '50%', bottom: 0, width: 130, height: 130, marginLeft: -65, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(255,255,255,.16), rgba(255,255,255,0))'
            }
        }), ...discs, e('div', {
            style: {
                position: 'absolute', left: 34, bottom: 16 + n * 10 + 18
            }
        }, this.coin3d(52, 'Ξ', 6, top, true)));
    }
    scrollRef = ref();
    chatRef = ref();
    constructor(props) {
        this.props = props;
        let invite = '';
        try {
            invite = new URLSearchParams(location.search).get('tid') || '';
        }
        catch (e) {
        }
        const start = props.startScreen && props.startScreen !== 'splash' ? props.startScreen : null;
        const seedUser = {
            iso: 'us', phone: '2025550147', email: 'aarav@binfinity.app', pwd: 'hello', fund: '123456', uuid: '1234123', code: 'AM7K2Q', name: 'Aarav Mehta'
        };
        this.state = {
            splash: start ? false : true, screen: start === 'login' ? 'auth' : start || 'auth', prev: 'home', authMode: start === 'login' ? 'login' : 'register',
            lang: 'en', sheet: null, sheetCtx: null, toast: null, popupOpen: false, tx: null,
            reg: {
                iso: 'us', phone: '', email: '', pwd: '', fund: '', captcha: '', agree: true, showPwd: false, showFund: false, emailTouched: false
            },
            captcha: this.genCaptcha(), invite, inviteLocked: !!invite,
            login: {
                by: 'email', iso: 'us', phone: '', email: '', pwd: '', showPwd: false, remember: true
            },
            accounts: [
                seedUser
            ], user: start && start !== 'auth' && start !== 'login' ? seedUser : null, countryQ: '',
            slide: 0, gen: 1,
            kyc: {
                status: 'none', step: 1, iso: 'us', name: '', type: 'ID card', number: '', front: null, back: null, hold: null
            },
            pwdForm: {
                cur: '', next: '', confirm: ''
            }, transfer: {
                mode: 'user', to: '', amt: '', fund: ''
            }, wd: {
                addr: '', amt: '', fund: ''
            },
            billFilter: 'All', planIdx: 2, maint: false, maintEnd: 0, referOn: false, orders: [
                {
                    id: 'HT204818331', vip: 'BI Prime', server: 'GS-0-Server2', amount: 1000, rate: 1.2, lev: 2.3, start: '2026-11-05', end: '2026-11-05', total: 17.1429, fee: 5.1429, income: 12.0000
                },
                {
                    id: 'HT204731902', vip: 'BI Prime', server: 'GS-0-Server4', amount: 1000, rate: 1.1, lev: 1.8, start: '2026-11-04', end: '2026-11-04', total: 15.7143, fee: 4.7143, income: 11.0000
                }
            ], dep: {
                net: 0, amt: '', qr: false, exp: 0
            }, deviceZoom: 1, ownedLevel: 1, owned: [
                0, 1
            ], orderAt: {
                0: Date.now() - 3 * 864e5
            }, lastOrderAt: null, ordersUsed: {
                0: 0, 1: 1
            }, taskToday: 24.10, task: {
                phase: null, lvl: 0, server: null, pending: null, result: null
            }, fxTick: 0, calDay: 22, comp: 'Month',
            wallet: {
                active: 5200, flexible: 1284.56, today: 38.42, cumulative: 2846.10
            },
            chat: [
                {
                    me: false, text: 'Hi, this is B-Infinity Support. How can we help you today?'
                }
            ], chatInput: '',
            coin: 'btc', tf: '1D', scrub: null, side: 'buy', amt: '100', slideX: 0, dragging: false, list: 'Gainers', sortKey: null, sortDir: -1, q: '', favs: [
                'btc'
            ],
            prices: Object.fromEntries(this.base.map(c => [
                c.id, c.price
            ])), holdings: {
                btc: 0.0215, eth: 0.42
            }, order: null, tilt: {
                x: 0, y: 0, px: 0, py: 0
            },
            bills: [
                {
                    type: 'Strategy Income', title: 'Daily strategy earnings', date: 'Oct 22, 2026', amt: 24.10, status: 'Completed'
                },
                {
                    type: 'Team commission', title: 'Gen 1 partner commission', date: 'Oct 22, 2026', amt: 12.32, status: 'Completed'
                },
                {
                    type: 'Strategy Income', title: 'Admin bonus · Weekend reward', date: 'Oct 22, 2026', amt: 2.00, status: 'Completed'
                },
                {
                    type: 'Recharge', title: 'USDT TRC20 deposit', date: 'Oct 21, 2026', amt: 1000, status: 'Credited'
                },
                {
                    type: 'Strategy Income', title: 'Daily strategy earnings', date: 'Oct 21, 2026', amt: 23.75, status: 'Completed'
                },
                {
                    type: 'Team commission', title: 'Gen 2 partner commission', date: 'Oct 21, 2026', amt: 6.10, status: 'Completed'
                },
                {
                    type: 'Withdrawal', title: 'Wallet withdrawal', date: 'Oct 19, 2026', amt: -300, status: 'Completed'
                },
                {
                    type: 'Recharge', title: 'USDT TRC20 deposit', date: 'Oct 15, 2026', amt: 4200, status: 'Credited'
                },
            ],
        };
    }
    componentDidMount() {
        this.fitDevice = () => this.setState({
            deviceZoom: this.props.embed ? 1 : Math.min(1, (window.innerHeight - 40) / 898)
        });
        this.fitDevice();
        window.addEventListener('resize', this.fitDevice);
        this.applyAccent();
        if (this.props.embed) {
            window.__binf = this;
            this.__init = {
                ...this.state
            };
        }
        this.tick = setInterval(() => (this.state.screen === 'detail' || this.state.screen === 'trade') && this.setState(s => {
            const p = {
                ...s.prices
            };
            for (const k in p)
                p[k] *= 1 + (Math.random() - .5) * .0024;
            return {
                prices: p
            };
        }), 1600);
        this.cdTick = setInterval(() => {
            if ((this.state.screen === 'markets') || this.state.dep.qr || this.state.maint || this.props.maintenance)
                this.forceUpdate();
        }, 1000);
        this.slider = setInterval(() => {
            if (this.state.screen === 'home' && !this.state.sheet && !this.state.popupOpen)
                this.setState(s => ({
                    slide: (s.slide + 1) % 5
                }));
        }, 8000);
        if (this.state.splash)
            this.runSplash();
        if (!window.HALO_DATA) {
            const w = setInterval(() => {
                if (window.HALO_DATA) {
                    clearInterval(w);
                    this.forceUpdate();
                }
            }, 100);
        }
    }
    componentWillUnmount() {
        window.removeEventListener('resize', this.fitDevice);
        clearInterval(this.cdTick);
        clearInterval(this.fxI);
        clearInterval(this.tick);
        clearInterval(this.slider);
        clearTimeout(this.t1);
        clearTimeout(this.t2);
        clearTimeout(this.tt);
    }
    runSplash() {
        clearTimeout(this.t1);
        clearTimeout(this.t2);
        this.t1 = setTimeout(() => this.setState({
            splash: 'out'
        }), 4400);
        this.t2 = setTimeout(() => this.setState({
            splash: false
        }), 5100);
    }
    genCaptcha() {
        const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', cols = [
            '#FFFFFF', 'var(--acc-l,#A3A9B3)', 'var(--acc-xl,#D9DCE1)', '#FFFFFF'
        ];
        const chars = Array.from({
            length: 4
        }, (_, i) => ({
            ch: A[Math.floor(Math.random() * A.length)], color: cols[i], tr: `rotate(${Math.round(Math.random() * 40 - 20)}deg) translateY(${Math.round(Math.random() * 8 - 4)}px)`
        }));
        const lines = Array.from({
            length: 3
        }, () => ({
            x1: Math.round(Math.random() * 30), y1: Math.round(Math.random() * 52), x2: Math.round(82 + Math.random() * 30), y2: Math.round(Math.random() * 52)
        }));
        return {
            code: chars.map(c => c.ch).join(''), chars, lines
        };
    }
    toast(text) {
        clearTimeout(this.tt);
        this.setState({
            toast: text
        });
        this.tt = setTimeout(() => this.setState({
            toast: null
        }), 2200);
    }
    copy(text, msg) {
        try {
            navigator.clipboard && navigator.clipboard.writeText(text).catch(() => {
            });
        }
        catch (e) {
        }
        this.toast(msg || 'Copied');
    }
    go(screen: string, extra?: any) {
        this.setState(s => ({
            screen, prev: s.screen, sheet: null, scrub: null, slideX: 0, ...(extra || {})
        }));
        if (this.scrollRef.current)
            this.scrollRef.current.scrollTop = 0;
    }
    sheet(name, ctx) {
        this.setState({
            sheet: name, sheetCtx: ctx || null, countryQ: ''
        });
    }
    info(title, text, cta, action) {
        this.setState({
            sheet: 'info', sheetCtx: {
                title, text, cta, action
            }
        });
    }
    wa(title) {
        this.info(title, `Details for ${title} are shared through WhatsApp. Tap below to chat with our team.`, 'Open WhatsApp', () => {
            this.setState({
                sheet: null
            });
            this.toast('Opening WhatsApp…');
        });
    }
    upd(key, patch) {
        this.setState(s => ({
            [key]: {
                ...s[key], ...patch
            }
        }));
    }
    rng(seed) {
        let a = seed;
        return () => {
            a |= 0;
            a = a + 0x6D2B79F5 | 0;
            let t = Math.imul(a ^ a >>> 15, 1 | a);
            t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
            return ((t ^ t >>> 14) >>> 0) / 4294967296;
        };
    }
    hist(id, tf) {
        const key = id + tf;
        if (this.cache[key])
            return this.cache[key];
        const c = this.base.find(x => x.id === id);
        let seed = 0;
        for (const ch of key)
            seed = seed * 31 + ch.charCodeAt(0);
        const r = this.rng(seed), n = 72, vol = {
            '1H': .0015, '1D': .005, '1W': .012, '1M': .025, '1Y': .06
        }[tf];
        const tfChg = tf === '1D' ? c.chg / 100 : tf === '1H' ? c.chg / 2400 : (r() - .35) * vol * 12;
        const w = [
            1
        ];
        for (let i = 1; i < n; i++)
            w.push(w[i - 1] * (1 + (r() - .5) * vol * 2));
        const st = 1 / (1 + tfChg), w0 = w[0], wl = w[n - 1];
        return (this.cache[key] = w.map((v, i) => {
            const t = i / (n - 1);
            return st + (1 - st) * t + (v - (w0 + (wl - w0) * t)) * ((st + 1) / 2);
        }));
    }
    path(arr, w, h, pad) {
        const mn = Math.min(...arr), mx = Math.max(...arr), rg = mx - mn || 1;
        const pts = arr.map((v, i) => ({
            x: +(i / (arr.length - 1) * w).toFixed(2), y: +(pad + (1 - (v - mn) / rg) * (h - pad * 2)).toFixed(2)
        }));
        const d = pts.map((p, i) => (i ? 'L' : 'M') + p.x + ',' + p.y).join(' ');
        return {
            d, area: d + ` L${w},${h} L0,${h} Z`, pts
        };
    }
    fmt(n, d = 2) {
        return n.toLocaleString('en-US', {
            minimumFractionDigits: d, maximumFractionDigits: d
        });
    }
    fmtP(p) {
        return p >= 1 ? this.fmt(p, 2) : this.fmt(p, 4);
    }
    get motion() {
        return this.props.motion ?? true;
    }
    faces = {
        blue: 'radial-gradient(circle at 30% 24%, rgba(255,255,255,.9), rgba(255,255,255,0) 34%), linear-gradient(145deg,var(--acc-l,#A3A9B3) 0%,var(--acc,#6B7280) 45%,var(--acc-d,#25282D) 100%)',
        silver: 'radial-gradient(circle at 30% 24%, rgba(255,255,255,1), rgba(255,255,255,0) 38%), linear-gradient(145deg,#F4F7F9 0%,#AEB9C0 45%,#4E5A62 100%)',
    };
    coin3d(size, glyph, dur, variant = 'blue', spin = true, tilt = -28) {
        const e = h, motion = this.motion, face = this.faces[variant], depth = size * .13, n = 12, layers = [];
        for (let i = 0; i < n; i++)
            layers.push(e('div', {
                key: i, style: {
                    position: 'absolute', inset: 0, borderRadius: '50%', background: face, filter: 'brightness(.5)', transform: `translateZ(${(-depth / 2 + i * depth / (n - 1)).toFixed(2)}px)`
                }
            }));
        const fs = (rot) => ({
            position: 'absolute', inset: 0, borderRadius: '50%', background: face, transform: `${rot} translateZ(${depth / 2 + .5}px)`, boxShadow: `inset 0 0 0 ${size * .055}px rgba(255,255,255,.22), inset 0 ${-size * .08}px ${size * .2}px rgba(0,0,0,.35)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Manrope',sans-serif", fontWeight: 800, fontSize: size * .44, color: variant === 'silver' ? '#24313A' : '#fff', backfaceVisibility: 'hidden'
        });
        const sp = spin && motion;
        const spinner = e('div', {
            style: {
                position: 'relative', width: size, height: size, transformStyle: 'preserve-3d', animation: sp ? `hSpin ${dur}s linear infinite` : 'none', transform: sp ? undefined : `rotateY(${tilt}deg) rotateX(12deg)`
            }
        }, ...layers, e('div', {
            key: 'f', style: fs('')
        }, glyph), e('div', {
            key: 'b', style: fs('rotateY(180deg)')
        }, glyph));
        return e('div', {
            style: {
                position: 'relative', width: size, height: size, perspective: 900
            }
        }, e('div', {
            style: {
                position: 'relative', width: size, height: size, transformStyle: 'preserve-3d', animation: motion ? `hBob ${3.5 + dur * .1}s ease-in-out infinite` : 'none'
            }
        }, spinner));
    }
    ring(size, dur) {
        return h('div', {
            style: {
                position: 'absolute', left: '50%', top: '50%', width: size, height: size, marginLeft: -size / 2, marginTop: -size / 2, borderRadius: '50%', border: '2px solid rgba(255,255,255,.16)', borderTopColor: 'var(--acc-l,#A3A9B3)', borderRightColor: 'rgba(255,255,255,.7)', animation: this.motion ? `hRing ${dur}s linear infinite` : 'none', transform: 'rotateX(74deg)'
            }
        });
    }
    glow(size) {
        return h('div', {
            style: {
                position: 'absolute', left: '50%', top: '50%', width: size, height: size, marginLeft: -size / 2, marginTop: -size / 2, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(var(--acc-rgb,107,114,128),.45), rgba(var(--acc-rgb,107,114,128),0))'
            }
        });
    }
    heroObj(g = '$') {
        const e = h, abs = (l, t, c) => e('div', {
            style: {
                position: 'absolute', left: l, top: t
            }
        }, c);
        return e('div', {
            style: {
                position: 'relative', width: 170, height: 230
            }
        }, this.glow(220), this.ring(178, 12), abs(25, 55, this.coin3d(120, g, 7)), abs(-4, 6, this.coin3d(52, '₿', 0, 'silver', false, 30)), abs(118, 168, this.coin3d(40, 'Ξ', 0, 'silver', false, -35)));
    }
    pairObj() {
        const e = h;
        return e('div', {
            style: {
                position: 'relative', width: 70, height: 70
            }
        }, this.glow(90), e('div', {
            style: {
                position: 'absolute', left: 14, top: 6
            }
        }, this.coin3d(50, '₿', 8)), e('div', {
            style: {
                position: 'absolute', left: -2, top: 40
            }
        }, this.coin3d(30, '$', 0, 'silver', false, 35)));
    }
    barsObj() {
        const e = h;
        const face = (w, h, tr, bg) => e('div', {
            style: {
                position: 'absolute', width: w, height: h, left: '50%', top: '50%', marginLeft: -w / 2, marginTop: -h / 2, background: bg, transform: tr
            }
        });
        const bar = (h, i) => e('div', {
            key: i, style: {
                position: 'relative', width: 16, height: h, transformStyle: 'preserve-3d'
            }
        }, face(16, h, 'translateZ(8px)', 'linear-gradient(180deg,var(--acc-l,#A3A9B3),var(--acc-d1,#454A52))'), face(16, h, 'rotateY(90deg) translateZ(8px)', 'linear-gradient(180deg,var(--acc-h,#7C838E),var(--acc-d2,#1B1D21))'), face(16, h, 'rotateY(-90deg) translateZ(8px)', 'linear-gradient(180deg,var(--acc-h,#7C838E),var(--acc-d2,#1B1D21))'), face(16, 16, `rotateX(90deg) translateZ(${h / 2}px)`, 'var(--acc-xl,#D9DCE1)'));
        return e('div', {
            style: {
                position: 'relative', width: 70, height: 76, perspective: 500, display: 'flex', alignItems: 'center', justifyContent: 'center'
            }
        }, this.glow(90), e('div', {
            style: {
                display: 'flex', alignItems: 'flex-end', gap: 10, height: 62, transformStyle: 'preserve-3d', animation: this.motion ? 'hSway 6s ease-in-out infinite' : 'none', transform: 'rotateX(-18deg) rotateY(-35deg)'
            }
        }, [
            24, 40, 58
        ].map(bar)));
    }
    orbObj(size = 50) {
        const e = h;
        return e('div', {
            style: {
                position: 'relative', width: size * 1.4, height: size * 1.4, display: 'flex', alignItems: 'center', justifyContent: 'center'
            }
        }, this.glow(size * 1.8), this.ring(size * 1.52, 8), e('div', {
            style: {
                width: size, height: size, borderRadius: '50%', background: 'radial-gradient(circle at 32% 28%, #fff 0%, var(--acc-xl,#D9DCE1) 9%, var(--acc-l2,#959CA6) 36%, var(--acc-d1,#454A52) 70%, var(--acc-d3,#121316) 100%)', boxShadow: '0 12px 24px rgba(var(--acc-rgb,107,114,128),.45)', animation: this.motion ? 'hBob 4s ease-in-out infinite' : 'none'
            }
        }));
    }
    splashEl() {
        const e = h, s = this.state.splash;
        if (!s)
            return null;
        const word = (w, d0) => w.split('').map((ch, i) => e('span', {
            key: i, style: {
                display: 'inline-block', animation: `hLetter .7s cubic-bezier(.2,.8,.2,1) ${d0 + i * .07}s both`
            }
        }, ch));
        return e('div', {
            style: {
                position: 'absolute', inset: 0, zIndex: 200, background: '#0A0A0A', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: s === 'out' ? 0 : 1, transition: 'opacity .7s ease', pointerEvents: s === 'out' ? 'none' : 'auto'
            }
        }, e('div', {
            style: {
                position: 'relative', width: 200, height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', animation: 'hFade .8s ease both'
            }
        }, this.glow(280), this.ring(210, 6), this.coin3d(130, 'B', 2.6)), e('div', {
            style: {
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, marginTop: 32, lineHeight: 1
            }
        }, e('div', {
            style: {
                fontSize: 20, fontWeight: 800, letterSpacing: '.42em', paddingLeft: '.42em', color: '#8DB6FF', whiteSpace: 'nowrap'
            }
        }, ...word('BEYOND', .6)), e('div', {
            style: {
                fontSize: 44, fontWeight: 800, letterSpacing: '.08em', paddingLeft: '.08em', whiteSpace: 'nowrap'
            }
        }, ...word('INFINITY', .95))), e('div', {
            style: {
                width: 56, height: 2, borderRadius: 1, background: 'linear-gradient(90deg, rgba(76,141,255,0), #4C8DFF, rgba(76,141,255,0))', marginTop: 20, animation: 'hFade .8s ease 1.6s both'
            }
        }), e('div', {
            style: {
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, marginTop: 16, fontSize: 14, fontWeight: 800, letterSpacing: '.18em', paddingLeft: '.18em', whiteSpace: 'nowrap'
            }
        }, e('div', {
            style: {
                color: '#fff', animation: 'hLetter .8s cubic-bezier(.2,.8,.2,1) 1.5s both'
            }
        }, 'BEYOND LIMITS.'), e('div', {
            style: {
                color: 'rgba(255,255,255,.7)', animation: 'hLetter .8s cubic-bezier(.2,.8,.2,1) 1.7s both'
            }
        }, 'BEYOND POSSIBILITIES.')), e('div', {
            style: {
                width: 120, height: 3, borderRadius: 2, background: '#1B1C1F', marginTop: 34, overflow: 'hidden'
            }
        }, e('div', {
            style: {
                height: '100%', background: 'var(--acc,#6B7280)', animation: 'hProg 4.1s ease .2s both'
            }
        })));
    }
    partnersEl() {
        const e = h, names = [
            [
                'Binance', 'binance'
            ], [
                'Bybit', 'bybit'
            ], [
                'Bitget', 'bitget'
            ], [
                'Crypto.com', 'cryptocom'
            ], [
                'HTX', 'htx'
            ]
        ];
        const tile = ([n, f], k) => e('div', {
            key: k, style: {
                flex: 'none', width: 96, height: 96, borderRadius: 22, overflow: 'hidden', opacity: .78, background: '#D3D7DC', border: '1px solid rgba(255,255,255,.5)', boxShadow: '0 8px 18px rgba(0,0,0,.35)'
            }
        }, e('img', {
            src: (window.HALO_PARTNERS && window.HALO_PARTNERS[f]) || ('assets/partners/' + f + '.png'), alt: n, style: {
                width: '100%', height: '100%', objectFit: 'cover', display: 'block'
            }
        }));
        const row = (r) => e('div', {
            key: r, style: {
                display: 'flex', gap: 18, paddingRight: 18
            }
        }, [
            ...names, ...names
        ].map((n, i) => tile(n, r + i)));
        return e('div', {
            style: {
                display: 'flex', width: 'max-content', animation: this.motion ? 'hMarqL 22s linear infinite' : 'none'
            }
        }, row('a'), row('b'));
    }
    marqueeEl() {
        const e = h;
        const items = this.tickerItems([
            'Welcome to B-Infinity — complete KYC to unlock withdrawals', 'User +1 202****147 deposited 1,000 USDT', 'Gen 1 partner rewards are credited daily', 'Minimum transfer: 70 USDT to another user, 10 USDT between wallets', 'Airdrop event: 100,000 USDT giveback is live'
        ]);
        const row = (k) => e('div', {
            key: k, style: {
                display: 'flex', gap: 40, paddingRight: 40
            }
        }, items.map((t, i) => e('span', {
            key: i, style: {
                fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,.8)', whiteSpace: 'nowrap'
            }
        }, t)));
        return e('div', {
            style: {
                display: 'flex', width: 'max-content', animation: this.motion ? 'hMarq 30s linear infinite' : 'none'
            }
        }, row(1), row(2));
    }
    flag(iso) {
        const k = String(iso).toLowerCase(), F = window.HALO_FLAGS, C = window.__haloFlagBlobs || (window.__haloFlagBlobs = {});
        if (C[k])
            return C[k];
        const d = F && F[k];
        if (!d)
            return 'https://flagcdn.com/w40/' + k + '.png';
        try {
            const b = atob(d.split(',')[1]), u = new Uint8Array(b.length);
            for (let i = 0; i < b.length; i++)
                u[i] = b.charCodeAt(i);
            return C[k] = URL.createObjectURL(new Blob([
                u
            ], {
                type: 'image/png'
            }));
        }
        catch (e) {
            return 'https://flagcdn.com/w40/' + k + '.png';
        }
    }
    renderVals() {
        const s = this.state, up = '#16C784', down = '#EA3943', I = this.icons;
        const D = window.HALO_DATA || {
            countries: [
                {
                    iso: 'us', name: 'United States', dial: '+1'
                }
            ], langs: [
                {
                    code: 'en', flag: 'gb', en: 'English', native: 'English'
                }
            ]
        };
        const cBy = (iso) => D.countries.find(c => c.iso === iso) || {
            iso, name: '', dial: '+1'
        };
        const lang = D.langs.find(l => l.code === s.lang) || D.langs[0];
        const user = s.user || s.accounts[0], W = s.wallet;
        // coins
        const view = (c) => {
            const price = s.prices[c.id], open = c.price / (1 + c.chg / 100), chg = (price / open - 1) * 100, isUp = chg >= 0;
            return {
                ...c, price, priceStr: this.fmtP(price), chgStr: (isUp ? '+' : '−') + Math.abs(chg).toFixed(2) + '%', chgNum: chg, chgColor: isUp ? up : down, pillBg: isUp ? '#0E9F67' : '#D93640', open: () => this.go('detail', {
                    coin: c.id
                })
            };
        };
        const all = this.base.map(view), byId = Object.fromEntries(all.map(c => [
            c.id, c
        ])), sel = byId[s.coin];
        const q = s.q.trim().toLowerCase();
        let ml = all.filter(c => !q || c.name.toLowerCase().includes(q) || c.sym.toLowerCase().includes(q));
        if (s.list === 'Gainers')
            ml = ml.filter(c => c.chgNum > 0).sort((a, b) => b.chgNum - a.chgNum);
        if (s.list === 'Losers')
            ml = ml.filter(c => c.chgNum < 0).sort((a, b) => a.chgNum - b.chgNum);
        if (s.list === 'Favorites')
            ml = ml.filter(c => s.favs.includes(c.id));
        if (s.sortKey) {
            const f = {
                sym: c => c.sym, price: c => c.price, chg: c => c.chgNum
            }[s.sortKey];
            ml = [
                ...ml
            ].sort((a, b) => (f(a) > f(b) ? 1 : -1) * s.sortDir);
        }
        const sortBy = (k) => () => this.setState(st => st.sortKey === k ? (st.sortDir === -1 ? {
            sortDir: 1
        } : {
            sortKey: null, sortDir: -1
        }) : {
            sortKey: k, sortDir: -1
        });
        const ar = (k) => s.sortKey === k ? (s.sortDir === -1 ? '↓' : '↑') : '⇅';
        const gainers = [
            'btc', 'eth', 'bch', 'xrp', 'doge', 'ltc'
        ].map(id => byId[id]).sort((a, b) => b.chgNum - a.chgNum);
        // balances
        let hold = 0;
        for (const k in s.holdings)
            hold += s.holdings[k] * byId[k].price;
        const totalAssets = W.active + W.flexible, total = totalAssets + hold, bal = this.fmt(W.active), dot = bal.lastIndexOf('.');
        // detail / trade
        const hr = this.hist(s.coin, s.tf).map(v => v * sel.price), p = this.path(hr, 362, 190, 16), last = p.pts[p.pts.length - 1], sc = s.scrub;
        const shown = sc != null ? hr[sc] : sel.price, tfDelta = (shown / hr[0] - 1) * 100;
        const tfLbl = {
            '1H': 'past hour', '1D': 'today', '1W': 'past week', '1M': 'past month', '1Y': 'past year'
        }[s.tf];
        const d1 = this.hist(s.coin, '1D').map(v => v * sel.price), held = s.holdings[s.coin] || 0;
        const amtNum = parseFloat(s.amt) || 0, avail = s.side === 'buy' ? W.flexible : held * sel.price;
        const insufficient = amtNum > avail + 1e-9, canConfirm = amtNum > 0 && !insufficient, [ip, dp] = s.amt.split('.');
        const setAmt = (v) => this.setState({
            amt: String(Math.floor(v * 100) / 100)
        });
        const maxX = 298;
        const execute = () => {
            const qty = amtNum / sel.price, fee = amtNum * .001, buy = s.side === 'buy', hd = {
                ...s.holdings
            };
            hd[s.coin] = Math.max(0, (hd[s.coin] || 0) + (buy ? qty : -qty));
            const qtyStr = qty.toFixed(qty < 1 ? 6 : 4) + ' ' + sel.sym;
            this.setState({
                holdings: hd, wallet: {
                    ...W, flexible: W.flexible + (buy ? -(amtNum + fee) : amtNum - fee)
                }, slideX: maxX, dragging: false, order: {
                    buy, qtyStr, amount: amtNum, price: sel.price, fee
                }
            });
            setTimeout(() => this.go('success'), 260);
        };
        const o = s.order;
        // team
        const TV = s.teamView || {
            todayMembers: 0, todayDepositors: 0, personalCommission: 0, totalDeposits: 0, members: []
        };
        const gens = s.teamView ? s.teamView.gens : [
            {
                n: 1, t: 0, v: 0, vol: 0, r: 0
            }, {
                n: 2, t: 0, v: 0, vol: 0, r: 0
            }, {
                n: 3, t: 0, v: 0, vol: 0, r: 0
            }, {
                n: 4, t: 0, v: 0, vol: 0, r: 0
            }, {
                n: 5, t: 0, v: 0, vol: 0, r: 0
            }, {
                n: 6, t: 0, v: 0, vol: 0, r: 0
            }
        ];
        const g = gens[s.gen - 1], teamSize = gens.reduce((a, b) => a + b.t, 0), eff = gens.reduce((a, b) => a + b.v, 0);
        const pad2 = (n) => String(n).padStart(2, '0');
        const members = (TV.members && TV.members[s.gen - 1]) || [];
        const gw = 322 / 6, maxT = 26;
        const genBars = gens.map((x, i) => {
            const h1 = Math.max(4, x.t / maxT * 112), h2 = Math.max(3, x.v / maxT * 112), cx = gw * i + gw / 2;
            return {
                x1: cx - 16, y1: 140 - h1, h1, x2: cx + 2, y2: 140 - h2, h2, op: x.n === s.gen ? 1 : .45, tx: cx, x1c: cx - 9, ty: 134 - h1, label: 'G' + x.n, total: String(x.t)
            };
        });
        // calendar
        const CAL = (s.assetsView && s.assetsView.calendar) || {
            label: '', lead: 0, days: 0, today: 0, amounts: {}
        }, calAmt = CAL.amounts;
        const todayMix = (s.assetsView && s.assetsView.today) || {
            strategy: 0, team: 0, admin: 0
        };
        const calCells = [
            ...Array(CAL.lead).fill(null), ...Array.from({
                length: CAL.days
            }, (_, i) => i + 1)
        ].map((d, i) => d == null
            ? {
                d: '', amt: '', bg: 'transparent', color: '#fff', op: 1, amtColor: 'transparent', pick: () => {
                }
            }
            : {
                d: String(d), amt: d <= CAL.today ? '+' + (calAmt[d] >= 1 ? Math.round(calAmt[d]) : calAmt[d] > 0 ? calAmt[d].toFixed(2) : 0) : '', op: d > CAL.today ? .35 : 1,
                bg: s.calDay === d ? 'var(--acc,#6B7280)' : d === CAL.today ? '#1B1C1F' : 'transparent', color: '#fff', amtColor: s.calDay === d ? '#fff' : '#16C784',
                pick: () => d <= CAL.today && this.setState({
                    calDay: d
                })
            });
        const compData = ((s.assetsView && s.assetsView.compSums) || {
            Week: [
                0, 0, 0
            ], Month: [
                0, 0, 0
            ], All: [
                0, 0, 0
            ]
        })[s.comp], compSum = compData.reduce((a, b) => a + b, 0), denom = compSum || 1, C = 2 * Math.PI * 54;
        let acc = 0;
        const compSegs = [
            'Strategy income', 'Team commission', 'Admin rewards'
        ].map((label, i) => {
            const len = compData[i] / denom * C;
            const seg = {
                label, color: [
                    'var(--acc,#6B7280)', 'var(--acc-l,#A3A9B3)', '#FFFFFF'
                ][i], dash: `${Math.max(0, len - 2)} ${C}`, off: String(-acc), pct: (compData[i] / denom * 100).toFixed(1) + '%'
            };
            acc += len;
            return seg;
        });
        // bills
        const billIcon = {
            'Strategy Income': [
                I.mission, 'var(--acc-l,#A3A9B3)'
            ], 'Team commission': [
                I.team, 'var(--acc-l,#A3A9B3)'
            ], 'Admin rewards': [
                I.team, 'var(--acc-l,#A3A9B3)'
            ], Recharge: [
                I.deposit, '#16C784'
            ], Withdrawal: [
                I.withdraw, '#fff'
            ], Transfer: [
                I.transfer, '#fff'
            ]
        };
        const billView = (b) => ({
            ...b, d: (billIcon[b.type] || billIcon.Recharge)[0], ic: (billIcon[b.type] || billIcon.Recharge)[1], amt: (b.amt >= 0 ? '+' : '−') + this.fmt(Math.abs(b.amt)) + ' USDT', amtColor: b.amt >= 0 ? up : '#fff'
        });
        const billsAll = s.bills.map(billView), billsList = s.billFilter === 'All' ? billsAll : billsAll.filter(b => b.type === s.billFilter);
        // kyc
        const K = s.kyc, kycC = cBy(K.iso);
        const kycBadge = {
            none: 'KYC not verified', pending: 'KYC under review', verified: '✓ KYC verified'
        }[K.status];
        const onFile = (key) => (e) => {
            const f = e.target.files && e.target.files[0];
            if (f)
                this.readImageFile(f, (url) => this.upd('kyc', {
                    [key]: url
                }));
        };
        // sheets
        const sh = s.sheet, ctx = s.sheetCtx || {};
        const target = ctx.target, curIso = target === 'login' ? s.login.iso : target === 'kyc' ? K.iso : s.reg.iso;
        const cq = s.countryQ.trim().toLowerCase();
        const countryList = sh === 'country' ? D.countries.filter(c => !cq || c.name.toLowerCase().includes(cq) || c.dial.includes(cq)).map(c => ({
            ...c, url: this.flag(c.iso), dialColor: c.iso === curIso ? 'var(--acc-l,#A3A9B3)' : 'rgba(255,255,255,.6)',
            pick: () => {
                if (target === 'login')
                    this.upd('login', {
                        iso: c.iso
                    });
                else if (target === 'kyc')
                    this.upd('kyc', {
                        iso: c.iso
                    });
                else
                    this.upd('reg', {
                        iso: c.iso
                    });
                this.setState({
                    sheet: null
                });
            }
        })) : [];
        const sheetTitles = {
            support: 'Support', salary: 'Fixed Position Leadership Salary Programme', servers: 'Select server', country: target === 'kyc' ? 'Select nationality' : 'Select country / region', lang: 'Language', chat: 'Customer care', password: 'Change login password', transfer: 'Transfer', deposit: 'Deposit USDT', withdraw: 'Withdraw USDT', info: ctx.title || ''
        };
        const sendChat = () => {
            const t = s.chatInput.trim();
            if (!t)
                return;
            this.setState(st => ({
                chat: [
                    ...st.chat, {
                        me: true, text: t
                    }
                ], chatInput: ''
            }), () => {
                const el = this.chatRef.current;
                if (el)
                    el.scrollTop = el.scrollHeight;
            });
            setTimeout(() => this.setState(st => ({
                chat: [
                    ...st.chat, {
                        me: false, text: 'Thanks, an agent has received your message and will reply shortly.'
                    }
                ]
            }), () => {
                const el = this.chatRef.current;
                if (el)
                    el.scrollTop = el.scrollHeight;
            }), 900);
        };
        // register / login
        const R = s.reg, L = s.login, emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(R.email), emailBad = R.emailTouched && !emailOk;
        const submitRegister = () => {
            const digits = R.phone.replace(/\D/g, '');
            if (digits.length < 6)
                return this.toast('Enter a valid phone number');
            if (!emailOk) {
                this.upd('reg', {
                    emailTouched: true
                });
                return this.toast('Enter a valid email');
            }
            if (!R.pwd)
                return this.toast('Enter a login password');
            if (!R.fund)
                return this.toast('Enter a fund password (numbers only)');
            if (R.captcha.toUpperCase() !== s.captcha.code)
                return this.toast('Incorrect verification code');
            if (!R.agree)
                return;
            return this.registerAccount(R, s.invite);
        };
        const submitLogin = () => {
            return this.loginAccount(L);
        };
        const hb = (el, sc) => h('div', {
            style: {
                transform: 'scale(' + sc + ')', transformOrigin: 'center'
            }
        }, el);
        const referral = user.referralLink || `${environment.appUrl}/reg?tid=${user.code}`;
        const copyReferral = () => this.copy(referral, 'Referral link has been successfully copied to clipboard');
        const navDefs = [
            [
                'splash', 'Opening animation'
            ], [
                'register', 'Registration'
            ], [
                'login', 'Login'
            ], [
                'home', 'Home'
            ], [
                'plans', 'Subscription'
            ], [
                'markets', 'Strategy'
            ], [
                'team', 'Partners'
            ], [
                'assets', 'Assets'
            ], [
                'profile', 'Profile'
            ], [
                'kyc', 'KYC verification'
            ]
        ];
        const authed = (fn) => () => {
            if (!s.user)
                return this.go('auth');
            fn();
        };
        const curNav = s.splash ? 'splash' : s.screen === 'auth' ? s.authMode : s.screen;
        const t = s.tilt, P = s.pwdForm, T = s.transfer, WD = s.wd;
        const VL = (i) => [
            "BI Core", "BI Prime", "BI Elite", "BI Apex", "BI Ace"
        ][i] || ('VIP ' + i);
        const PL = [
            {
                trial: true, metal: 'TRIAL', bal: 0, dep: 0, gen: 0, tx: 'Free entry', orders: 1, yld: '3 USDT', single: '-', monthly: 0, card: [
                    '#26282C', '#050506'
                ], m: [
                    '#FFFFFF', 'var(--acc-l,#A3A9B3)', 'var(--acc-d1,#454A52)'
                ], top: 'blue'
            },
            {
                metal: 'SILVER', bal: 70, balRange: '0 ~ 70', dep: 0, gen: 0, tx: '70', orders: 1, yld: '1.55% ~ 1.6%', inAmt: '1.12', gas: '~ 6%', single: '20 ~ 5,000', card: [
                    '#26282C', '#050506'
                ], m: [
                    '#FFFFFF', 'var(--acc-l,#A3A9B3)', 'var(--acc-d1,#454A52)'
                ], top: 'blue'
            },
            {
                metal: 'GOLD', bal: 230, balRange: '0 ~ 230', dep: 0, gen: 0, tx: '230', orders: 1, yld: '1.7% ~ 1.8%', inAmt: '4.14', gas: '~ 6%', single: '20 ~ 10,000', card: [
                    '#26282C', '#050506'
                ], m: [
                    '#FFFFFF', 'var(--acc-l,#A3A9B3)', 'var(--acc-d1,#454A52)'
                ], top: 'blue'
            },
            {
                metal: 'PLATINUM', bal: 540, balRange: '0 ~ 540', dep: 0, gen: 0, tx: '540', orders: 1, yld: '1.9% ~ 2%', inAmt: '10.8', gas: '~ 6%', single: '20 ~ 20,000', card: [
                    '#26282C', '#050506'
                ], m: [
                    '#FFFFFF', 'var(--acc-l,#A3A9B3)', 'var(--acc-d1,#454A52)'
                ], top: 'blue'
            },
            {
                metal: 'OBSIDIAN', bal: 1100, balRange: '0 ~ 1,100', dep: 0, gen: 4, tx: '1,100', orders: 1, yld: '2.1% ~ 2.25%', inAmt: '24.75', gas: '~ 6%', single: '20 ~ 30,000', card: [
                    '#26282C', '#050506'
                ], m: [
                    '#FFFFFF', 'var(--acc-l,#A3A9B3)', 'var(--acc-d1,#454A52)'
                ], top: 'blue'
            },
        ];
        const uBal = s.gameInfo ? s.gameInfo.amount : totalAssets, uDep = s.bills.filter(b => b.type === 'Recharge').reduce((x, b) => x + b.amt, 0), uGen = s.gameInfo ? s.gameInfo.invites : gens[0].v;
        const freeBal = (p) => Math.max(0, uBal - PL.reduce((sum, q, j) => sum + (j > 0 && j < PL.indexOf(p) && isOwned(j) ? q.bal : 0), 0));
        const condsOf = (p) => p.trial ? [] : [
            [
                p.balRange ? 'Account balance (' + p.balRange + ')' : 'Account balance', freeBal(p), p.bal, I.wallet, true
            ], [
                'Total deposits', uDep, p.dep, I.deposit, true
            ], [
                p.balRange ? 'Partners invitation' : '1st Gen (valid boost users)', uGen, p.gen, I.team, false
            ]
        ].filter(c => c[2] > 0).map(([label, cur, need, icon, money], i) => ({
            label, cur, need, icon, money, met: cur >= need, n: i + 1
        }));
        const owned = (s.owned || [
            0
        ]).slice().sort((a, b) => a - b), isOwned = (i) => owned.includes(i), curLevel = owned[owned.length - 1], prevOk = (i) => i <= 1 || isOwned(i - 1), eligible = (i) => !PL[i].pending && prevOk(i) && condsOf(PL[i]).every(c => c.met);
        const pi = s.planIdx, sp = PL[pi], spConds = condsOf(sp), metN = spConds.filter(c => c.met).length;
        const LOCK = 'M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4', CHECK = 'M5 12l5 5 9-10', STAR = 'M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z';
        const rnd4 = (k) => (Math.sin(k * 12.9898 + Date.now() / 1600) * .5 + .5) * 9;
        const nums = (str) => (str.replace(/,/g, '').match(/[\d.]+/g) || [
            '0', '0'
        ]).map(Number);
        const TS = s.task, res = TS.result;
        const OA = s.orderAt || {}, p2c = (n) => String(n).padStart(2, '0'), fmtCd = (ms) => p2c(Math.floor(ms / 3.6e6)) + ':' + p2c(Math.floor(ms % 3.6e6 / 6e4)) + ':' + p2c(Math.floor(ms % 6e4 / 1000));
        const taskCardsArr = owned.map(i => {
            const p = PL[i], tv = p.trial ? [
                3, 3
            ] : nums(p.tx), yv = p.trial ? [
                0, 0
            ] : nums(p.yld), mn = tv[0], mx = tv[1] ?? tv[0], y1 = yv[0], y2 = yv[1] ?? yv[0], amount = p.trial ? 0 : Math.max(mn, Math.min(mx, W.active));
            const trialDone = !!p.trial && !!OA[i], cd = p.trial ? 0 : (OA[i] ? Math.max(0, 864e5 - (Date.now() - OA[i])) : 0), used = (trialDone || cd > 0) ? 1 : 0, left = 1 - used;
            return {
                i, p, amount, y1, y2, used, left, cd, trialDone
            };
        }).sort((a, b) => (b.left - a.left) || (!!a.trialDone - !!b.trialDone) || (b.i - a.i)).filter(c => !c.trialDone);
        const readyN = taskCardsArr.filter(c => c.left > 0).length, nextCd = Math.min(...taskCardsArr.filter(c => c.cd > 0).map(c => c.cd), Infinity);
        const GROUPS = [
            {
                code: 'GS-0', note: 'Standard · 1 minute cycle', cycle: '1 min', req: 0, st: [
                    'busy', 'mod', 'busy', 'mod'
                ], base: [
                    186, 193, 190, 190
                ]
            },
            {
                code: 'SS-1', note: 'Reduced by 30 seconds', cycle: '30 sec', req: 2, st: [
                    'busy', 'mod', 'ok', 'ok'
                ], base: [
                    138, 109, 133, 123
                ]
            },
            {
                code: 'QS-2', note: 'Reduced by 15 seconds', cycle: '15 sec', req: 3, st: [
                    'ok', 'ok', 'mod', 'ok'
                ], base: [
                    72, 64, 81, 58
                ]
            },
        ];
        const tc = taskCardsArr.find(c => c.i === TS.lvl) || taskCardsArr[0];
        const nextIdx = PL.findIndex((p, i) => !p.trial && !isOwned(i)), nextP = nextIdx >= 0 ? PL[nextIdx] : null;
        const now = new Date(), msLeft = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1) - now;
        const hh = Math.floor(msLeft / 3.6e6), mm = Math.floor(msLeft % 3.6e6 / 6e4);
        const cdMs = readyN === 0 && nextCd !== Infinity ? nextCd : 0, locked24 = readyN === 0;
        const p2 = (n) => String(n).padStart(2, '0'), cdStr = p2(Math.floor(cdMs / 3.6e6)) + ':' + p2(Math.floor(cdMs % 3.6e6 / 6e4)) + ':' + p2(Math.floor(cdMs % 6e4 / 1000));
        const NETS = this.depositNetworks([
            {
                coin: 'USDT', chain: 'TRC20', glyph: '₮', color: '#26A17B', min: 70, chips: [
                    100, 500, 1000, 5000
                ], addr: 'TXq8mH3vK2pLr9WbN4sYd7cE5fJ1aZ6uQ9'
            },
            {
                coin: 'USDT', chain: 'BEP20', glyph: '₮', color: '#26A17B', min: 70, chips: [
                    100, 500, 1000, 5000
                ], addr: '0x8F3a2C91bD47e6A0f5C2d9B81E34a7c6D02F9b1E'
            },
            {
                coin: 'USDC', chain: 'BEP20', glyph: '$', color: '#2775CA', min: 70, chips: [
                    100, 500, 1000, 5000
                ], addr: '0x4B7e19A2cF83d0E56b9A1f27C4e8D35a90B6c2F7'
            },
            {
                coin: 'ETH', chain: 'BEP20', glyph: 'Ξ', color: '#627EEA', min: 0.01, chips: [
                    0.05, 0.1, 0.5, 1
                ], addr: '0xC2d95E07aB14f3D86e2A7c90B5f1E48d3A6b07C9'
            },
        ]);
        const maintActive = s.maint || s.apiMaintenanceOn || !!this.props.maintenance, mLeft = Math.max(0, (s.maintEnd || Date.now() + 2 * 3.6e6) - Date.now());
        const DP = s.dep, NET = NETS[DP.net] || NETS[0], depOk = (parseFloat(DP.amt) || 0) >= NET.min, depLeft = DP.qr ? Math.max(0, DP.exp - Date.now()) : 0, liveAddr = DP.live ? DP.live.addr : NET.addr;
        const qrPath = (str) => {
            const N = 29, m = [];
            let seed = 0;
            for (const ch of str)
                seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
            const rnd = () => {
                seed = (seed * 1664525 + 1013904223) >>> 0;
                return seed / 4294967296;
            };
            for (let y = 0; y < N; y++) {
                m.push([]);
                for (let x = 0; x < N; x++)
                    m[y].push(rnd() > .5);
            }
            const finder = (ox, oy) => {
                for (let y = -1; y < 8; y++)
                    for (let x = -1; x < 8; x++) {
                        const X = ox + x, Y = oy + y;
                        if (X < 0 || Y < 0 || X >= N || Y >= N)
                            continue;
                        const d = Math.max(Math.abs(x - 3), Math.abs(y - 3));
                        m[Y][X] = d === 3 || d <= 1;
                    }
            };
            finder(0, 0);
            finder(N - 7, 0);
            finder(0, N - 7);
            for (let y = 11; y < 18; y++)
                for (let x = 11; x < 18; x++)
                    m[y][x] = false;
            let d = '';
            for (let y = 0; y < N; y++)
                for (let x = 0; x < N; x++)
                    if (m[y][x])
                        d += 'M' + x + ' ' + y + 'h1v1h-1z';
            return d;
        };
        const popup = this.popupContent({
            tag: 'Airdrop event', title: '100,000 USDT', sub: 'Giveback to all users', body: 'To thank our community, B-Infinity is giving back 100,000 USDT. Complete KYC and make one deposit before Oct 31 to qualify. Rewards are credited to your Flexible wallet.', cta: 'Join now'
        });
        const ACC = {
            Gray: {
                p: '#6B7280', l: '#A3A9B3', h: '#7C838E', l2: '#959CA6', d: '#25282D', d1: '#454A52', d2: '#1B1D21', d3: '#121316', xl: '#D9DCE1', rgb: '107,114,128', lrgb: '163,169,179'
            },
            Blue: {
                p: '#0A63F1', l: '#4C8DFF', h: '#1A70FF', l2: '#3D86FF', d: '#04276B', d1: '#0745B0', d2: '#031E52', d3: '#021640', xl: '#B8D2FF', rgb: '10,99,241', lrgb: '76,141,255'
            },
        };
        return {
            curLevelName: owned.filter(i => i > 0).length > 0 ? 'You have ' + owned.filter(i => i > 0).length + ' active Strategy' : 'You are ' + VL(curLevel),
            plansRef: this.plansRef, showGuideLink: !/^(blob:|data:|file:)/.test(location.href) && !document.querySelector('script[data-bundled]') && !/B-Infinity App/.test(decodeURIComponent(location.pathname)), deviceZoom: String(s.deviceZoom),
            goPlans: () => this.go('plans'),
            resetIn: hh + 'h ' + String(mm).padStart(2, '0') + 'm',
            taskTodayStr: this.fmt(s.taskToday), ordersLeft: readyN + ' of ' + taskCardsArr.length + ' ready', ordersLeftColor: readyN ? '#16C784' : 'rgba(255,255,255,.6)',
            timerLabel: locked24 ? (cdMs ? 'Next order in ' + cdStr : 'All orders done') : readyN + (readyN === 1 ? ' order ready' : ' orders ready'), timerColor: locked24 ? '#fff' : '#16C784', timerBorder: locked24 ? 'rgba(255,255,255,.12)' : 'rgba(22,199,132,.4)', activeShort: this.fmtAmount(W.active),
            noTaskCards: taskCardsArr.length === 0, subsCount: taskCardsArr.length + (taskCardsArr.length === 1 ? ' plan' : ' plans') + ' · swipe',
            taskCards: taskCardsArr.map(c => ({
                border: c.left > 0 ? 'rgba(22,199,132,.45)' : 'rgba(255,255,255,.1)', name: VL(c.i), tier: 'STRATEGY MEMBERSHIP', isTrial: !!c.p.trial, yield: c.p.yld, amount: c.p.trial ? 'Free' : this.fmt(c.amount, 0) + ' USDT', statusLabel: c.p.trial ? (c.trialDone ? 'Free trial' : 'One-time trial order') : c.left > 0 ? 'Daily order' : 'Next order available in', statusValue: c.p.trial ? (c.trialDone ? 'Completed · 3 USDT earned' : 'Ready to create') : c.left > 0 ? 'Ready to create' : fmtCd(c.cd), statusColor: c.left > 0 ? '#16C784' : '#fff',
                bg: 'radial-gradient(90% 120% at 100% 0%, rgba(var(--acc-rgb,107,114,128),.55), rgba(0,0,0,0) 60%), radial-gradient(130% 110% at 0% 100%, rgba(8,8,9,.72), rgba(8,8,9,0) 62%), repeating-linear-gradient(115deg, rgba(255,255,255,.04) 0 2px, rgba(255,255,255,0) 2px 9px), linear-gradient(145deg, ' + c.p.card[0] + ' 0%, ' + c.p.card[1] + ' 100%)',
                obj: this.stackObj(Math.max(1, c.i), c.p.m, c.p.top),
                segs: Array.from({
                    length: c.p.orders
                }, (_, k) => ({
                    bg: k < c.used ? 'var(--acc-l,#A3A9B3)' : '#26272B'
                })),
                cta: c.left > 0 ? 'Create' : c.trialDone ? 'Done' : 'Locked', ctaIcon: c.left > 0 ? 'M12 5v14M5 12h14' : c.trialDone ? 'M5 12l5 5 9-10' : 'M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4',
                ctaBg: c.left > 0 ? '#fff' : '#1E1F23', ctaColor: c.left > 0 ? '#0A0A0A' : 'rgba(255,255,255,.55)',
                create: () => {
                    if (c.trialDone)
                        return this.toast('Free trial order already completed');
                    if (c.left <= 0)
                        return this.toast(VL(c.i) + ' next order in ' + fmtCd(c.cd));
                    this.setState(st => ({
                        task: {
                            ...st.task, lvl: c.i, server: null
                        }, sheet: 'servers'
                    }));
                }
            })),
            hasNextTier: !!nextP, nextTierText: nextP ? (eligible(nextIdx) ? VL(nextIdx) + ' is ready to buy: add it for ' : 'Add ' + VL(nextIdx) + ' for ') + '' + nextP.yld + ' yield, higher order amount and faster servers.' : '',
            taskHistory: s.strategyOrders || s.bills.filter(b => b.type === 'Strategy Income').slice(0, 4).map(b => ({
                title: b.title, date: b.date, amt: '+' + this.fmt(b.amt) + ' USDT'
            })),
            sheetServers: sh === 'servers', sheetSalary: sh === 'salary', sheetSupport: sh === 'support',
            sup: {
                wa: {
                    title: 'WhatsApp support', sub: 'Chat one-to-one with an agent', bg: 'linear-gradient(150deg,#2BD46E,#128C4A)', icon: 'M3 21l1.7-5A9 9 0 1 1 8 19.3zM9 9.5c0 3 2.5 5.5 5.5 5.5l1.5-1.5-2-1-1 1c-1-.4-2.1-1.5-2.5-2.5l1-1-1-2z', go: () => this.openLink((s.supportLinks || {}).whatsapp, 'WhatsApp support')
                },
                tg: {
                    title: 'Telegram support', sub: 'Message our support desk', bg: 'linear-gradient(150deg,#4C8DFF,#0A63F1)', icon: 'M22 2L11 13M22 2l-7 20-4-9-9-4z', go: () => this.openLink((s.supportLinks || {}).telegram, 'Telegram support')
                },
                ch: {
                    title: 'Telegram channel', sub: 'Official news and announcements', bg: 'linear-gradient(150deg,#163F80,#0B2A5E)', icon: 'M3 11l15-6v14L3 13zM7 13v5a2 2 0 0 0 4 0v-3.5', go: () => this.openLink((s.supportLinks || {}).channel, 'Telegram channel')
                },
            },
            srv: tc ? {
                name: VL(tc.i), amount: this.fmt(tc.amount) + ' USDT', est: ({
                    0: '+3', 1: '+1.12', 2: '+4.14', 3: '+10.8', 4: '+24.75'
                })[tc.i] || ('+' + this.fmt(tc.amount * tc.y1 / 100) + ' ~ ' + this.fmt(tc.amount * tc.y2 / 100))
            } : {
                name: '', amount: '', est: ''
            },
            serverGroups: GROUPS.map((g, gi) => {
                const locked = curLevel < g.req;
                return {
                    code: g.code, note: g.note, locked, lockText: VL(g.req),
                    servers: g.st.map((st, k) => {
                        const id = g.code + ' · Server' + (k + 1), on = TS.server === id, usable = !locked && st !== 'busy', ping = g.base[k] + Math.floor(rnd4(gi * 10 + k));
                        return {
                            name: 'Server' + (k + 1), ping: String(ping), status: st === 'busy' ? 'Busy' : st === 'mod' ? 'Moderate' : 'Optimal', dot: st === 'busy' ? '#EA3943' : st === 'mod' ? '#F5A524' : '#16C784',
                            pingColor: st === 'busy' ? 'rgba(255,255,255,.6)' : '#16C784', op: usable ? 1 : .42,
                            bg: on ? 'rgba(var(--acc-rgb,107,114,128),.22)' : '#18191C', border: on ? '#fff' : 'rgba(255,255,255,.07)',
                            pick: () => {
                                if (locked)
                                    return this.toast('Unlock ' + VL(g.req) + ' to use ' + g.code + ' servers');
                                if (st === 'busy')
                                    return this.toast('This server is busy, choose another');
                                this.setState(s2 => ({
                                    task: {
                                        ...s2.task, server: id, ping, group: g.code, cycle: g.cycle
                                    }
                                }));
                            }
                        };
                    })
                };
            }),
            orderLabel: TS.server ? 'Order now' : 'Select a server', orderBg: TS.server ? '#fff' : '#26272B', orderColor: TS.server ? '#0A0A0A' : 'rgba(255,255,255,.5)',
            orderNow: () => this.placeOrder(tc, TS),
            fxOn: TS.phase === 'fx' || TS.phase === 'done', fxEl: TS.phase === 'fx' || TS.phase === 'done' ? this.fxEl() : null,
            taskDone: TS.phase === 'done' && !!res,
            resCoin: TS.phase === 'done' ? h('div', {
                style: {
                    position: 'relative', width: 200, height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center'
                }
            }, this.glow(260), this.ring(230, 10), this.coin3d(140, 'Ξ', 3.5, 'blue')) : null,
            res: res ? {
                profitStr: '+' + this.fmt(res.profit) + ' USDT', creditedText: res.trial ? '1.5 USDT credited to your Asset Strategy wallet and another 1.5 USDT credited to your Flexible Wallet' : 'Credited to your Flexible wallet'
            } : {
                profitStr: ''
            },
            resRows: res ? [
                [
                    'Membership', res.name
                ], [
                    'Server', res.group + ' · ' + res.server + ' · ' + res.ping + 'ms'
                ], [
                    'Order amount', this.fmt(res.amount) + ' USDT'
                ], [
                    'Total income', '+' + this.fmt(res.total, 4) + ' USDT'
                ], [
                    'Platform fee', '−' + this.fmt(res.fee, 4) + ' USDT'
                ], [
                    'Yield rate applied', res.rate + '%'
                ], [
                    'Strategy cycle', String(res.cycle)
                ], [
                    'Profit', '+' + this.fmt(res.profit) + ' USDT', '#16C784'
                ], [
                    'Order ID', res.id
                ]
            ].map(([k, v, c], i, arr) => ({
                k, v, color: c || '#fff', line: i === arr.length - 1 ? 'transparent' : 'rgba(255,255,255,.06)'
            })) : [],
            resDone: () => this.setState(st => ({
                task: {
                    ...st.task, phase: null, result: null, server: null
                }
            })),
            resBills: () => {
                this.setState(st => ({
                    task: {
                        ...st.task, phase: null, result: null, server: null
                    }, billFilter: 'Strategy Income'
                }));
                this.go('bills');
            },
            onPlansScroll: (e) => {
                const left = e.currentTarget.scrollLeft, i = Math.max(0, Math.min(PL.length - 1, Math.round(left / 312)));
                if (this._planTarget != null) {
                    if (Math.abs(left - this._planTarget * 312) < 2)
                        this._planTarget = null;
                    return;
                }
                if (i !== this.state.planIdx)
                    this.setState({
                        planIdx: i
                    });
            },
            onPlansDrag: () => {
                this._planTarget = null;
            },
            plans: PL.map((p, i) => {
                const st = p.trial ? ((s.gameInfo ? s.gameInfo.freeTrialAvailable : !OA[i]) ? 'Active' : 'Completed') : isOwned(i) ? 'Active' : eligible(i) ? 'Ready to buy' : 'Locked';
                return {
                    name: VL(i), metal: 'STRATEGY MEMBERSHIP', isTrial: !!p.trial, status: st, yield: p.yld, orders: p.trial ? '1 time' : p.orders + '/day',
                    pillBg: st === 'Active' ? '#fff' : st === 'Ready to buy' ? '#16C784' : 'rgba(10,10,10,.5)', pillColor: st === 'Active' ? '#0A0A0A' : '#fff', pillIcon: st === 'Locked' ? LOCK : st === 'Active' ? STAR : st === 'Ready to buy' ? 'M12 5v14M5 12h14' : CHECK,
                    bg: `radial-gradient(90% 120% at 100% 0%, rgba(var(--acc-rgb,107,114,128),.55), rgba(0,0,0,0) 60%), radial-gradient(130% 110% at 0% 100%, rgba(8,8,9,.72), rgba(8,8,9,0) 62%), repeating-linear-gradient(115deg, rgba(255,255,255,.04) 0 2px, rgba(255,255,255,0) 2px 9px), linear-gradient(145deg, ${p.card[0]} 0%, ${p.card[1]} 100%)`,
                    tr: i === pi ? 'scale(1)' : 'scale(.94)', op: i === pi ? 1 : .6, obj: this.stackObj(Math.max(1, i), p.m, p.top), pick: () => this.scrollToPlan(i)
                };
            }),
            trackW: curLevel <= 0 ? '0px' : `calc((100% - 44px) * ${curLevel / 4})`, ownedCount: String(owned.length),
            planSteps: PL.map((p, i) => ({
                n: 'B' + i, pick: () => this.scrollToPlan(i),
                bg: isOwned(i) ? 'linear-gradient(150deg,#4C8DFF 0%,#163F80 100%)' : '#18191C', color: isOwned(i) ? '#fff' : 'rgba(255,255,255,.7)',
                shadow: i === pi ? '0 0 0 3px #111214, 0 0 0 5px #8DB6FF, 0 0 14px rgba(76,141,255,.6)' : '0 0 0 3px #111214'
            })),
            planIsTrial: !!sp.trial, planNotTrial: !sp.trial, giftObj: sp.trial ? this.giftObj() : null, benefitsTitle: sp.trial ? 'Free-trial level benefits' : 'Level benefits',
            metStr: `${metN} of ${spConds.length} met`, metColor: metN === spConds.length ? '#16C784' : 'rgba(255,255,255,.6)',
            planConds: spConds.map(c => ({
                ...c, n: String(c.n), cur: c.money ? this.fmtAmount(c.cur) : String(c.cur), need: c.money ? this.fmt(c.need, 0) : String(c.need),
                w: Math.min(100, c.cur / c.need * 100).toFixed(1) + '%', barBg: c.met ? 'linear-gradient(90deg,#0E9F6A,#16C784)' : 'linear-gradient(90deg,#163F80,#4C8DFF)', curColor: c.met ? '#16C784' : '#fff',
                tag: c.met ? '✓ Met' : 'In progress', tagBg: c.met ? 'rgba(22,199,132,.15)' : '#1E1F23', tagColor: c.met ? '#16C784' : 'rgba(255,255,255,.7)', border: c.met ? 'rgba(22,199,132,.35)' : 'rgba(255,255,255,.09)'
            })),
            planBenefits: sp.trial ? [
                [
                    'Transaction limit (USDT)', 'Free entry', I.transfer
                ], [
                    'Daily order times', 'One-time order', I.orders
                ], [
                    'Yield rate', '3 USDT, one-time reward', I.markets
                ], [
                    'Funds distribution', '1.5 USDT Strategy + 1.5 USDT Withdrawal', I.wallet
                ]
            ].map(([k, v, icon], i, arr) => ({
                k, v, icon, line: i === arr.length - 1 ? 'transparent' : 'rgba(255,255,255,.06)'
            })) : [
                [
                    'Transaction limit (USDT)', sp.tx, I.transfer
                ], [
                    'Daily order times', String(sp.orders), I.orders
                ], [
                    'Yield rate', sp.yld, I.markets
                ], ...(sp.inAmt ? [
                    [
                        'In amount (USDT)', sp.inAmt, I.deposit
                    ]
                ] : []), [
                    'Withdrawal GAS', sp.gas || '5%', 'M12 3c3 4 6 6.5 6 10.5a6 6 0 0 1-12 0C6 10 9 8 12 3z'
                ], [
                    'Single withdrawal limit (USDT)', sp.single, I.withdraw
                ], ...(sp.monthly ? [
                    [
                        'Monthly withdrawal times', String(sp.monthly), 'M4 6h16v15H4zM4 10h16M9 3v5M15 3v5'
                    ]
                ] : [])
            ].map(([k, v, icon], i, arr) => ({
                k, v, icon, line: i === arr.length - 1 ? 'transparent' : 'rgba(255,255,255,.06)'
            })),
            planCtaLabel: isOwned(pi) ? (sp.trial ? (s.gameInfo ? (s.gameInfo.freeTrialAvailable ? 'Complete free trial' : 'Free trial completed') : (OA[pi] ? 'Free trial completed' : 'Active · Go to Strategy')) : 'Active · Go to Strategy') : !prevOk(pi) ? 'Buy ' + VL(pi - 1) + ' first' : eligible(pi) ? 'Buy ' + VL(pi) : 'Complete conditions to buy',
            planCtaBg: isOwned(pi) ? (sp.trial && s.gameInfo && s.gameInfo.freeTrialAvailable ? '#fff' : 'transparent') : eligible(pi) ? '#0A63F1' : 'linear-gradient(150deg,#163F80 0%,#0B2A5E 100%)', planCtaBorder: isOwned(pi) ? 'rgba(255,255,255,.2)' : 'transparent', planCtaColor: sp.trial && s.gameInfo && s.gameInfo.freeTrialAvailable ? '#0A0A0A' : '#fff',
            planCta: () => {
                if (sp.trial && s.gameInfo && s.gameInfo.freeTrialAvailable)
                    return this.purchasePlan(pi);
                if (isOwned(pi))
                    return this.go('markets');
                if (!isOwned(pi) && !prevOk(pi))
                    return this.toast('Please buy ' + VL(pi - 1) + ' first');
                if (!eligible(pi)) {
                    this.toast('Complete all upgrade conditions first');
                    return this.sheet('deposit');
                }
                this.info('Buy ' + VL(pi), 'All conditions are met. Add ' + VL(pi) + ' to your subscriptions: 1 daily order at ' + sp.yld + ' yield. It runs alongside your other active plans in Strategy.', 'Confirm purchase', () => this.purchasePlan(pi));
            },
            rootRef: this.rootRef,
            scrollRef: this.scrollRef, chatRef: this.chatRef, splash: this.splashEl(),
            navList: navDefs.map(([id, l], i) => ({
                label: l, num: pad2(i + 1), bg: curNav === id ? 'rgba(255,255,255,.12)' : 'rgba(255,255,255,.03)',
                go: () => {
                    if (id === 'splash') {
                        this.setState({
                            splash: true, screen: 'auth', sheet: null, popupOpen: false
                        });
                        this.runSplash();
                    }
                    else if (id === 'register' || id === 'login') {
                        this.setState({
                            splash: false, authMode: id, popupOpen: false
                        });
                        this.go('auth');
                    }
                    else {
                        if (!s.user)
                            return this.go('auth');
                        this.setState({
                            splash: false
                        });
                        this.go(id);
                    }
                }
            })),
            adminPopup: authed(() => {
                this.go('home');
                this.setState({
                    popupOpen: true, splash: false
                });
            }),
            adminApprove: () => {
                if (s.kyc.status === 'pending') {
                    this.upd('kyc', {
                        status: 'verified'
                    });
                    this.toast('Admin approved KYC');
                }
                else
                    this.toast('No pending KYC to approve');
            },
            isAuth: s.screen === 'auth', isRegister: s.authMode === 'register', isLogin: s.authMode === 'login',
            isHome: s.screen === 'home', isMarkets: s.screen === 'markets', isDetail: s.screen === 'detail', isTrade: s.screen === 'trade', isSuccess: s.screen === 'success',
            isTeam: s.screen === 'team', isAssets: s.screen === 'assets', isBills: s.screen === 'bills', isTxHistory: s.screen === 'txhistory', isAbout: s.screen === 'about', isAgency: s.screen === 'agency', isPoints: s.screen === 'points', isHelp: s.screen === 'help',
            helpItems: s.screen !== 'help' ? [] : [
                [
                    "Flexible Wallet Guide:", [
                        [
                            "li", "The balance in your Flexible Wallet can be withdrawn at any time. (subject to the B-Infinity's withdrawal rules)."
                        ], [
                            "li", "Funds in the Flexible Wallet come from Trade rewards, Task rewards, daily rewards, referral rewards, team rewards, and other rewards that comply with the platform rules."
                        ], [
                            "li", "Funds in the Flexible Wallet can be transferred to your Strategy Assets Wallet for designated platform features and purchases."
                        ], [
                            "li", "You can withdraw funds from your Flexible Wallet to your linked cryptocurrency wallet at any time."
                        ], [
                            "li", "The Flexible Wallet and the Strategy Assets Wallet have different purposes. Please use them according to your needs."
                        ], [
                            "li", "B-Infinity reserves the right to update wallet rules when necessary. The latest platform announcements shall prevail."
                        ]
                    ]
                ], [
                    "Active Strategy Assets Wallet:", [
                        [
                            "p", "The user deposited funds will be allocated in the Active Strategy Assets Wallet and can be used to purchase Subscriptions, Memberships and Strategy Trade."
                        ]
                    ]
                ], [
                    "Point Mall Redemption:", [
                        [
                            "h", "Earn Points by Building Your Team"
                        ], [
                            "p", "Build and grow your referral network across up to 6 Level generations to earn Points Mall (PM) rewards. You will receive points for every eligible member added to your network, with rewards calculated according to their respective generation levels."
                        ], [
                            "p", "The more your team grows, the more points you can earn and the closer you get to unlocking higher Star Collector levels and weekly salary rewards."
                        ]
                    ]
                ], [
                    "Valid Member Subscription:", [
                        [
                            "p", "A valid subscribed user refers to a user who has successfully completed a subscription and is still within the active subscription period. Only users with a valid subscription status will be included in team data and related earnings statistics."
                        ]
                    ]
                ], [
                    "Official Customer Support Notice:", [
                        [
                            "p", "Please make sure to use only official customer support channels and official information provided by B-Infinity. Be cautious of fake support accounts, fraudulent links, or unofficial transfer requests to avoid potential account or asset risks."
                        ], [
                            "p", "Official staff will never ask for your account password, verification code, wallet private key, or recovery phrase for any reason. Please carefully protect your personal account information. You can also verify the authenticity of official staff members through the platform's official verification channel."
                        ]
                    ]
                ], [
                    "Identity Verification:", [
                        [
                            "p", "Please provide a valid government-issued identification document for identity verification. Once the verification is approved, you will become the sole owner of the account."
                        ], [
                            "p", "To protect your account and funds, we will not be able to assist with account recovery or related issues if valid identification matching the verification information cannot be provided. To avoid unnecessary financial loss, please make sure to complete the identity verification process."
                        ], [
                            "h", "You only need to provide:"
                        ], [
                            "li", "Full name (must match the information on the ID document)"
                        ], [
                            "li", "Corresponding ID number to complete the verification process."
                        ]
                    ]
                ], [
                    "What are the sources of revenue for B-Infinity?", [
                        [
                            "p", "B-Infinity's earnings are the same as user earnings, and each of our earnings comes from the trading market. Through the intelligent strategy system, we help users gain profits in the cryptocurrency market, while B-Infinity also receives corresponding returns."
                        ]
                    ]
                ], [
                    "How to become an effective user of B-Infinity", [
                        [
                            "li", "When you recharge your B-Infinity account with $70, you will immediately become a valid member."
                        ], [
                            "li", "Valid users can permanently use strategy trading and qualify for withdrawals."
                        ], [
                            "li", "Enjoy the qualification to establish a community team."
                        ], [
                            "li", "Provide you with additional activities, bonuses, and benefits (task center)"
                        ]
                    ]
                ]
            ].map(([title, blocks], i) => {
                const open = (s.helpOpen ?? 0) === i;
                return {
                    n: String(i + 1), title, open, rot: open ? '180deg' : '0deg', border: open ? 'rgba(141,182,255,.35)' : 'rgba(255,255,255,.09)', toggle: () => this.setState({
                        helpOpen: open ? -1 : i
                    }),
                    blocks: blocks.map(([t, text]) => ({
                        text, dot: t === 'li' ? 'block' : 'none', color: t === 'h' ? '#fff' : 'rgba(255,255,255,.72)', weight: t === 'h' ? '800' : '500'
                    }))
                };
            }),
            ...(() => {
                if (s.screen !== 'points')
                    return {
                        ptsTrack: [], ptsStats: []
                    };
                const RATE = [
                    3, 2, 2, 2, 1, 1
                ], PV = s.pointsView || {}, MEM = PV.members || [
                    0, 0, 0, 0, 0, 0
                ], VALID = PV.validMembers || [
                    0, 0, 0, 0, 0, 0
                ], pts = VALID.reduce((a, n, i) => a + n * (RATE[i] || 0), 0), WEEK = (PV.validJoinedThisWeek || []).reduce((a, n, i) => a + n * (RATE[i] || 0), 0);
                const ST = [
                    150, 350, 800, 1100, 1800, 4000
                ], SAL = [
                    10, 25, 70, 150, 250, 3500
                ];
                let star = 0;
                ST.forEach((t, i) => {
                    if (pts >= t)
                        star = i + 1;
                });
                const next = ST[star], prev = star ? ST[star - 1] : 0, pct = next ? Math.round((pts - prev) / (next - prev) * 100) : 100;
                return {
                    ptsTotal: pts.toLocaleString('en-US'), ptsCoin: this.coin3d(88, '★', 4, 'blue'),
                    ptsStarLabel: star ? 'Star ' + star + ' · ' + SAL[star - 1] + ' USDT/week' : 'Not a Star yet',
                    ptsTrack: ST.map((t, i) => {
                        const on = i < star, nx = i === star;
                        return {
                            label: 'Star ' + (i + 1), bg: on ? '#FFD66B' : nx ? 'rgba(255,214,107,.15)' : 'rgba(0,0,0,.3)', border: on ? '#FFE7A3' : nx ? 'rgba(255,214,107,.6)' : 'rgba(255,255,255,.12)', fill: on ? '#5A3E00' : nx ? '#FFD66B' : 'rgba(255,255,255,.3)', color: on || nx ? '#fff' : 'rgba(255,255,255,.5)'
                        };
                    }),
                    ptsNextLabel: next ? (next - pts) + ' PM to Star ' + (star + 1) + ' · ' + SAL[star] + ' USDT/week' : 'Top level reached', ptsNextVal: next ? pts + ' / ' + next + ' PM' : pts + ' PM', ptsPct: pct + '%',
                    ptsStats: [
                        [
                            'This week', '+' + WEEK + ' PM'
                        ], [
                            'Team Partners', String(MEM.reduce((a, b) => a + b, 0))
                        ], [
                            'From Level 1', VALID[0] * RATE[0] + ' PM'
                        ]
                    ].map(([k, v]) => ({
                        k, v
                    }))
                };
            })(), isProfile: s.screen === 'profile', isPlans: s.screen === 'plans', isKyc: s.screen === 'kyc',
            showTabs: [
                'home', 'markets', 'plans', 'team', 'assets'
            ].includes(s.screen),
            tabs: [
                [
                    'home', 'Home', I.home
                ], [
                    'plans', 'Subscription', I.plans
                ], [
                    'markets', 'Strategy', I.mission
                ], [
                    'team', 'Partners', I.team
                ], [
                    'assets', 'Assets', I.wallet
                ]
            ].map(([id, l, d]) => {
                const on = s.screen === id;
                return {
                    label: l, d, special: false, normal: true, ring: on ? '#fff' : 'rgba(255,255,255,.18)', bg: on ? 'rgba(255,255,255,.08)' : 'transparent', iconColor: on ? 'var(--acc-l,#A3A9B3)' : 'rgba(255,255,255,.75)', color: on ? '#fff' : 'rgba(255,255,255,.6)', go: () => {
                        if (id === 'home' && this.hasPopupBanner())
                            this.setState({
                                popupOpen: true
                            });
                        this.go(id);
                    }
                };
            }),
            openChat: () => this.openLink(this.supportLink('header'), 'Customer support'), openLang: () => this.sheet('lang'), langFlag: lang.flag, langFlagUrl: this.flag(lang.flag), regFlagUrl: this.flag(R.iso), loginFlagUrl: this.flag(L.iso), kycFlagUrl: this.flag(K.iso),
            // register
            reg: R, invite: s.invite, inviteLocked: s.inviteLocked, onInvite: (e) => this.setState({
                invite: e.target.value
            }), regIso: R.iso, regDial: cBy(R.iso).dial, openCountryReg: () => this.sheet('country', {
                target: 'reg'
            }),
            onRegPhone: (e) => this.upd('reg', {
                phone: e.target.value.replace(/[^\d]/g, '').slice(0, 15)
            }),
            onRegEmail: (e) => this.upd('reg', {
                email: e.target.value
            }), onRegEmailBlur: () => this.upd('reg', {
                emailTouched: R.email.length > 0
            }),
            emailBorder: emailBad ? '#EA3943' : 'rgba(255,255,255,.09)', emailHelp: emailBad ? 'Please enter a valid email address' : 'Enter a valid email',
            emailHelpColor: emailBad ? '#EA3943' : 'rgba(255,255,255,.45)',
            onRegPwd: (e) => this.upd('reg', {
                pwd: e.target.value
            }), regPwdType: R.showPwd ? 'text' : 'password', regEyeD: R.showPwd ? I.eyeOff : I.eye, toggleRegPwd: () => this.upd('reg', {
                showPwd: !R.showPwd
            }),
            onRegFund: (e) => this.upd('reg', {
                fund: e.target.value.replace(/\D/g, '')
            }), regFundType: R.showFund ? 'text' : 'password', regFundEyeD: R.showFund ? I.eyeOff : I.eye, toggleRegFund: () => this.upd('reg', {
                showFund: !R.showFund
            }),
            onRegCaptcha: (e) => this.upd('reg', {
                captcha: e.target.value.toUpperCase().slice(0, 4)
            }),
            captchaChars: s.captcha.chars, captchaLines: s.captcha.lines, refreshCaptcha: () => this.setState({
                captcha: this.genCaptcha()
            }),
            toggleAgree: () => this.upd('reg', {
                agree: !R.agree
            }), submitBg: R.agree ? 'var(--acc,#6B7280)' : '#26272B', submitColor: R.agree ? '#fff' : 'rgba(255,255,255,.5)', submitCursor: R.agree ? 'pointer' : 'default', agreeBg: R.agree ? 'var(--acc,#6B7280)' : 'transparent', agreeBorder: R.agree ? 'var(--acc,#6B7280)' : 'rgba(255,255,255,.35)',
            submitRegister, goLoginMode: () => this.setState({
                authMode: 'login'
            }),
            // login
            login: L, loginByPhone: L.by === 'phone', loginByEmail: L.by === 'email', loginIso: L.iso, loginDial: cBy(L.iso).dial, openCountryLogin: () => this.sheet('country', {
                target: 'login'
            }),
            loginTabs: [
                [
                    'email', 'Gmail'
                ], [
                    'phone', 'Phone number'
                ]
            ].map(([k, l]) => ({
                label: l, color: L.by === k ? '#fff' : 'rgba(255,255,255,.5)', line: L.by === k ? 'var(--acc,#6B7280)' : 'transparent', pick: () => this.upd('login', {
                    by: k
                })
            })),
            onLoginPhone: (e) => this.upd('login', {
                phone: e.target.value.replace(/\D/g, '').slice(0, 15)
            }), onLoginEmail: (e) => this.upd('login', {
                email: e.target.value
            }),
            onLoginPwd: (e) => this.upd('login', {
                pwd: e.target.value
            }), loginPwdType: L.showPwd ? 'text' : 'password', loginEyeD: L.showPwd ? I.eyeOff : I.eye, toggleLoginPwd: () => this.upd('login', {
                showPwd: !L.showPwd
            }),
            toggleRemember: () => this.upd('login', {
                remember: !L.remember
            }), rememberBg: L.remember ? 'var(--acc,#6B7280)' : 'transparent', rememberBorder: L.remember ? 'var(--acc,#6B7280)' : 'rgba(255,255,255,.35)',
            openForgot: () => this.info('Forgot password', 'For your security, login passwords are reset by our support team. Chat with customer care and we will verify your account.', 'Contact customer care', () => {
                this.setState({
                    sheet: null
                });
                this.openLink(this.supportLink('forgot'), 'Customer care');
            }),
            submitLogin, goRegisterMode: () => this.setState({
                authMode: 'register'
            }),
            // home
            goMarkets: () => this.go('markets'), goTeam: () => this.go('team'), goHome: () => this.go('home'), goProfile: () => this.go('profile'), goBills: () => this.go('bills'), goTxHistory: () => {
                this.setState({
                    billFilter: 'All'
                });
                this.go('txhistory');
            },
            balInt: '$' + bal.slice(0, dot), balDec: bal.slice(dot), todayStr: this.fmt(W.today) + ' USDT',
            openDeposit: () => this.sheet('deposit'), openWithdraw: () => this.sheet('withdraw'), openTransfer: () => this.sheet('transfer'),
            slideTr: `translateX(${-s.slide * 372}px)`,
            banners: this.bannerSlides([
                {
                    tag: 'REFERRAL', title: 'Invite friends, earn across 6 generations', sub: 'Daily partner rewards to your wallet', cta: 'Invite', art: 'radial-gradient(90% 120% at 85% 20%, #4C8DFF 0%, rgba(10,99,241,0) 60%), linear-gradient(150deg,#0A63F1 0%,#06327A 60%,#050A18 100%)', obj: hb(this.bnTrio(), .52), go: () => this.setState({
                        referOn: true
                    })
                },
                {
                    tag: 'VIP', title: 'Upgrade from BI Core to BI Ace', sub: 'Higher yield and faster servers', cta: 'View subscriptions', art: 'radial-gradient(80% 110% at 90% 10%, rgba(76,141,255,.7) 0%, rgba(10,99,241,0) 60%), linear-gradient(160deg,#0B1324 0%,#05070D 100%)', obj: hb(this.stackObj(4, [
                        '#FFFFFF', '#A3C3FF', '#0A3D99'
                    ], 'blue'), .6), go: () => this.go('plans')
                },
                {
                    tag: 'SECURITY', title: 'Verify your identity in minutes', sub: 'Reviewed within 72 hours', cta: 'Start KYC', art: 'radial-gradient(90% 100% at 80% 50%, rgba(76,141,255,.55) 0%, rgba(10,99,241,0) 65%), linear-gradient(140deg,#071A3D 0%,#050608 100%)', obj: hb(this.orbObj(56), .9), go: () => this.go('kyc')
                },
                {
                    tag: 'DEPOSIT', title: 'Deposit USDT 24/7', sub: 'TRC20 & BEP20, fast credit', cta: 'Deposit', art: 'conic-gradient(from 210deg at 80% 50%, #0A63F1, #050A18 30%, #0A2F70 55%, #4C8DFF 78%, #0A63F1)', obj: hb(h('div', {
                        style: {
                            position: 'relative', width: 150, height: 150, display: 'flex', alignItems: 'center', justifyContent: 'center'
                        }
                    }, this.glow(150), this.coin3d(84, '₮', 6, 'blue')), .9), go: () => this.sheet('deposit')
                },
                {
                    tag: 'POINTS MALL', title: 'Redeem points for rewards', sub: 'Coming soon', cta: 'Learn more', art: 'radial-gradient(80% 100% at 85% 30%, rgba(76,141,255,.5) 0%, rgba(10,99,241,0) 60%), linear-gradient(160deg,#1A1C22 0%,#08090B 100%)', obj: hb(h('div', {
                        style: {
                            position: 'relative', width: 300, height: 200
                        }
                    }, this.giftObj()), .46), go: () => this.go('points')
                },
            ]),
            dots: [
                0, 1, 2, 3, 4
            ].map(i => ({
                w: s.slide === i ? 20 : 6, bg: s.slide === i ? 'var(--acc,#6B7280)' : 'rgba(255,255,255,.25)', pick: () => this.setState({
                    slide: i
                })
            })),
            marquee: this.marqueeEl(), partnersMarquee: this.partnersEl(),
            homeIcons: [
                [
                    'Agency Alliance', I.agency, () => this.go('agency')
                ], [
                    'About', I.about, () => this.wa('About B-Infinity')
                ], [
                    'Help center', I.help, () => this.go('help')
                ], [
                    'Mission center', I.mission, () => this.wa('Mission center')
                ],
            ].map(([label, d, go]) => ({
                label, d, go
            })),
            heroObj: this.heroObj(),
            bento: [
                {
                    title: 'Withdraw', sub: 'To your digital Crypto wallet', obj: this.pairObj(), go: () => this.sheet('withdraw')
                },
                {
                    title: 'Order logs', sub: 'Your strategy order records', obj: this.barsObj(), go: () => this.go('bills')
                },
                {
                    title: 'Refer friends', sub: 'Copy your referral link', obj: this.orbObj(), go: () => this.setState({
                        referOn: true
                    })
                },
            ],
            gainers, partners: [
                'Partner 01', 'Partner 02', 'Partner 03', 'Partner 04', 'Partner 05', 'Partner 06'
            ],
            playVideo: () => this.toast('Project video will be added from the admin panel'),
            // markets / detail / trade
            q: s.q, onSearch: (e) => this.setState({
                q: e.target.value
            }), marketList: ml.slice(0, 6), marketEmpty: ml.length === 0,
            listTabs: [
                'Gainers', 'Losers'
            ].map(l => ({
                label: l, color: s.list === l ? '#fff' : 'rgba(255,255,255,.5)', line: s.list === l ? 'var(--acc,#6B7280)' : 'transparent', pick: () => this.setState({
                    list: l
                })
            })),
            sortSym: sortBy('sym'), sortPrice: sortBy('price'), sortChg: sortBy('chg'), arSym: ar('sym'), arPrice: ar('price'), arChg: ar('chg'),
            sel, back: () => this.go([
                'detail', 'trade', 'success', 'bills', 'kyc', 'auth'
            ].includes(s.prev) ? (s.screen === 'trade' ? 'detail' : 'home') : s.prev),
            favFill: s.favs.includes(s.coin) ? 'var(--acc-l,#A3A9B3)' : 'none', favStroke: s.favs.includes(s.coin) ? 'var(--acc-l,#A3A9B3)' : '#fff',
            toggleFav: () => this.setState(st => ({
                favs: st.favs.includes(st.coin) ? st.favs.filter(f => f !== st.coin) : [
                    ...st.favs, st.coin
                ]
            })),
            scrubLabel: sc != null ? 'Scrubbing · ' + s.tf : 'Last price', dispPrice: this.fmtP(shown),
            tfChgStr: (tfDelta >= 0 ? '+' : '−') + Math.abs(tfDelta).toFixed(2) + '% ' + tfLbl, tfColor: tfDelta >= 0 ? up : down,
            detailCoin: this.coin3d(64, sel.glyph, 9), chartLine: p.d, chartArea: p.area, lastX: last.x, lastY: last.y,
            showScrub: sc != null, scrubX: sc != null ? p.pts[sc].x : 0, scrubY: sc != null ? p.pts[sc].y : 0,
            onChartMove: (e) => {
                const r = e.currentTarget.getBoundingClientRect();
                const i = Math.max(0, Math.min(hr.length - 1, Math.round((e.clientX - r.left) / r.width * (hr.length - 1))));
                if (i !== s.scrub)
                    this.setState({
                        scrub: i
                    });
            },
            onChartLeave: () => this.setState({
                scrub: null
            }),
            tfs: [
                '1H', '1D', '1W', '1M', '1Y'
            ].map(l => ({
                label: l, bg: s.tf === l ? '#fff' : 'transparent', color: s.tf === l ? '#0A0A0A' : 'rgba(255,255,255,.55)', pick: () => this.setState({
                    tf: l, scrub: null
                })
            })),
            stats: [
                {
                    k: '24h high', v: '$' + this.fmtP(Math.max(...d1))
                }, {
                    k: '24h low', v: '$' + this.fmtP(Math.min(...d1))
                }, {
                    k: 'Volume 24h', v: sel.vol
                }, {
                    k: 'Market cap', v: sel.cap
                }
            ],
            detailBuy: () => {
                this.setState({
                    side: 'buy', amt: '100'
                });
                this.go('trade');
            }, detailSell: () => {
                this.setState({
                    side: 'sell', amt: '0'
                });
                this.go('trade');
            },
            setBuy: () => this.setState({
                side: 'buy'
            }), setSell: () => this.setState({
                side: 'sell'
            }),
            buyBg: s.side === 'buy' ? 'var(--acc,#6B7280)' : 'transparent', buyColor: s.side === 'buy' ? '#fff' : 'rgba(255,255,255,.6)',
            sellBg: s.side === 'sell' ? '#fff' : 'transparent', sellColor: s.side === 'sell' ? '#0A0A0A' : 'rgba(255,255,255,.6)',
            cycleCoin: () => this.setState(st => {
                const i = this.base.findIndex(c => c.id === st.coin);
                return {
                    coin: this.base[(i + 1) % this.base.length].id
                };
            }),
            amtDisplay: '$' + Number(ip || 0).toLocaleString('en-US') + (dp !== undefined ? '.' + dp : ''),
            qtyStr: (amtNum / sel.price).toFixed(amtNum / sel.price < 1 ? 6 : 4) + ' ' + sel.sym,
            availStr: insufficient ? 'Insufficient balance' : this.fmt(avail) + ' USDT' + (s.side === 'buy' ? ' available' : ' of ' + sel.sym + ' available'), availColor: insufficient ? down : 'rgba(255,255,255,.5)',
            quick: s.side === 'buy' ? [
                [
                    '$50', 50
                ], [
                    '$100', 100
                ], [
                    '$250', 250
                ], [
                    'Max', avail
                ]
            ].map(([l, v]) => ({
                label: l, pick: () => setAmt(v)
            })) : [
                [
                    '25%', .25
                ], [
                    '50%', .5
                ], [
                    '75%', .75
                ], [
                    'Max', 1
                ]
            ].map(([l, f]) => ({
                label: l, pick: () => setAmt(avail * f)
            })),
            keys: [
                '1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '⌫'
            ].map(k => ({
                label: k, press: () => this.setState(st => {
                    let a = st.amt;
                    if (k === '⌫')
                        a = a.slice(0, -1) || '0';
                    else if (k === '.') {
                        if (!a.includes('.'))
                            a += '.';
                    }
                    else {
                        if (a.includes('.') && a.split('.')[1].length >= 2)
                            return null;
                        if (a.replace('.', '').length >= 8)
                            return null;
                        a = a === '0' ? k : a + k;
                    }
                    return {
                        amt: a
                    };
                })
            })),
            slideOpacity: canConfirm ? 1 : .45, slideLabel: (s.side === 'buy' ? 'Slide to buy ' : 'Slide to sell ') + sel.sym,
            fillW: s.slideX + 64, knobTransform: `translateX(${s.slideX}px)`, knobTransition: s.dragging ? 'none' : 'transform .35s cubic-bezier(.2,.8,.2,1), width .35s cubic-bezier(.2,.8,.2,1)',
            onKnobDown: (e) => {
                if (!canConfirm)
                    return;
                e.currentTarget.setPointerCapture(e.pointerId);
                this.dragStart = e.clientX - s.slideX;
                this.dragX = s.slideX;
                this.setState({
                    dragging: true
                });
            },
            onKnobMove: (e) => {
                if (!this.state.dragging)
                    return;
                const x = Math.max(0, Math.min(maxX, e.clientX - this.dragStart)), knob = e.currentTarget;
                this.dragX = x;
                knob.style.transform = 'translateX(' + x + 'px)';
                knob.parentElement.firstElementChild.style.width = x + 64 + 'px';
            },
            onKnobUp: (e) => {
                if (!this.state.dragging)
                    return;
                const x = this.dragX ?? this.state.slideX, knob = e.currentTarget;
                this.dragX = null;
                if (x >= maxX - 24)
                    execute();
                else
                    this.setState({
                        slideX: 0, dragging: false
                    }, () => {
                        knob.style.transform = 'translateX(0px)';
                        knob.parentElement.firstElementChild.style.width = '64px';
                    });
            },
            successCoin: h('div', {
                style: {
                    position: 'relative', width: 200, height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center'
                }
            }, this.ring(230, 10), this.coin3d(150, sel.glyph, 3.5)),
            orderLine: o ? (o.buy ? 'You bought ' : 'You sold ') + o.qtyStr : '',
            orderRows: o ? [
                {
                    k: 'Amount', v: '$' + this.fmt(o.amount)
                }, {
                    k: 'Price', v: '$' + this.fmtP(o.price)
                }, {
                    k: 'Fee (0.1%)', v: '$' + this.fmt(o.fee)
                }, {
                    k: o.buy ? 'Total paid' : 'You receive', v: '$' + this.fmt(o.buy ? o.amount + o.fee : o.amount - o.fee)
                }
            ] : [],
            viewCoin: () => this.go('detail'),
            // team
            teamObj: this.orbObj(56), teamSize: String(teamSize), teamEffective: String(eff), l1Depositors: `${pad2(gens[0].v)}/${pad2(gens[0].t)}`,
            myCode: user.code, copyCode: () => this.copy(user.code, 'Invitation code copied'), copyReferral,
            teamStats: [
                {
                    k: "Today's new Partners", v: String(TV.todayMembers)
                }, {
                    k: "Today's new depositors", v: String(TV.todayDepositors)
                }, {
                    k: 'Total partner personal commission', v: this.fmt(TV.personalCommission) + ' USDT'
                }, {
                    k: 'Total partner deposits', v: this.fmt(TV.totalDeposits) + ' USDT'
                }, {
                    k: 'Total Points Redemption', v: gens.reduce((a, g, i) => a + (g.valid || 0) * ([
                        3, 2, 2, 2, 1, 1
                    ][i] || 0), 0).toLocaleString('en-US') + ' pts'
                }, {
                    k: 'Effective members (all)', v: `${pad2(eff)}/${teamSize}`
                }
            ].map((x, i) => ({
                ...x, d: [
                    'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM19 8v6M22 11h-6', 'M12 3v12M7 10l5 5 5-5M5 21h14', 'M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6', 'M3 17l6-6 4 4 8-8M14 7h7v7', 'M12 2l9 5v10l-9 5-9-5V7z', 'M4 19h16M7 15V9M12 15V5M17 15v-4'
                ][i % 6]
            })),
            genTabs: gens.map(x => ({
                label: 'Generation ' + x.n, bg: s.gen === x.n ? 'linear-gradient(150deg,#163F80 0%,#0B2A5E 100%)' : '#141517', color: '#fff', border: s.gen === x.n ? 'rgba(141,182,255,.45)' : 'rgba(255,255,255,.1)', pick: () => this.setState({
                    gen: x.n
                })
            })),
            genEff: `${pad2(g.v)}/${pad2(g.t)}`, genVol: this.fmt(g.vol, 0) + ' USDT', genReward: '+' + this.fmt(g.r) + ' USDT', genBars, genName: 'Generation ' + g.n, genCount: String(g.t), members,
            // assets
            onCardMove: (e) => {
                const r = e.currentTarget.getBoundingClientRect();
                const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / 200 - .5;
                this.setState({
                    tilt: {
                        x: -py * 14, y: px * 18, px, py
                    }
                });
            },
            onCardLeave: () => this.setState({
                tilt: {
                    x: 0, y: 0, px: 0, py: 0
                }
            }),
            cardTransform: `rotateX(${t.x}deg) rotateY(${t.y}deg)`, cardShine: `radial-gradient(circle at ${50 + t.px * 90}% ${50 + t.py * 90}%, rgba(255,255,255,.6), rgba(255,255,255,0) 50%)`,
            totalAssetsStr: this.fmt(totalAssets), activeStr: this.fmt(W.active) + ' USDT', flexStr: this.fmt(W.flexible) + ' USDT', cumStr: this.fmt(W.cumulative) + ' USDT',
            adminNote: "Today's earnings include " + this.fmt(todayMix.strategy) + " USDT from Strategy Orders, " + this.fmt(todayMix.team) + " USDT from Daily team commission and a " + this.fmt(todayMix.admin) + " USDT admin bonus.",
            calCells, calMonth: CAL.title || '', calSelLabel: `${CAL.label} ${s.calDay} earnings`, calSelAmt: '+' + this.fmt(calAmt[s.calDay] || 0) + ' USDT',
            compTabs: [
                'Week', 'Month', 'All'
            ].map(l => ({
                label: l, bg: s.comp === l ? '#fff' : 'transparent', color: s.comp === l ? '#0A0A0A' : 'rgba(255,255,255,.6)', pick: () => this.setState({
                    comp: l
                })
            })),
            compSegs, compCenterLabel: s.comp === 'All' ? 'Cumulative' : 'This ' + s.comp.toLowerCase(), compTotal: this.fmt(compSum),
            billsPreview: billsAll.slice(0, 4), billsList,
            ordersEmpty: s.orders.length === 0,
            orderLogs: s.orders.map(o => ({
                ...o, startD: o.start.split(' | ')[0], startT: parseInt(o.start.slice(-2), 10) + ' Seconds', endD: o.end.split(' | ')[0], endT: parseInt(o.end.slice(-2), 10) + ' Seconds', amount: this.fmt(o.amount, 2), rate: typeof o.rate === 'number' ? o.rate.toFixed(4) + '%' : String(o.rate), lev: String(o.lev), total: this.fmt(o.total, 4), fee: this.fmt(o.fee, 4), income: this.fmt(o.income, 4)
            })),
            billTabs: [
                'All', 'Recharge', 'Withdrawal', 'Strategy Income', 'Team commission', 'Admin rewards', 'Transfer'
            ].map(l => ({
                label: l, bg: s.billFilter === l ? '#fff' : '#141517', color: s.billFilter === l ? '#0A0A0A' : '#fff', pick: () => this.setState({
                    billFilter: l
                })
            })),
            // profile
            initials: (user.name || 'U').split(/[\s._]/).map(x => x[0]).join('').slice(0, 2).toUpperCase(),
            userPhone: cBy(user.iso).dial + ' ' + user.phone, userUuid: user.uuid, userEmail: user.email || '', emailInitials: String(user.email || '').slice(0, 2).toUpperCase(),
            copyPhone: () => this.copy(cBy(user.iso).dial + user.phone, 'Phone number copied'), copyUuid: () => this.copy(user.uuid, 'UUID copied'),
            vipLevel: curLevel >= 0 ? VL(curLevel) : 'Ordinary User', goKyc: () => this.go('kyc'), kycBadge,
            kycBadgeBg: K.status === 'verified' ? 'var(--acc,#6B7280)' : K.status === 'pending' ? 'rgba(var(--acc-rgb,107,114,128),.15)' : 'transparent',
            kycBadgeBorder: K.status === 'none' ? 'rgba(255,255,255,.25)' : 'var(--acc,#6B7280)', kycBadgeColor: K.status === 'pending' ? 'var(--acc-l,#A3A9B3)' : '#fff',
            profileIcons: [
                [
                    'Points mall', I.mall, () => this.go('points')
                ],
                [
                    'Salary', I.salary, () => this.sheet('salary')
                ],
                [
                    'Agency Alliance', I.agency, () => this.go('agency')
                ],
                [
                    'About Us', I.about, () => this.go('about')
                ],
                [
                    'Help center', I.help, () => this.go('help')
                ],
                [
                    'Support', I.telegram, () => this.sheet('support')
                ],
            ].map(([label, d, go]) => ({
                label, d, go
            })),
            profileRows: [
                {
                    label: 'Billing history', d: I.bill, value: 'View', go: () => this.go('txhistory')
                },
                {
                    label: 'KYC verification', d: I.kyc, value: {
                        none: 'Not verified', pending: 'Under review', verified: 'Verified'
                    }[K.status], go: () => this.go('kyc')
                },
                {
                    label: 'Login password', d: I.lock, value: 'Change', go: () => this.setState({
                        sheet: 'password', pwdForm: {
                            cur: '', next: '', confirm: ''
                        }
                    })
                },
                {
                    label: 'Language', d: I.globe, value: lang.native, go: () => this.sheet('lang')
                },
            ],
            logout: () => this.signOut(),
            // kyc
            kyc: K, kycBack: () => K.step === 2 && K.status === 'none' ? this.upd('kyc', {
                step: 1
            }) : this.go('profile'),
            kycStep1: K.status === 'none' && K.step === 1, kycStep2: K.status === 'none' && K.step === 2, kycDone: K.status !== 'none',
            kycIso: K.iso, kycCountry: kycC.name, openCountryKyc: () => this.sheet('country', {
                target: 'kyc'
            }),
            onKycName: (e) => this.upd('kyc', {
                name: e.target.value
            }), onKycNumber: (e) => this.upd('kyc', {
                number: e.target.value
            }),
            certTypes: [
                'ID card', 'Passport', "Driver's license"
            ].map(l => ({
                label: l, bg: K.type === l ? 'rgba(var(--acc-rgb,107,114,128),.18)' : '#141517', color: K.type === l ? '#fff' : 'rgba(255,255,255,.7)', border: K.type === l ? 'var(--acc,#6B7280)' : 'rgba(255,255,255,.09)', pick: () => this.upd('kyc', {
                    type: l
                })
            })),
            kycNext: () => {
                if (!K.name.trim())
                    return this.toast('Enter your full name');
                if (!K.number.trim())
                    return this.toast('Enter your certificate number');
                this.upd('kyc', {
                    step: 2
                });
            },
            uploads: [
                [
                    'front', 'Front of certificate'
                ], [
                    'back', 'Back of certificate'
                ]
            ].map(([k, label]) => ({
                label, has: !!K[k], empty: !K[k], src: K[k] || '', border: K[k] ? 'var(--acc,#6B7280)' : 'rgba(255,255,255,.18)', onFile: onFile(k)
            })),
            kycSubmit: () => {
                if (!K.front || !K.back)
                    return this.toast('Upload both photos to continue');
                this.submitKyc(K, kycC);
            },
            kycObj: this.orbObj(80), kycDoneTitle: K.status === 'verified' ? 'KYC verified' : 'Under review',
            kycDoneText: K.status === 'verified' ? 'Your identity has been verified. The verified label now shows on your profile.' : 'Our team will review your documents within 72 hours. You will see the verified label on your profile once approved.',
            kycSummary: [
                {
                    k: 'Nationality', v: K.nationality || kycC.name
                }, {
                    k: 'Name', v: K.name || '—'
                }, {
                    k: 'Certificate type', v: K.type
                }, {
                    k: 'Certificate number', v: K.number || '—'
                }
            ],
            // sheets
            sheetOpen: !!sh, closeSheet: () => this.setState({
                sheet: null
            }), sheetTitle: sheetTitles[sh] || '',
            sheetCountry: sh === 'country', sheetLang: sh === 'lang', sheetChat: sh === 'chat', sheetInfo: sh === 'info', sheetPassword: sh === 'password', sheetTransfer: sh === 'transfer', sheetDeposit: sh === 'deposit', sheetWithdraw: sh === 'withdraw',
            countryQ: s.countryQ, onCountryQ: (e) => this.setState({
                countryQ: e.target.value
            }), countryList,
            langList: D.langs.map(l => ({
                ...l, url: this.flag(l.flag), on: l.code === s.lang, pick: () => {
                    this.setState({
                        lang: l.code, sheet: null
                    });
                    this.toast('Language set to ' + l.en);
                }
            })),
            chatMsgs: s.chat.map(m => ({
                text: m.text, align: m.me ? 'flex-end' : 'flex-start', bg: m.me ? 'var(--acc,#6B7280)' : '#1E1F23'
            })),
            chatInput: s.chatInput, onChatInput: (e) => this.setState({
                chatInput: e.target.value
            }), onChatKey: (e) => {
                if (e.key === 'Enter')
                    sendChat();
            }, sendChat,
            infoObj: this.orbObj(56), infoText: ctx.text || '', infoCta: ctx.cta || 'OK', infoAction: () => ctx.action ? ctx.action() : this.setState({
                sheet: null
            }),
            pwdFields: [
                [
                    'cur', 'Current password', 'Enter current password'
                ], [
                    'next', 'New password', 'Any characters'
                ], [
                    'confirm', 'Confirm new password', 'Re-enter new password'
                ]
            ].map(([k, label, ph]) => ({
                label, ph, value: P[k], onInput: (e) => this.upd('pwdForm', {
                    [k]: e.target.value
                })
            })),
            savePassword: () => this.savePassword(P),
            transfer: T, transferToUser: T.mode === 'user', transferWallets: T.mode === 'wallet',
            transferTabs: [
                [
                    'user', 'To another user'
                ], [
                    'wallet', 'Between wallets'
                ]
            ].map(([k, l]) => ({
                label: l, bg: T.mode === k ? '#fff' : 'transparent', color: T.mode === k ? '#0A0A0A' : 'rgba(255,255,255,.65)', pick: () => this.upd('transfer', {
                    mode: k
                })
            })),
            onTransferTo: (e) => this.upd('transfer', {
                to: e.target.value.replace(/\D/g, '').slice(0, 7)
            }), onTransferAmt: (e) => this.upd('transfer', {
                amt: e.target.value.replace(/[^\d.]/g, '')
            }), onTransferFund: (e) => this.upd('transfer', {
                fund: e.target.value.replace(/\D/g, '')
            }),
            transferMinPh: T.mode === 'user' ? 'Minimum 70' : 'Minimum 10', transferMinText: T.mode === 'user' ? 'Minimum transfer to another user is 70 USDT.' : 'Minimum transfer between wallets is 10 USDT.',
            transferMax: () => this.upd('transfer', {
                amt: String(Math.floor(W.flexible * 100) / 100)
            }),
            submitTransfer: () => this.sendTransfer(T),
            depNets: NETS.map((n, i) => ({
                ...n, on: i === DP.net, bg: i === DP.net ? 'rgba(var(--acc-rgb,107,114,128),.2)' : '#18191C', border: i === DP.net ? '#fff' : 'rgba(255,255,255,.08)', pick: () => this.upd('dep', {
                    net: i
                })
            })),
            depAmt: DP.amt, depCoin: NET.coin, depMin: NET.min + ' ' + NET.coin, onDepAmt: (e) => {
                const amt = e.target.value.replace(/[^\d.]/g, '').replace(/(\..*)\./g, '$1');
                if (e.target.value !== amt)
                    e.target.value = amt;
                this.upd('dep', {
                    amt
                });
            },
            depChips: NET.chips.map(v => ({
                label: String(v), bg: DP.amt === String(v) ? '#fff' : 'transparent', color: DP.amt === String(v) ? '#0A0A0A' : '#fff', pick: () => this.upd('dep', {
                    amt: String(v)
                })
            })),
            depBtnBg: depOk ? '#fff' : '#26272B', depBtnColor: depOk ? '#0A0A0A' : 'rgba(255,255,255,.5)',
            depContinue: () => this.continueDeposit(DP, NET, depOk),
            maintOn: maintActive, maintObj: maintActive ? this.maintObj() : null, maintBtn: maintActive ? 'Exit maintenance preview' : 'Preview maintenance page',
            toggleMaint: () => this.setState(st => ({
                maint: !st.maint, maintEnd: Date.now() + 2 * 3.6e6
            })),
            maintLeft: p2(Math.floor(mLeft / 3.6e6)) + ':' + p2(Math.floor(mLeft % 3.6e6 / 6e4)) + ':' + p2(Math.floor(mLeft % 6e4 / 1000)), maintPct: Math.round((1 - mLeft / (2 * 3.6e6)) * 100) + '%',
            maintSupport: () => this.toast('Opening B-Infinity Telegram channel'),
            referOn: s.referOn, openRefer: () => this.setState({
                referOn: true
            }), closeRefer: () => this.setState({
                referOn: false
            }), referralLink: referral,
            shareReferral: () => {
                if (navigator.share)
                    navigator.share({
                        title: 'Join B-Infinity', url: referral
                    }).catch(() => {
                    });
                else
                    copyReferral();
            },
            referObj: s.referOn ? this.referObj(user) : null,
            depQrOn: DP.qr, depCloseQr: () => this.upd('dep', {
                qr: false
            }),
            depQr: {
                coin: NET.coin + ' ' + NET.chain, glyph: NET.glyph, color: NET.color, chainLabel: NET.chain, addr: liveAddr, amount: this.fmt(parseFloat(DP.amt) || 0, NET.coin === 'ETH' ? 4 : 2) + ' ' + NET.coin,
                timer: depLeft > 0 ? 'Expires in ' + p2(Math.floor(depLeft / 6e4)) + ':' + p2(Math.floor(depLeft % 6e4 / 1000)) : 'Address expired',
                timerBg: depLeft > 0 ? (depLeft < 5 * 60e3 ? 'rgba(234,57,67,.15)' : 'rgba(22,199,132,.14)') : 'rgba(234,57,67,.15)', timerColor: depLeft > 0 && depLeft >= 5 * 60e3 ? '#16C784' : '#EA3943',
                qrOp: depLeft > 0 ? '1' : '.25', path: qrPath(liveAddr), qrImage: DP.live ? DP.live.qrImage : '',
                note: 'Send only ' + NET.coin + ' on the ' + NET.chain + ' network to this address. Other assets or networks will be lost.',
                btn: depLeft > 0 ? 'I have made the payment' : 'Generate new address', btnBg: depLeft > 0 ? 'var(--acc,#6B7280)' : '#fff', btnColor: depLeft > 0 ? '#fff' : '#0A0A0A'
            },
            depCopy: () => this.copy(liveAddr, 'Deposit address copied'),
            depPaid: () => this.confirmDepositPayment(DP, NET, depLeft),
            copyAddress: () => this.copy(liveAddr, 'Deposit address copied'),
            wd: WD, withdrawBalanceStr: s.withdrawBalance === undefined ? '' : this.fmt(s.withdrawBalance) + ' USDT', withdrawMinStr: s.withdrawMinimum ? String(s.withdrawMinimum) : '—', onWdAddr: (e) => this.upd('wd', {
                addr: e.target.value
            }), onWdAmt: (e) => this.upd('wd', {
                amt: e.target.value.replace(/[^\d.]/g, '')
            }), onWdFund: (e) => this.upd('wd', {
                fund: e.target.value.replace(/\D/g, '')
            }),
            submitWithdraw: () => this.requestWithdrawal(WD),
            ...this.txVals(),
            // popup / toast
            popupOpen: s.popupOpen && s.screen === 'home' && this.hasPopupBanner(), closePopup: () => this.setState({
                popupOpen: false
            }), popup, popupSlides: this.popupSlides(),
            bnObj1: this.heroObj('$'),
            bnObj2: h('div', {
                style: {
                    position: 'relative', width: 200, height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center'
                }
            }, this.glow(240), this.coin3d(130, 'Ξ', 5, 'blue')),
            bnObj3: h('div', {
                style: {
                    position: 'relative', width: 240, height: 220
                }
            }, this.glow(220), h('div', {
                style: {
                    position: 'absolute', left: 70, top: 50
                }
            }, this.coin3d(100, '₮', 6, 'blue')), h('div', {
                style: {
                    position: 'absolute', left: 6, top: 24
                }
            }, this.coin3d(58, '₿', 0, 'silver', false, -20)), h('div', {
                style: {
                    position: 'absolute', right: 6, top: 130
                }
            }, this.coin3d(50, 'Ξ', 0, 'silver', false, 24))),
            bnObj4: h('div', {
                style: {
                    position: 'relative', width: 200, height: 230, display: 'flex', alignItems: 'flex-end', justifyContent: 'center'
                }
            }, this.stackObj(5, [
                '#FFFFFF', '#A3C3FF', '#0A3D99'
            ], 'blue')),
            bnX: '-' + ((s.bn || 0) * 340) + 'px', bnPrevOp: (s.bn || 0) === 0 ? '.35' : '1',
            bnPrev: () => this.setState(st => ({
                bn: Math.max(0, (st.bn || 0) - 1)
            })),
            bnNext: () => (s.bn || 0) >= 3 ? this.setState({
                popupOpen: false, bn: 0
            }) : this.setState(st => ({
                bn: (st.bn || 0) + 1
            })),
            bnNextIcon: (s.bn || 0) >= 3 ? 'M5 12l5 5 9-10' : 'M9 6l6 6-6 6',
            bnDots: [
                0, 1, 2, 3
            ].map(i => ({
                w: i === (s.bn || 0) ? '20px' : '6px', bg: i === (s.bn || 0) ? '#fff' : 'rgba(255,255,255,.3)', go: () => this.setState({
                    bn: i
                })
            })),
            toastOn: !!s.toast, toastText: s.toast || '',
        };
    }
}
