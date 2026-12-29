#!/usr/bin/env python3
"""Content Journey (local content calendar).

Runs on this PC (127.0.0.1), Python standard library only. An optional read-only
phone view (password, same Wi-Fi) runs on the next port when it is turned on in Settings.
Data: data/content.json  (a backup copy goes to data/backups/ on each start)

Start:  python server.py            (opens the browser)
        python server.py --no-browser
"""
import gzip
import base64
import csv
import datetime as dt
import hashlib
import hmac
import html as html_mod
import io
import ipaddress
import json
import os
import re
import secrets
import socket
import time
import urllib.error
import urllib.request
import shutil
import subprocess
import sys
import threading
import webbrowser
import zipfile
from concurrent.futures import ThreadPoolExecutor
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs, unquote

BASE = os.path.dirname(os.path.abspath(__file__))
STATIC = os.path.join(BASE, "static")
DATA = os.environ.get("CJ_DATA") or os.path.join(BASE, "data")
DB = os.path.join(DATA, "content.json")
BACKUPS = os.path.join(DATA, "backups")
HOST, PORT = "127.0.0.1", int(os.environ.get("CJ_PORT", "8791"))
LOCK = threading.Lock()
KEEP_BACKUPS = 15
APP_VERSION = 2


def load():
    if not os.path.exists(DB):
        return {"items": []}
    with open(DB, encoding="utf-8") as f:
        return json.load(f)


def save(data):
    tmp = DB + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
    os.replace(tmp, DB)


def backup():
    if not os.path.exists(DB):
        return
    os.makedirs(BACKUPS, exist_ok=True)
    stamp = dt.datetime.now().strftime("%Y%m%d-%H%M%S")
    shutil.copy2(DB, os.path.join(BACKUPS, f"content-{stamp}.json"))
    old = sorted(os.listdir(BACKUPS))[:-KEEP_BACKUPS]
    for name in old:
        os.remove(os.path.join(BACKUPS, name))


# Where finished videos are looked for. Add more folders in Settings.
DEFAULT_ROOTS = [os.path.join(os.path.expanduser("~"), "Videos")]
VIDEO_EXT = {".mp4", ".mov", ".webm", ".mkv"}
# Folders that hold tools, caches or source clips, not finished videos.
SKIP_DIRS = {"node_modules", ".git", "cache", ".cache", "public", "clips", "src", "assets",
             "frames", "tmp", "temp", "content-journey"}
# Personal (non-content) projects: never scanned or shown.
PERSONAL_DIRS = set()  # lower-case folder names to leave out
MIN_SIZE = 2 * 1024 * 1024


def scan_videos(roots):
    out = []
    for root in roots:
        root = os.path.normpath(str(root))
        if not os.path.isdir(root):
            continue
        for cur, dirs, files in os.walk(root):
            dirs[:] = [d for d in dirs if d.lower() not in SKIP_DIRS and d.lower() not in PERSONAL_DIRS
                       and not d.startswith(".")]
            for f in files:
                if os.path.splitext(f)[1].lower() not in VIDEO_EXT:
                    continue
                full = os.path.join(cur, f)
                try:
                    st = os.stat(full)
                except OSError:
                    continue
                if st.st_size < MIN_SIZE:
                    continue
                rel = os.path.relpath(full, root)
                parts = rel.split(os.sep)
                t = dt.datetime.fromtimestamp(st.st_mtime)
                out.append({
                    "path": full, "name": f, "size": st.st_size,
                    "project": parts[0] if len(parts) > 1 else os.path.basename(root),
                    "sub": os.sep.join(parts[1:-1]),
                    "date": t.strftime("%Y-%m-%d"), "time": t.strftime("%H:%M"),
                })
    out.sort(key=lambda v: (v["date"], v["time"]))
    return out


# ---------------- thumbnails ----------------
IMG_EXT = {".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp"}


def find_thumb(folder):
    """A thumbnail image (name has thumb/cover) in the content folder or its parent."""
    for d in (folder, os.path.dirname(folder)):
        try:
            names = os.listdir(d)
        except OSError:
            continue
        hits = [os.path.join(d, n) for n in names
                if os.path.splitext(n)[1].lower() in IMG_EXT and re.search(r"thumb|cover", n, re.I)]
        if hits:
            return max(hits, key=os.path.getmtime)
    return None


# ---------------- follower stats ----------------
STATS = os.path.join(DATA, "stats.json")
STATS_LOCK = threading.Lock()
UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/131.0 Safari/537.36")


def load_stats():
    if not os.path.exists(STATS):
        return {"snapshots": [], "lastFetch": None, "errors": {}}
    with open(STATS, encoding="utf-8") as f:
        return json.load(f)


def save_stats(st):
    tmp = STATS + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(st, f, ensure_ascii=False, indent=1)
    os.replace(tmp, STATS)


