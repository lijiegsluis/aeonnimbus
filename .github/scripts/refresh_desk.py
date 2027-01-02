#!/usr/bin/env python3
"""Build desk/desk-data.json: prices, sectors, fundamentals, earnings dates,
press releases and headlines for the Aeon Nimbus Research Desk.

Every block is optional: if a source fails, the previous snapshot's block is kept
and the failure is printed, so one broken feed never empties the page."""
import json, math, re, sys, time, html, email.utils
import datetime as dt
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import requests
import yfinance as yf

OUT = Path(__file__).resolve().parents[2] / "desk" / "desk-data.json"
UA = {"User-Agent": "Mozilla/5.0 (compatible; feed-reader/1.0)"}

COVERED = "ORCL NVDA AVGO MU MELI NFLX NU MRVL SNDK FN IREN IBM RDDT LMND ADEA ASTS".split()
PEERS = ("AMD TSM ASML QCOM ARM ANET COHR LITE WDC STX MSFT GOOGL AMZN META CRWV NBIS DELL "
         "SPOT PINS DIS STNE PAGS SOFI ALL PGR DLB RKLB SAP NOW SNOW").split()
ETFS = "SMH SOXX SKYY GRID ILF EWZ XLC FDN".split()
SECTORS = {"XLK": "Technology", "XLF": "Financials", "XLC": "Communication", "XLY": "Consumer cyclical",
           "XLV": "Health care", "XLI": "Industrials", "XLP": "Consumer staples", "XLE": "Energy",
           "XLU": "Utilities", "XLRE": "Real estate", "XLB": "Materials"}
MARKETS = {"^GSPC": ["S&P 500", "Indices"], "^IXIC": ["Nasdaq Composite", "Indices"], "^SOX": ["Chip index (SOX)", "Indices"],
           "^RUT": ["Russell 2000", "Indices"], "^STOXX50E": ["Euro Stoxx 50", "Indices"], "^IBEX": ["IBEX 35", "Indices"],
           "^FTSE": ["FTSE 100", "Indices"], "^N225": ["Nikkei 225", "Indices"],
           "GC=F": ["Gold", "Commodities"], "CL=F": ["Oil (WTI)", "Commodities"], "HG=F": ["Copper", "Commodities"], "NG=F": ["Natural gas", "Commodities"],
           "EURUSD=X": ["EUR/USD", "Currencies"], "GBPUSD=X": ["GBP/USD", "Currencies"], "JPY=X": ["USD/JPY", "Currencies"], "BTC-USD": ["Bitcoin", "Currencies"],
           "^TNX": ["US 10-year yield", "Rates"], "^VIX": ["VIX", "Volatility"]}
# name, language, topic, reading (free/paid), feed
FEEDS = [("MarketWatch", "en", "Markets", "paid", "https://feeds.content.dowjones.io/public/rss/mw_topstories"),
         ("Wall Street Journal", "en", "Markets", "paid", "https://feeds.content.dowjones.io/public/rss/RSSMarketsMain"),
         ("Wall Street Journal", "en", "Companies", "paid", "https://feeds.content.dowjones.io/public/rss/WSJcomUSBusiness"),
         ("Wall Street Journal", "en", "Technology", "paid", "https://feeds.content.dowjones.io/public/rss/RSSWSJD"),
         ("Expansión", "es", "Companies", "paid", "https://e00-expansion.uecdn.es/rss/empresas.xml"),
         ("BBC", "en", "Economy", "free", "https://feeds.bbci.co.uk/news/business/rss.xml"),
         ("Federal Reserve", "en", "Economy", "free", "https://www.federalreserve.gov/feeds/press_all.xml"),
         ("Expansión", "es", "Markets", "paid", "https://e00-expansion.uecdn.es/rss/mercados.xml"),
         ("Cinco Días", "es", "Economy", "paid", "https://feeds.elpais.com/mrss-s/pages/ep/site/cincodias.elpais.com/portada")]

NAMES = dict(zip(COVERED, "Oracle|NVIDIA|Broadcom|Micron|MercadoLibre|Netflix|Nu Holdings|Marvell|Sandisk|Fabrinet|IREN|IBM|Reddit|Lemonade|Adeia|AST SpaceMobile".split("|")))
# Law-firm solicitations fill these feeds; they are not company news
SPAM = re.compile(r"class action|shareholder|investors? (alert|who|with|of|in)|law (firm|offices)|lawsuit|deadline|investigat|losses|LLP|P\.C\."
                  r"|market (to|size|for|forecast|outlook|reports?|\d)|forecast to|CAGR|report,? 20\d\d|\$[\d.]+ (billion|trillion) (global )?market|business report|Oracle Commodity", re.I)

problems = []


def num(v, d=4):
    try:
        v = float(v)
        return round(v, d) if math.isfinite(v) else None
    except (TypeError, ValueError):
        return None


def plus(v):   # a negative multiple means losses, not a cheap share
    v = num(v, 1)
    return v if v and v > 0 else None


def safe_url(u):
    return u if isinstance(u, str) and re.match(r"https?://", u) else None


