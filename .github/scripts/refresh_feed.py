"""Snapshot the Substack RSS feed into research-feed.json (rss2json-compatible shape).

Substack often answers GitHub's servers with 403. When it does, read the same public feed
through rss2json, which the site already uses in the browser.
"""
import json
import os
import sys
import time
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from email.utils import parsedate_to_datetime
from datetime import timezone

RSS = "https://aeonnimbus.substack.com/feed"
RSS2JSON = "https://api.rss2json.com/v1/api.json?rss_url=" + urllib.parse.quote(RSS, safe="")
FEED_LIMIT = 20  # Substack lists at most this many posts
OUT = "research-feed.json"
NS = {
    "content": "http://purl.org/rss/1.0/modules/content/",
    "dc": "http://purl.org/dc/elements/1.1/",
}


def text(el, path):
    found = el.find(path, NS)
    return (found.text or "").strip() if found is not None else ""


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "aeonnimbus feed snapshot"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read()


def from_substack():
    ch = ET.fromstring(get(RSS)).find("channel")
    items = []
    for it in ch.findall("item"):
        raw_date = text(it, "pubDate")
        try:
            pub = parsedate_to_datetime(raw_date).astimezone(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")
        except (TypeError, ValueError):
            pub = raw_date
        enc = it.find("enclosure")
        items.append({
            "title": text(it, "title"),
            "pubDate": pub,
            "link": text(it, "link"),
            "guid": text(it, "guid"),
            "author": text(it, "dc:creator"),
            "thumbnail": "",
            "description": text(it, "description"),
            "content": text(it, "content:encoded"),
            "enclosure": dict(enc.attrib) if enc is not None else {},
            "categories": [c.text for c in it.findall("category") if c.text],
        })
    feed = {
        "url": RSS,
        "title": text(ch, "title"),
        "link": text(ch, "link"),
        "author": text(ch, "dc:creator") or "Aeon Nimbus Research",
        "description": text(ch, "description"),
        "image": text(ch, "image/url"),
    }
    return feed, items


def from_rss2json():
    d = json.loads(get(RSS2JSON))
    if d.get("status") != "ok":
        raise ValueError(d.get("message") or "rss2json returned no feed")
    items = d.get("items") or []
    if any(not i.get("link", "").startswith("https://aeonnimbus.substack.com/") or not i.get("title") for i in items):
        raise ValueError("rss2json returned items that are not ours")
    return None, items


def merge(old, new, direct):
    """New items win. Posts older than the new list stay, unless the list is the whole archive."""
    if direct:
        fresh = new
    else:  # same post: keep our copy, so the two sources do not take turns rewriting it
        have = {i["link"]: i for i in old}
        fresh = [have[i["link"]] if have.get(i["link"], {}).get("title") == i["title"] else i for i in new]
    if direct and len(new) < FEED_LIMIT:
        return fresh
    links, oldest = {i["link"] for i in new}, min(i["pubDate"] for i in new)
    return fresh + [i for i in old if i["link"] not in links and i["pubDate"] <= oldest]


def main():
    old = {"feed": {}, "items": []}
    if os.path.exists(OUT):
        with open(OUT, encoding="utf-8") as f:
            old = json.load(f)

    for name, source, wait in (("substack", from_substack, 0), ("rss2json", from_rss2json, 0), ("rss2json", from_rss2json, 20)):
        if os.environ.get("FEED_SOURCE") == "rss2json" and name == "substack":
            continue
        time.sleep(wait)
        try:
            feed, new = source()
            if new:
                break
            print(f"{name}: no items")
        except Exception as e:  # any failure means: try the next source
            print(f"{name}: {type(e).__name__}: {e}")
    else:
        sys.exit("No source returned the feed; keeping the existing snapshot.")

    items = merge(old["items"], new, name == "substack")
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump({"status": "ok", "feed": feed or old["feed"], "items": items}, f)
    print(f"{name}: {len(new)} read, {len(items)} kept; newest: {items[0]['pubDate']} {items[0]['title']}")


if __name__ == "__main__":
    main()