def put_snapshot(st, platform, values, source, date=None):
    """One snapshot per platform per day; a newer one the same day replaces it."""
    date = date or dt.date.today().isoformat()
    st["snapshots"] = [s for s in st["snapshots"] if not (s["platform"] == platform and s["date"] == date)]
    st["snapshots"].append({"date": date, "platform": platform, "source": source, **values})
    st["snapshots"].sort(key=lambda s: (s["date"], s["platform"]))


def get_page(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept-Language": "en-US,en;q=0.9", "Accept-Encoding": "gzip"})
    with urllib.request.urlopen(req, timeout=20) as r:
        raw = r.read()
        if r.headers.get("Content-Encoding") == "gzip":
            raw = gzip.decompress(raw)
        return raw.decode("utf-8", "replace")


def short_num(txt):
    """'3.07K' -> 3070, '1.2M' -> 1200000, '1,234' -> 1234"""
    txt = txt.replace(",", "").strip()
    mult = {"K": 1e3, "M": 1e6, "B": 1e9}.get(txt[-1:].upper(), 1)
    if mult != 1:
        txt = txt[:-1]
    return int(round(float(txt) * mult))


WORD_MULT = {"thousand": 1e3, "million": 1e6, "billion": 1e9}
VIEWS_RE = re.compile(r"(?:^|, )(?:(No)|([\d.,]+)\s*(thousand|million|billion|[KMB])?) views?(?: - play Short)?$")


def views_from(text):
    """'…, 1.1 thousand views - play Short' -> (1100, True). The flag says the number is rounded."""
    m = VIEWS_RE.search(text or "")
    if not m:
        return None, True
    if m.group(1):
        return 0, False
    unit = m.group(3) or ""
    if unit in WORD_MULT:
        return int(round(float(m.group(2).replace(",", "")) * WORD_MULT[unit])), True
    return short_num(m.group(2) + unit), bool(unit)


def yt_initial(html):
    m = re.search(r'var ytInitialData = (\{.*?\});</script>', html, re.S)
    return json.loads(m.group(1)) if m else {}


def walk(o, key, out):
    if isinstance(o, dict):
        if key in o:
            out.append(o[key])
        for v in o.values():
            walk(v, key, out)
    elif isinstance(o, list):
        for v in o:
            walk(v, key, out)


def fetch_youtube(url):
    base = url.rstrip("/")
    about = get_page(base + "/about")
    m = re.search(r'"subscriberCountText":"([\d.,]+[KMB]?) subscribers"', about) or \
        re.search(r'"content":"([\d.,]+[KMB]?) subscribers"', about)
    if not m:
        raise ValueError("subscriber count not found")
    out = {"followers": short_num(m.group(1)), "followersText": m.group(1)}
    v = re.search(r'"videoCountText":"([\d.,]+[KMB]?) videos?"', about)
    if v:
        out["videos"] = short_num(v.group(1))
    tv = re.search(r'"viewCountText":"([\d.,]+) views"', about)
    if tv:
        out["views"] = short_num(tv.group(1))

    # per-video views: long videos (/videos) and Shorts (/shorts)
    vids, failed = [], []
    try:
        for lk in walk_list(yt_initial(get_page(base + "/videos")), "lockupViewModel"):
            meta = lk.get("metadata", {}).get("lockupMetadataViewModel", {})
            labels = []
            walk(meta, "accessibilityLabel", labels)
            views, rounded = next((views_from(x) for x in labels if isinstance(x, str) and re.search(r" views?$", x)), (None, True))
            ago = next((x for x in labels if isinstance(x, str) and x.endswith(" ago")), "")
            if lk.get("contentId"):
                vids.append({"id": lk["contentId"], "title": meta.get("title", {}).get("content", ""),
                             "views": views, "kind": "long", "ago": ago, "_r": rounded})
    except Exception:
        failed.append("long")
    try:
        for sh in walk_list(yt_initial(get_page(base + "/shorts")), "shortsLockupViewModel"):
            vid = sh.get("onTap", {}).get("innertubeCommand", {}).get("reelWatchEndpoint", {}).get("videoId")
            acc = sh.get("accessibilityText", "")
            views, rounded = views_from(acc)
            title = sh.get("overlayMetadata", {}).get("primaryText", {}).get("content") or acc.split(", ")[0]
            if vid:
                vids.append({"id": vid, "title": title, "views": views, "kind": "short", "_r": rounded})
    except Exception:
        failed.append("short")
    name = re.search(r'<meta property="og:title" content="([^"]*)"', about)
    out["_name"] = html_mod.unescape(name.group(1)) if name else ""
    out["_videos"], out["_failed"] = vids, failed
    return out


def watch_info(vid):
    """Exact views, publish time and length from the public watch page."""
    page = get_page("https://www.youtube.com/watch?v=" + vid)
    pub = re.search(r'"(?:publishDate|uploadDate)":"([^"]+)"', page)
    views = re.search(r'"viewCount":"(\d+)"', page)
    length = re.search(r'"lengthSeconds":"(\d+)"', page)
    return {"pub": pub.group(1) if pub else None, "views": int(views.group(1)) if views else None,
            "len": int(length.group(1)) if length else None}


def enrich_videos(vids, meta):
    """Add publish time (once per video) and exact views where the list page only shows a rounded number."""
    budget = 40
    for v in vids:
        rounded = v.pop("_r", False)
        known = meta.get(v["id"], {})
        if (known.get("pub") and not rounded) or budget <= 0:
            continue
        budget -= 1
        try:
            info = watch_info(v["id"])
        except Exception:
            continue
        if info["pub"]:
            meta[v["id"]] = {"pub": info["pub"], "len": info["len"]}
        if info["views"] is not None and (rounded or v.get("views") is None):
            v["views"] = info["views"]
        time.sleep(0.2)


def record_videos(st, vids, failed):
    """Store the list, one views point per fetch while a video is new (then one per day), and title changes."""
    now = dt.datetime.now()
    today, stamp = now.date().isoformat(), now.isoformat(timespec="minutes")
    old = {v["id"]: v for v in st.get("ytVideos", [])}
    vids = vids + [v for v in old.values() if v.get("kind") in failed and v["id"] not in {x["id"] for x in vids}]
    hist, pts, meta = st.setdefault("ytVideoHist", {}), st.setdefault("ytVideoPts", {}), st.setdefault("ytMeta", {})
    for v in vids:
        prev = old.get(v["id"])
        if prev and prev.get("title") and v.get("title") and prev["title"] != v["title"]:
            st.setdefault("titleLog", []).append({"id": v["id"], "date": today, "from": prev["title"], "to": v["title"]})
        if v.get("views") is None:
            continue
        hist.setdefault(v["id"], {})[today] = v["views"]
        line = pts.setdefault(v["id"], [])
        pub = (meta.get(v["id"]) or {}).get("pub")
        try:
            fresh = pub and (now.astimezone() - dt.datetime.fromisoformat(pub)).total_seconds() < 4 * 86400
        except ValueError:
            fresh = False
        if not fresh and line and line[-1][0][:10] == today:
            line[-1] = [stamp, v["views"]]
        else:
            line.append([stamp, v["views"]])
    st["ytVideos"] = vids


def has_fresh_video(st):
    now = dt.datetime.now().astimezone()
    for v in st.get("ytVideos", []):
        pub = (st.get("ytMeta", {}).get(v["id"]) or {}).get("pub")
        try:
            if pub and (now - dt.datetime.fromisoformat(pub)).total_seconds() < 3 * 86400:
                return True
        except ValueError:
            pass
    return False


def walk_list(o, key):
    out = []
    walk(o, key, out)
    return out


def fetch_tiktok(url):
    html = get_page(url)
    m = re.search(r'"stats":\{"followerCount":(\d+),"followingCount":\d+,"heart":\d+,"heartCount":(\d+),"videoCount":(\d+)', html)
    if not m:
        raise ValueError("follower count not found (TikTok may have blocked the request)")
    return {"followers": int(m.group(1)), "likes": int(m.group(2)), "videos": int(m.group(3))}


# Facebook + Instagram through Meta's official Graph API (optional).
# Put data/secrets.json: {"meta_page_id": "...", "meta_token": "...", "graph_version": "v23.0"}
SECRETS = os.path.join(DATA, "secrets.json")


def meta_config():
    if not os.path.exists(SECRETS):
        return None
    with open(SECRETS, encoding="utf-8") as f:
        cfg = json.load(f)
    return cfg if cfg.get("meta_page_id") and cfg.get("meta_token") else None


def fetch_meta(cfg):
    from urllib.parse import urlencode
    ver = cfg.get("graph_version") or "v23.0"
    q = urlencode({"fields": "followers_count,fan_count,instagram_business_account{followers_count,media_count,username}",
                   "access_token": cfg["meta_token"]})
    req = urllib.request.Request(f"https://graph.facebook.com/{ver}/{cfg['meta_page_id']}?{q}")
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            d = json.loads(r.read())
    except urllib.error.HTTPError as e:
        try:
            msg = json.loads(e.read()).get("error", {}).get("message", str(e))
        except Exception:
            msg = str(e)
        raise ValueError(msg[:160])
    res = {"facebook": {"followers": d.get("followers_count") or d.get("fan_count") or 0}}
    if d.get("fan_count") is not None:
        res["facebook"]["likes"] = d["fan_count"]
    ig = d.get("instagram_business_account")
    if ig:
        res["instagram"] = {"followers": ig.get("followers_count", 0), "videos": ig.get("media_count")}
    return res


FETCHERS = {"youtube": fetch_youtube, "tiktok": fetch_tiktok}


FETCH_LOCK = threading.Lock()


def fetch_all():
    with FETCH_LOCK:
        return _fetch_all()


def _fetch_all():
    channels = load().get("channels", {})
    results = {}
    for plat, fn in FETCHERS.items():
        url = channels.get(plat)
        if not url:
            results[plat] = "no link"
            continue
        try:
            results[plat] = fn(url)
        except Exception as e:  # network error, layout change, block
            results[plat] = f"error: {e}"
    cfg = meta_config()
    if cfg:
        try:
            results.update(fetch_meta(cfg))
        except Exception as e:
            results["facebook"] = results["instagram"] = f"Meta API error: {e}"
    yt = results.get("youtube")
    with STATS_LOCK:
        meta = load_stats().get("ytMeta", {})
    if isinstance(yt, dict):
        enrich_videos(yt.get("_videos") or [], meta)
    with STATS_LOCK:
        st = load_stats()
        st["ytMeta"] = meta
        st["errors"] = {}
        st["metaConfigured"] = bool(cfg)
        for plat, r in results.items():
            if isinstance(r, dict):
                vids, failed = r.pop("_videos", None), r.pop("_failed", [])
                r.pop("_name", None)
                put_snapshot(st, plat, r, "auto")
                if vids:
                    record_videos(st, vids, failed)
            else:
                st["errors"][plat] = r
        st["lastFetch"] = dt.datetime.now().isoformat(timespec="minutes")
        save_stats(st)
        return st


def daily_fetch_loop():
    """While the portal is open: once a day, and every 3 hours while a video is under 3 days old."""
    while True:
        try:
            st = load_stats()
            last = st.get("lastFetch") or ""
            age = (dt.datetime.now() - dt.datetime.fromisoformat(last)).total_seconds() if last else 1e9
            if not last.startswith(dt.date.today().isoformat()) or (has_fresh_video(st) and age > 3 * 3600):
                fetch_all()
            comp = load_json(COMP, {})
            if any((c.get("at") or "")[:10] != dt.date.today().isoformat() for c in competitor_list_state(comp)):
                fetch_competitors(only_stale=True)
        except Exception:
            pass
        time.sleep(1800)


def load_json(path, default):
    if not os.path.exists(path):
        return default
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def save_json(path, data):
    tmp = path + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
    os.replace(tmp, path)


# ---------------- competitors ----------------
COMP = os.path.join(DATA, "competitors.json")
COMP_LOCK = threading.Lock()
COMP_FETCH_LOCK = threading.Lock()
YT_CHANNEL_RE = re.compile(r"^https://(?:www\.)?youtube\.com/(@[^/?#\s]+|channel/[\w-]+)/?$")


def competitor_urls():
    out = []
    for c in load().get("competitors", []):
        m = YT_CHANNEL_RE.match(str(c.get("url", "")))
        if m:
            out.append("https://www.youtube.com/" + m.group(1))
    return out[:10]


def competitor_list_state(comp):
    return [comp.get(u, {}) for u in competitor_urls()]


def fetch_competitors(only_stale=False):
    today = dt.date.today().isoformat()
    with COMP_FETCH_LOCK:
        with COMP_LOCK:
            comp = load_json(COMP, {})
        urls = competitor_urls()

        def one(url):
            c = comp[url]
            try:
                r = fetch_youtube(url)
                c["name"] = r["_name"] or url.rsplit("/", 1)[-1]
                c["snaps"] = [s for s in c["snaps"] if s["date"] != today]
                c["snaps"].append({"date": today, "followers": r["followers"], "views": r.get("views"), "videos": r.get("videos")})
                if r["_videos"]:
                    c["videos"] = [{k: v[k] for k in ("id", "title", "views", "kind")} for v in r["_videos"]][:80]
                c["error"] = None
            except Exception as e:
                c["error"] = str(e)[:160]
            c["at"] = dt.datetime.now().isoformat(timespec="minutes")

        for url in urls:
            comp.setdefault(url, {"snaps": [], "videos": []})
        with ThreadPoolExecutor(4) as pool:
            list(pool.map(one, [u for u in urls if not (only_stale and (comp[u].get("at") or "")[:10] == today)]))
        comp = {u: comp[u] for u in urls}
        with COMP_LOCK:
            save_json(COMP, comp)
        return comp


# ---------------- YouTube Studio export ----------------
STUDIO = os.path.join(DATA, "studio.json")
STUDIO_LOCK = threading.Lock()
MAX_CSV = 10 * 1024 * 1024
STUDIO_COLS = {
    "id": ("content", "video"), "title": ("video title",), "pub": ("video publish time",), "len": ("duration",),
    "views": ("views",), "hours": ("watch time (hours)",), "subs": ("subscribers",), "imp": ("impressions",),
    "ctr": ("impressions click-through rate (%)",), "avd": ("average view duration",),
    "avp": ("average percentage viewed (%)",), "stayed": ("stayed to watch (%)",), "engaged": ("engaged views",),
}


class StudioError(ValueError):
    def __init__(self, code, columns=()):
        super().__init__(code)
        self.code, self.columns = code, list(columns)[:20]


def _num(txt):
    txt = (txt or "").strip().replace(",", "")
    try:
        return float(txt)
    except ValueError:
        return None


def _secs(txt):
    try:
        n = 0
        for part in (txt or "").strip().split(":"):
            n = n * 60 + int(float(part))
        return n
    except ValueError:
        return None


def parse_studio(raw, name=""):
    """Read a YouTube Studio 'Export current view' file: the .zip, or the 'Table data.csv' inside it."""
    if raw[:2] == b"PK":
        try:
            z = zipfile.ZipFile(io.BytesIO(raw))
            infos = [i for i in z.infolist() if i.filename.lower().endswith(".csv") and i.file_size <= MAX_CSV]
            infos.sort(key=lambda i: "table" not in i.filename.lower())
            if not infos:
                raise StudioError("nocsv")
            raw = z.read(infos[0])
        except (zipfile.BadZipFile, RuntimeError):
            raise StudioError("badzip")
    try:
        rows = list(csv.reader(io.StringIO(raw.decode("utf-8-sig"))))
    except (UnicodeDecodeError, csv.Error):
        raise StudioError("badcsv")
    if len(rows) < 2:
        raise StudioError("empty")
    head = [h.strip().lower() for h in rows[0]]
    col = {k: next((head.index(n) for n in names if n in head), None) for k, names in STUDIO_COLS.items()}
    if col["id"] is None or col["views"] is None or (col["hours"] is None and col["ctr"] is None):
        raise StudioError("columns", rows[0])

    def one(r):
        get = lambda k: r[col[k]] if col[k] is not None and col[k] < len(r) else ""
        o = {"id": get("id").strip(), "title": get("title").strip(), "pub": get("pub").strip(), "avd": _secs(get("avd")) if get("avd") else None}
        length = get("len").strip()
        o["len"] = (_secs(length) if ":" in length else int(_num(length) or 0) or None) if length else None
        for k in ("views", "hours", "subs", "imp", "ctr", "avp", "stayed", "engaged"):
            o[k] = _num(get(k))
        return o

    items = [one(r) for r in rows[1:501] if r and any(r)]
    total = next((i for i in items if i["id"].lower() == "total"), None)
    items = [i for i in items if i["id"].lower() != "total" and re.fullmatch(r"[\w-]{11}", i["id"])]
    if not items:
        raise StudioError("empty")
    m = re.search(r"(\d{4}-\d\d-\d\d)_(\d{4}-\d\d-\d\d)", name)
    return {"id": secrets.token_hex(4), "name": name, "at": dt.datetime.now().isoformat(timespec="minutes"),
            "from": m.group(1) if m else None, "to": m.group(2) if m else None, "total": total, "rows": items}


# ---------------- Windows reminders (they only remind, nothing is posted) ----------------
NOTIFIED = os.path.join(DATA, "notified.json")
PLAT_NAMES = {"youtube": "YouTube", "instagram": "Instagram", "facebook": "Facebook", "tiktok": "TikTok"}
TOAST_PS = r"""
[Windows.UI.Notifications.ToastNotificationManager,Windows.UI.Notifications,ContentType=WindowsRuntime]|Out-Null
[Windows.Data.Xml.Dom.XmlDocument,Windows.Data.Xml.Dom,ContentType=WindowsRuntime]|Out-Null
$x=New-Object Windows.Data.Xml.Dom.XmlDocument
$x.LoadXml($env:CJ_TOAST)
$t=New-Object Windows.UI.Notifications.ToastNotification $x
$id='{1AC14E77-02E7-4E5D-B744-2EB1AE5198B7}\WindowsPowerShell\v1.0\powershell.exe'
[Windows.UI.Notifications.ToastNotificationManager]::CreateToastNotifier($id).Show($t)
"""


def toast(title, body):
    esc = lambda t: html_mod.escape(re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f]", "", t), quote=True)
    icon = "file:///" + os.path.join(STATIC, "favicon.png").replace("\\", "/")
    xml = (f'<toast activationType="protocol" launch="http://{HOST}:{PORT}/"><visual><binding template="ToastGeneric">'
           f'<text>{esc(title)}</text><text>{esc(body)}</text><image placement="appLogoOverride" src="{esc(icon)}"/>'
           f'<text placement="attribution">Content Journey</text></binding></visual></toast>')
    cmd = base64.b64encode(TOAST_PS.encode("utf-16-le")).decode()
    try:
        r = subprocess.run(["powershell", "-NoProfile", "-NonInteractive", "-EncodedCommand", cmd],
                           env={**os.environ, "CJ_TOAST": xml}, capture_output=True, timeout=30,
                           creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0))
        return r.returncode == 0 and b"FullyQualifiedErrorId" not in r.stderr
    except (OSError, subprocess.TimeoutExpired):
        return False