def prices():
    names = COVERED + PEERS + ETFS + list(SECTORS) + list(MARKETS)
    df = yf.download(names, period="2y", interval="1d", auto_adjust=False, progress=False, threads=8)["Close"]
    out, days = {}, df["ORCL"].dropna().index[-252:]   # one US trading calendar for the charts
    for t in names:
        s = df[t].dropna() if t in df else []
        if len(s) < 30:
            problems.append(f"prices {t}: {len(s)} days")
            continue
        last, day = float(s.iloc[-1]), s.index[-1]
        at = lambda d: float(s[s.index <= d].iloc[-1]) if len(s[s.index <= d]) else None
        ch = lambda b: num((last / b - 1) * 100, 2) if b else None
        ytd = at(dt.datetime(day.year - 1, 12, 31))
        q, y, qs = (day.month - 1) // 3 + 1, day.year, []   # last four completed quarters
        for _ in range(4):
            q -= 1
            if q == 0:
                q, y = 4, y - 1
            end = dt.datetime(y, q * 3, 31 if q in (1, 4) else 30)
            sm, sy = (q - 1) * 3, y
            if sm == 0:
                sm, sy = 12, y - 1
            a, b = at(dt.datetime(sy, sm, 31 if sm in (3, 12) else 30)), at(end)
            qs.append([f"Q{q} {y}", num((b / a - 1) * 100, 2) if a and b else None])
        year = s.iloc[-252:]
        r = year.pct_change().dropna()
        rec = {"d": day.strftime("%Y-%m-%d"), "p": num(last), "d1": ch(float(s.iloc[-2])), "w1": ch(at(day - dt.timedelta(days=7))),
               "m1": ch(at(day - dt.timedelta(days=30))), "ytd": ch(ytd), "q": qs[::-1],
               "s": [num(x, 2 if last > 10 else 4) for x in s.iloc[-64::3]]}
        if t in COVERED + PEERS:
            rec |= {"hi": num(year.max()), "lo": num(year.min()), "vol": num(r.std() * math.sqrt(252) * 100, 1),
                    "ma": num((last / float(s.iloc[-200:].mean()) - 1) * 100, 1)}
        if t in COVERED:
            rec["y"] = [num(x, 2) for x in df[t].reindex(days)]
        out[t] = rec
    if not out:
        raise RuntimeError("no prices")
    return out, [d.strftime("%Y-%m-%d") for d in days]


def weights():
    keys = {"technology": "XLK", "financial_services": "XLF", "communication_services": "XLC", "consumer_cyclical": "XLY", "healthcare": "XLV", "industrials": "XLI",
            "consumer_defensive": "XLP", "energy": "XLE", "utilities": "XLU", "realestate": "XLRE", "basic_materials": "XLB"}
    w = yf.Ticker("SPY").funds_data.sector_weightings
    return {keys[k]: num(v * 100, 2) for k, v in w.items() if k in keys and v}


def facts(t):
    k = yf.Ticker(t)
    i = k.info
    if not i.get("marketCap") and not i.get("totalAssets"):
        raise RuntimeError("empty profile")
    if t in ETFS:
        out = {"n": i.get("longName") or t, "aum": num(i.get("totalAssets"), 0), "fee": num(i.get("netExpenseRatio"), 2), "pe": num(i.get("trailingPE"), 1)}
        try:
            h = k.funds_data.top_holdings
            out["top"] = [[s, num(float(w) * 100, 1)] for s, w in zip(h.index[:5], h.iloc[:5, -1])]
        except Exception:
            pass
        return out
    fx = i.get("financialCurrency") in (None, i.get("currency"))  # ratios that mix price and accounts need one currency
    cap, fcf, ebitda = i.get("marketCap"), i.get("freeCashflow"), i.get("ebitda")
    debt = (i.get("totalDebt") or 0) - (i.get("totalCash") or 0) if i.get("totalDebt") is not None else None
    rev = i.get("totalRevenue")
    pc = lambda v: num(v * 100, 1) if v is not None else None
    pm = lambda v: pc(v) if v else None   # Yahoo reports 0 margins for banks when it has none
    out = {"n": i.get("shortName"), "sec": i.get("sector"), "ind": i.get("industry"), "c": i.get("country"), "cap": num(cap, 0),
           "pe": plus(i.get("trailingPE")), "fpe": plus(i.get("forwardPE")), "ev": plus(i.get("enterpriseToEbitda")) if fx else None,
           "pfcf": num(cap / fcf, 1) if fx and cap and fcf and fcf > 0 else None, "fy": pc(fcf / cap) if fx and cap and fcf else None,
           "gm": pm(i.get("grossMargins")), "om": pc(i.get("operatingMargins")), "em": pm(i.get("ebitdaMargins")), "roe": pc(i.get("returnOnEquity")),
           "fm": pc(fcf / rev) if fcf and rev else None, "rg": pc(i.get("revenueGrowth")),
           "nd": num(debt / ebitda, 1) if debt is not None and ebitda and ebitda > 0 else None,
           "dy": num(i.get("dividendYield"), 2), "beta": num(i.get("beta"), 2), "cur": i.get("financialCurrency"),
           "tp": num(i.get("targetMeanPrice"), 2), "an": i.get("numberOfAnalystOpinions")}
    try:
        out["ng"] = pc(k.revenue_estimate.loc["+1y", "growth"])
    except Exception:
        pass
    if t in COVERED:
        try:
            r = k.quarterly_income_stmt.loc["Total Revenue"].dropna().sort_index()
            out["rev"] = [[d.strftime("%Y-%m"), num(v / 1e9, 3)] for d, v in r.items()][-5:]
        except Exception as e:
            problems.append(f"revenue {t}: {type(e).__name__}")
        try:
            e = k.calendar.get("Earnings Date") or []
            nxt = [str(d) for d in e if str(d) >= dt.date.today().isoformat()]
            if nxt:
                out["next"] = nxt[0]
                out["range"] = len(e) > 1
        except Exception as e:
            problems.append(f"calendar {t}: {type(e).__name__}")
    return out


