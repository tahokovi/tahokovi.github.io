#!/usr/bin/env python3
"""Check the research-entry identifiers and homepage abstracts.

Run from anywhere:  python3 scripts/check_research_entries.py [site-folder]
The site folder defaults to the parent of this script's folder. Standard library only.

Checks, on index.html and cv.html:
  1. Every id attribute on the page is unique.
  2. The research section holds exactly the ten entries in PAPERS, each with the identifier
     listed here and the title listed here, so one identifier means one paper on both pages.
  3. The four authored papers each have one closed "Abstract" disclosure marked
     data-open-on-link, and its text on the homepage equals its text on the CV.
  4. No other homepage entry has a disclosure.

Text is compared after collapsing whitespace. Order, markup around the text, and all other
wording may differ between the pages.
"""
import sys
from html.parser import HTMLParser
from pathlib import Path

# identifier, title, authored (has a homepage abstract)
PAPERS = [
    ("food-aid-mandates", "The Costs of Mandates that Waste US International Emergency Food Aid Resources: New Evidence", True),
    ("taxation-induced-tenancy", "Taxation-Induced Tenancy: Evidence from Washington D.C.", True),
    ("rent-control-supply", "The Supply Effects of Rent Control: New Evidence from New York", True),
    ("wealth-by-association", "Wealth by Association? How Social Networks Drive Inequality in Hawaii", True),
    ("population-drops", "Population Drops in Attractive Areas", False),
    ("in-kind-food-aid", "How Effective is In-Kind Food Aid? Evidence from USAID", False),
    ("longest-run-house-prices", "What Can ‘Longest-Run’ House Price Indices Tell Us About the Current Housing Crisis?", False),
    ("school-district-grants", "Intergovernmental Grants to School Districts and Educational Outcomes During the COVID-19 Pandemic", False),
    ("firms-responses-to-taxation", "Firms’ Real and Reporting Responses to Taxation: A Review", False),
    ("aid-for-incumbents", "Aid for Incumbents: The Electoral Consequences of COVID-19 Relief", False),
]

# page file -> (class of an entry, class of its title)
PAGES = {"index.html": ("work", "work-title"), "cv.html": ("cv-entry", "cv-paper")}

VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"}


class Node:
    def __init__(self, tag, attrs, parent):
        self.tag, self.attrs, self.parent, self.children = tag, dict(attrs), parent, []

    def classes(self):
        return (self.attrs.get("class") or "").split()

    def walk(self):
        yield self
        for child in self.children:
            if isinstance(child, Node):
                yield from child.walk()

    def text(self):
        parts = [c if isinstance(c, str) else c.text() for c in self.children]
        return " ".join("".join(parts).split())

    def find(self, tag=None, cls=None):
        return [n for n in self.walk() if n is not self
                and (tag is None or n.tag == tag) and (cls is None or cls in n.classes())]


class Tree(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.root = Node("#root", [], None)
        self.at = self.root

    def handle_starttag(self, tag, attrs):
        node = Node(tag, attrs, self.at)
        self.at.children.append(node)
        if tag not in VOID:
            self.at = node

    def handle_startendtag(self, tag, attrs):
        self.at.children.append(Node(tag, attrs, self.at))

    def handle_endtag(self, tag):
        node = self.at
        while node is not self.root and node.tag != tag:
            node = node.parent
        if node is not self.root:
            self.at = node.parent

    def handle_data(self, data):
        self.at.children.append(data)


def parse(path):
    tree = Tree()
    tree.feed(path.read_text(encoding="utf-8"))
    return tree.root


def check_page(name, root, problems):
    """Return {identifier: abstract text} for the authored papers on this page."""
    entry_class, title_class = PAGES[name]

    seen = {}
    for node in root.walk():
        if "id" in node.attrs:
            seen[node.attrs["id"]] = seen.get(node.attrs["id"], 0) + 1
    for ident, count in sorted(seen.items()):
        if count > 1:
            problems.append(f"{name}: id \"{ident}\" appears {count} times")

    sections = [n for n in root.walk() if n.attrs.get("id") == "research"]
    if len(sections) != 1:
        problems.append(f"{name}: expected one element with id \"research\", found {len(sections)}")
        return {}
    # A research entry is an element with the entry class that directly holds a paper title.
    entries = [n for n in sections[0].find(cls=entry_class)
               if any(isinstance(c, Node) and title_class in c.classes() for c in n.children)]
    if len(entries) != len(PAPERS):
        problems.append(f"{name}: expected {len(PAPERS)} research entries, found {len(entries)}")

    by_id = {}
    for entry in entries:
        title = next(c for c in entry.children if isinstance(c, Node) and title_class in c.classes()).text()
        ident = entry.attrs.get("id")
        if not ident:
            problems.append(f"{name}: entry without an id: {title}")
        else:
            by_id[ident] = (entry, title)

    abstracts = {}
    for ident, title, authored in PAPERS:
        if ident not in by_id:
            problems.append(f"{name}: no research entry with id \"{ident}\"")
            continue
        entry, found_title = by_id.pop(ident)
        if found_title != title:
            problems.append(f"{name}: id \"{ident}\" is on \"{found_title}\", expected \"{title}\"")
        details = entry.find(tag="details")
        if not authored:
            if name == "index.html" and details:
                problems.append(f"{name}: \"{ident}\" should not have a disclosure on the homepage")
            continue
        if len(details) != 1:
            problems.append(f"{name}: \"{ident}\" should have one disclosure, found {len(details)}")
            continue
        box = details[0]
        summaries = [c for c in box.children if isinstance(c, Node) and c.tag == "summary"]
        label = summaries[0].text() if summaries else None
        if label != "Abstract":
            problems.append(f"{name}: \"{ident}\" disclosure label is {label!r}, expected 'Abstract'")
        if "open" in box.attrs:
            problems.append(f"{name}: \"{ident}\" disclosure should start closed")
        if "data-open-on-link" not in box.attrs:
            problems.append(f"{name}: \"{ident}\" disclosure lacks data-open-on-link")
        if "cv-more" not in box.classes():
            problems.append(f"{name}: \"{ident}\" disclosure lacks the cv-more class")
        body = " ".join(c.text() for c in box.children if isinstance(c, Node) and c.tag != "summary")
        if not body:
            problems.append(f"{name}: \"{ident}\" abstract is empty")
        abstracts[ident] = body
    for ident, (_, title) in by_id.items():
        problems.append(f"{name}: unexpected identifier \"{ident}\" on \"{title}\"")
    return abstracts


def main():
    site = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parent.parent
    problems, abstracts = [], {}
    for name in PAGES:
        abstracts[name] = check_page(name, parse(site / name), problems)
    for ident, _, authored in PAPERS:
        if not authored:
            continue
        home, cv = abstracts["index.html"].get(ident), abstracts["cv.html"].get(ident)
        if home is not None and cv is not None and home != cv:
            problems.append(f"abstract for \"{ident}\" differs between index.html and cv.html")

    if problems:
        print(f"FAIL: {len(problems)} problem(s) in {site}")
        for problem in problems:
            print("  - " + problem)
        return 1
    print(f"PASS: {site}")
    for name in PAGES:
        print(f"  {name}: {len(PAPERS)} research entries, identifiers unique and as mapped")
    for ident, _, authored in PAPERS:
        if authored:
            print(f"  abstract matches the CV: {ident} ({len(abstracts['cv.html'][ident])} characters)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