def due_reminders(db, now, sent):
    """[(key, title, body)] that should pop up now."""
    cfg = {"on": True, "lead": 15, **((db.get("settings") or {}).get("notify") or {})}
    if not cfg["on"]:
        return []
    out = []
    for it in db.get("items", []):
        plats = [PLAT_NAMES[k] for k in PLAT_NAMES if (it.get("platforms", {}).get(k) or {}).get("s") == "planned"]
        if not plats:
            continue
        try:
            when = dt.datetime.fromisoformat(f"{it['date']}T{it.get('time') or '10:00'}")
        except (KeyError, ValueError):
            continue
        name = f"{it.get('emoji') or '🎬'} {it.get('title', '')}"
        base = f"{it.get('id')}|{it['date']}|{it.get('time') or ''}"
        lead = int(cfg["lead"] or 0) if it.get("time") else 0
        if when <= now < when + dt.timedelta(hours=3):
            if base + "|now" not in sent:
                title = "🚀 এখন আপলোডের সময়" if it.get("time") else "📅 আজকের আপলোড"
                out.append((base + "|now", title, f"{name}\n{', '.join(plats)}"))
        elif lead and when - dt.timedelta(minutes=lead) <= now < when and base + "|lead" not in sent:
            left = int((when - now).total_seconds() // 60) + 1
            out.append((base + "|lead", f"⏰ আর {bn(left)} মিনিট পর আপলোড", f"{name}\n{', '.join(plats)}"))
    return out


def bn(n):
    return str(n).translate(str.maketrans("0123456789", "০১২৩৪৫৬৭৮৯"))


def notify_loop():
    while True:
        try:
            now = dt.datetime.now()
            sent = load_json(NOTIFIED, {})
            with LOCK:
                db = load()
            due = due_reminders(db, now, sent)
            for key, title, body in due:
                toast(title, body)
                sent[key] = now.isoformat(timespec="minutes")
            if due:
                cut = (now - dt.timedelta(days=14)).isoformat()
                save_json(NOTIFIED, {k: v for k, v in sent.items() if v > cut})
        except Exception:
            pass
        time.sleep(30)


# ---------------- phone view on the same Wi-Fi ----------------
LAN = os.path.join(DATA, "lan.json")
LAN_PORT = PORT + 1
LAN_LOCK = threading.Lock()
LAN_SESSIONS, LAN_FAILS = {}, {}
LAN_SERVER = None


def hash_password(password, salt):
    return hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), bytes.fromhex(salt), 300_000).hex()