def press(t):
    out = []
    for n in yf.Ticker(t).get_news(count=30, tab="press releases") or []:
        c = n.get("content", n)
        u = safe_url((c.get("canonicalUrl") or c.get("clickThroughUrl") or {}).get("url"))
        if u and re.search(rf"\b{NAMES[t]}\b", c.get("title") or "", re.I) and not SPAM.search(c["title"]):
            out.append({"tk": t, "t": html.unescape(c["title"]).strip()[:220], "d": (c.get("pubDate") or "")[:16], "l": u, "o": (c.get("provider") or {}).get("displayName", "")})
    return out


def feed(f):
    name, lang, topic, access, url = f
    r = requests.get(url, headers=UA, timeout=25)
    r.raise_for_status()
    out = []
    for it in ET.fromstring(r.content).iter("item"):
        title = html.unescape(re.sub(r"<[^>]+>", "", it.findtext("title") or "")).strip()
        link, when = safe_url((it.findtext("link") or "").strip()), it.findtext("pubDate")
        try:
            d = email.utils.parsedate_to_datetime(when).astimezone(dt.timezone.utc)
        except (TypeError, ValueError):
            continue
        if title and link and (name != "Cinco Días" or "cincodias" in link):
            out.append({"o": name, "g": lang, "k": topic, "a": access, "t": title[:220], "l": link, "d": d.strftime("%Y-%m-%dT%H:%M")})
    return sorted(out, key=lambda x: x["d"], reverse=True)[:14]


def mood():
    r = requests.get("https://production.dataviz.cnn.io/index/fearandgreed/graphdata", timeout=25,
                     headers={**UA, "Referer": "https://edition.cnn.com/markets/fear-and-greed"})
    r.raise_for_status()
    f = r.json()["fear_and_greed"]
    return {"v": round(f["score"]), "d": f["timestamp"][:10], "w": round(f["previous_1_week"]), "m": round(f["previous_1_month"])}


def many(label, fn, items, key=str, workers=6):
    def one(x):
        try:
            try:
                return key(x), fn(x)
            except RuntimeError:   # Yahoo sometimes answers with an empty page under load
                time.sleep(3)
                return key(x), fn(x)
        except Exception as e:
            problems.append(f"{label} {key(x)}: {type(e).__name__} {str(e)[:90]}")
            return key(x), None
    with ThreadPoolExecutor(workers) as ex:
        return {k: v for k, v in ex.map(one, items) if v}


def main():
    old = json.loads(OUT.read_text()) if OUT.exists() else {}
    new = {}
    for name, fn in {"px": prices, "mood": mood, "weights": weights}.items():
        try:
            new[name] = fn()
        except Exception as e:
            problems.append(f"{name}: {type(e).__name__} {str(e)[:120]}")
    if "px" in new:
        new["px"], new["days"] = new["px"]
    # Each company carries the time its figures were collected: a failed one keeps its older figures and date
    now = dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%MZ")
    fresh = {t: {**f, "at": now} for t, f in many("facts", facts, COVERED + PEERS + ETFS).items()}
    new["facts"] = {**old.get("facts", {}), **fresh}
    new["press"] = sorted({x["l"]: x for v in many("press", press, COVERED).values() for x in v}.values(), key=lambda x: x["d"], reverse=True)[:110]
    news = {x["l"]: x for v in many("news", feed, FEEDS, key=lambda f: f"{f[0]}/{f[2]}").values() for x in v}
    new["news"] = sorted(news.values(), key=lambda x: x["d"], reverse=True)[:120]
    new["px"] = {**old.get("px", {}), **new.get("px", {})}
    out = {**old, **{k: v for k, v in new.items() if v}}
    out["sectors"], out["markets"], out["etfs"], out["peers"] = SECTORS, MARKETS, ETFS, PEERS
    print(f"prices {len(new['px'])} · facts {len(new['facts'])} · press {len(new['press'])} · news {len(new['news'])} · mood {'yes' if new.get('mood') else 'no'}")
    for p in problems:
        print("  problem:", p)
    if not out.get("px"):
        sys.exit("No prices and no earlier snapshot: nothing written.")
    out["at"] = dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%MZ")
    OUT.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")))
    print("wrote", OUT, OUT.stat().st_size)


if __name__ == "__main__":
    main()