def check_password(password):
    cfg = load_json(LAN, {})
    return bool(cfg.get("hash")) and hmac.compare_digest(hash_password(password, cfg["salt"]), cfg["hash"])


def lan_ip():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(("192.0.2.1", 9))  # picks the outgoing interface; sends nothing
        return s.getsockname()[0]
    except OSError:
        return None
    finally:
        s.close()


def lan_state():
    ip = lan_ip()
    return {"on": LAN_SERVER is not None, "hasPassword": bool(load_json(LAN, {}).get("hash")),
            "url": f"http://{ip}:{LAN_PORT}" if ip else None}


def start_lan():
    global LAN_SERVER
    if LAN_SERVER is None:
        LAN_SERVER = ThreadingHTTPServer(("0.0.0.0", LAN_PORT), LanHandler)
        threading.Thread(target=LAN_SERVER.serve_forever, daemon=True).start()


def stop_lan():
    global LAN_SERVER
    if LAN_SERVER is not None:
        LAN_SERVER.shutdown()
        LAN_SERVER.server_close()
        LAN_SERVER = None
    LAN_SESSIONS.clear()


def set_lan(on, password=None):
    cfg = load_json(LAN, {})
    if password:
        if len(password) < 8:
            raise ValueError("short")
        salt = secrets.token_hex(16)
        cfg.update(salt=salt, hash=hash_password(password, salt))
        LAN_SESSIONS.clear()  # a new password signs every phone out
    if on and not cfg.get("hash"):
        raise ValueError("password")
    if on:
        start_lan()
    else:
        stop_lan()
    cfg["on"] = on
    save_json(LAN, cfg)
    return lan_state()


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=STATIC, **kw)

    def log_message(self, *a):
        pass

    def end_headers(self):
        # Static files change with updates; make the browser revalidate them.
        if not getattr(self, "_cache_set", False):
            self.send_header("Cache-Control", "no-cache")
        self._cache_set = False
        super().end_headers()

    def host_ok(self):
        host = (self.headers.get("Host") or "").rsplit(":", 1)[0]
        return host in (HOST, "localhost")

    readonly = False

    def send_json(self, obj, code=200):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def read_body(self):
        n = int(self.headers.get("Content-Length") or 0)
        if n > 5 * 1024 * 1024:
            raise ValueError("too large")
        return json.loads(self.rfile.read(n) or b"{}")

    def do_GET(self):
        if not self.host_ok():
            return self.send_json({"error": "forbidden"}, 403)
        route = urlparse(self.path).path
        if route == "/api/config":
            return self.send_json({"version": APP_VERSION, "readonly": self.readonly,
                                   "lan": None if self.readonly else lan_state()})
        if route == "/api/competitors":
            with COMP_LOCK:
                return self.send_json(load_json(COMP, {}))
        if route == "/api/studio":
            with STUDIO_LOCK:
                return self.send_json(load_json(STUDIO, {"imports": []}))
        if urlparse(self.path).path == "/api/data":
            with LOCK:
                return self.send_json(load())
        if urlparse(self.path).path == "/api/stats":
            with STATS_LOCK:
                st = load_stats()
            st["metaConfigured"] = bool(meta_config())
            return self.send_json(st)
        if urlparse(self.path).path == "/api/thumb":
            folder = (parse_qs(urlparse(self.path).query).get("dir") or [""])[0]
            norm = os.path.normcase(os.path.normpath(folder)) if folder else ""
            with LOCK:
                allowed = {os.path.normcase(os.path.normpath(i.get("folder") or ""))
                           for i in load().get("items", []) if i.get("folder")}
            img = find_thumb(os.path.normpath(folder)) if norm and norm in allowed else None
            if not img:
                self.send_response(404); self.end_headers(); return
            with open(img, "rb") as f:
                body = f.read()
            self.send_response(200)
            self.send_header("Content-Type", IMG_EXT[os.path.splitext(img)[1].lower()])
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Cache-Control", "max-age=300")
            self._cache_set = True
            self.end_headers()
            self.wfile.write(body)
            return
        return super().do_GET()

    def studio_import(self):
        n = int(self.headers.get("Content-Length") or 0)
        if not 0 < n <= MAX_CSV:
            return self.send_json({"error": "size"}, 400)
        raw = self.rfile.read(n)
        name = unquote((parse_qs(urlparse(self.path).query).get("name") or [""])[0])[:200]
        try:
            imp = parse_studio(raw, name)
        except StudioError as e:
            return self.send_json({"error": e.code, "columns": e.columns}, 400)
        with STUDIO_LOCK:
            d = load_json(STUDIO, {"imports": []})
            d["imports"] = [i for i in d["imports"] if not (i["from"] and (i["from"], i["to"]) == (imp["from"], imp["to"]))]
            d["imports"] = (d["imports"] + [imp])[-12:]
            save_json(STUDIO, d)
        return self.send_json(d)

    def do_POST(self):
        # Only accept requests from our own page.
        origin = self.headers.get("Origin", "")
        if origin and origin not in (f"http://{HOST}:{PORT}", f"http://localhost:{PORT}"):
            return self.send_json({"error": "forbidden"}, 403)
        if not self.host_ok():
            return self.send_json({"error": "forbidden"}, 403)
        path = urlparse(self.path).path
        if path == "/api/studio/import":
            return self.studio_import()
        try:
            body = self.read_body()
        except Exception:
            return self.send_json({"error": "bad body"}, 400)

        if path == "/api/data":
            if not isinstance(body.get("items"), list):
                return self.send_json({"error": "items missing"}, 400)
            with LOCK:
                save(body)
            return self.send_json({"ok": True})

        if path == "/api/open":
            target = os.path.normpath(str(body.get("path", "")).strip().strip('"'))
            if not target or not os.path.exists(target):
                return self.send_json({"ok": False, "error": "পাথ পাওয়া যায়নি"}, 404)
            if os.path.isfile(target) and body.get("play"):
                os.startfile(target)  # play in default video player
            elif os.path.isfile(target):
                # open Explorer with the video file selected
                subprocess.Popen(["explorer", "/select,", target])
            else:
                os.startfile(target)
            return self.send_json({"ok": True})

        if path == "/api/open-urls":
            # Open channel pages in the default browser (avoids pop-up blocking).
            urls = [u for u in body.get("urls", []) if isinstance(u, str)
                    and urlparse(u).scheme in ("http", "https")][:8]
            for u in urls:
                webbrowser.open_new_tab(u)
            return self.send_json({"ok": True, "opened": len(urls)})

        if path == "/api/stats/fetch":
            return self.send_json(fetch_all())

        if path == "/api/stats/manual":
            plat = body.get("platform")
            try:
                followers = int(body.get("followers"))
                date = dt.date.fromisoformat(body.get("date") or dt.date.today().isoformat()).isoformat()
            except (TypeError, ValueError):
                return self.send_json({"error": "bad number"}, 400)
            if plat not in ("youtube", "instagram", "facebook", "tiktok") or followers < 0:
                return self.send_json({"error": "bad platform"}, 400)
            with STATS_LOCK:
                st = load_stats()
                put_snapshot(st, plat, {"followers": followers}, "manual", date)
                save_stats(st)
            return self.send_json(st)

        if path == "/api/stats/delete":
            with STATS_LOCK:
                st = load_stats()
                st["snapshots"] = [s for s in st["snapshots"]
                                   if not (s["platform"] == body.get("platform") and s["date"] == body.get("date"))]
                save_stats(st)
            return self.send_json(st)

        if path == "/api/competitors/fetch":
            return self.send_json(fetch_competitors())

        if path == "/api/studio/delete":
            with STUDIO_LOCK:
                d = load_json(STUDIO, {"imports": []})
                d["imports"] = [i for i in d["imports"] if i["id"] != body.get("id")]
                save_json(STUDIO, d)
            return self.send_json(d)

        if path == "/api/notify/test":
            ok = toast("Content Journey", "নোটিফিকেশন ঠিকমতো কাজ করছে 🎉")
            return self.send_json({"ok": ok})

        if path == "/api/lan":
            try:
                return self.send_json(set_lan(bool(body.get("on")), body.get("password")))
            except ValueError as e:
                return self.send_json({"error": str(e)}, 400)
            except OSError as e:
                return self.send_json({"error": f"port: {e}"}, 500)

        if path == "/api/videos":
            return self.send_json({"videos": scan_videos(body.get("roots") or (load().get("settings") or {}).get("videoRoots") or DEFAULT_ROOTS)})

        if path == "/api/exists":
            paths = body.get("paths", [])
            return self.send_json({p: os.path.exists(os.path.normpath(p)) for p in paths if isinstance(p, str)})

        return self.send_json({"error": "not found"}, 404)


LAN_PAGE = """<!doctype html><html lang="bn"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Content Journey</title><link rel="icon" href="/favicon.png"><style>
body{margin:0;min-height:100vh;display:grid;place-items:center;background:#10151f;color:#ece9e1;font-family:system-ui,sans-serif}
form{width:min(320px,86vw);display:grid;gap:14px;text-align:center}img{width:84px;border-radius:20px;margin:auto}h1{font-size:20px;margin:0}
input,button{font:inherit;padding:13px 14px;border-radius:12px;border:1px solid #2b3446;background:#171c27;color:inherit}
button{background:#0f8b8d;border:0;font-weight:700}p{margin:0;color:#f07a68;min-height:1.3em;font-size:14px}</style>
<form method="post" action="/login"><img src="/favicon.png" alt=""><h1>Content Journey</h1>
<input type="password" name="password" placeholder="পাসওয়ার্ড" autocomplete="current-password" autofocus required>
<button>ঢুকুন</button><p>%s</p></form></html>"""


class LanHandler(Handler):
    """The phone view: same pages behind a password, read-only, private network only."""
    readonly = True
    timeout = 20

    def host_ok(self):
        try:
            return ipaddress.ip_address(self.client_address[0]).is_private
        except ValueError:
            return False

    def authed(self):
        m = re.search(r"(?:^|;\s*)cj_session=([\w-]+)", self.headers.get("Cookie") or "")
        return bool(m) and LAN_SESSIONS.get(m.group(1), 0) > time.time()

    def page(self, msg="", code=200):
        body = (LAN_PAGE.replace("%s", msg)).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        path = urlparse(self.path).path
        if not self.host_ok():
            return self.send_json({"error": "forbidden"}, 403)
        if path == "/favicon.png":
            return SimpleHTTPRequestHandler.do_GET(self)
        if not self.authed():
            return self.send_json({"error": "login"}, 401) if path.startswith("/api/") else self.page()
        return super().do_GET()

    def do_HEAD(self):
        self.send_json({"error": "forbidden"}, 403)

    def do_POST(self):
        ip = self.client_address[0]
        if not self.host_ok() or urlparse(self.path).path != "/login":
            return self.send_json({"error": "read-only"}, 403)
        n = int(self.headers.get("Content-Length") or 0)
        raw = self.rfile.read(n) if 0 < n <= 2048 else b""
        with LAN_LOCK:
            fails, until = LAN_FAILS.get(ip, (0, 0))
            if until > time.time():
                return self.page("অনেকবার ভুল হয়েছে, ৫ মিনিট পর চেষ্টা করুন", 429)
            password = (parse_qs(raw.decode("utf-8", "replace")).get("password") or [""])[0]
            if not check_password(password):
                fails += 1
                LAN_FAILS[ip] = (0, time.time() + 300) if fails >= 5 else (fails, 0)
                return self.page("পাসওয়ার্ড মেলেনি", 401)
            LAN_FAILS.pop(ip, None)
            token = secrets.token_urlsafe(32)
            LAN_SESSIONS[token] = time.time() + 30 * 86400
        self.send_response(303)
        self.send_header("Location", "/")
        self.send_header("Set-Cookie", f"cj_session={token}; HttpOnly; SameSite=Strict; Path=/; Max-Age={30 * 86400}")
        self.send_header("Content-Length", "0")
        self.end_headers()


def main():
    os.makedirs(DATA, exist_ok=True)
    backup()
    url = f"http://{HOST}:{PORT}/"
    try:
        # On Windows SO_REUSEADDR would let a second copy bind the same port.
        ThreadingHTTPServer.allow_reuse_address = False
        srv = ThreadingHTTPServer((HOST, PORT), Handler)
    except OSError:
        # Already running (e.g. shortcut clicked twice): just open the page.
        webbrowser.open(url)
        return
    threading.Thread(target=daily_fetch_loop, daemon=True).start()
    threading.Thread(target=notify_loop, daemon=True).start()
    try:
        if load_json(LAN, {}).get("on"):
            start_lan()
    except OSError as e:
        print(f"Phone view could not start: {e}")
    print(f"Content Journey চলছে: {url}  (বন্ধ করতে এই উইন্ডো বন্ধ করুন)")
    if "--no-browser" not in sys.argv:
        threading.Timer(0.6, lambda: webbrowser.open(url)).start()
    srv.serve_forever()


if __name__ == "__main__":
    main()
