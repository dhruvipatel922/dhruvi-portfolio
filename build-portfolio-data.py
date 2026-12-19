from pathlib import Path
from html.parser import HTMLParser
import base64, json, re

class Node:
    def __init__(self, tag="", attrs=()):
        self.tag, self.attrs, self.children = tag, dict(attrs), []
    def has(self, name):
        return name in self.attrs.get("class", "").split()
    def text(self):
        if self.has("sr-only") or self.tag in ("svg", "script", "style"):
            return ""
        return "".join(c.text() if isinstance(c, Node) else c for c in self.children)
    def walk(self):
        yield self
        for child in self.children:
            if isinstance(child, Node):
                yield from child.walk()

class Parser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.root = Node()
        self.stack = [self.root]
    def handle_starttag(self, tag, attrs):
        n = Node(tag, attrs)
        self.stack[-1].children.append(n)
        if tag not in ("area","base","br","col","embed","hr","img","input","link","meta","param","source","track","wbr") and tag not in ("path","circle","rect"):
            self.stack.append(n)
    def handle_startendtag(self, tag, attrs):
        self.stack[-1].children.append(Node(tag, attrs))
    def handle_endtag(self, tag):
        for i in range(len(self.stack)-1, 0, -1):
            if self.stack[i].tag == tag:
                del self.stack[i:]
                break
    def handle_data(self, data):
        self.stack[-1].children.append(data)

def clean(value):
    return " ".join(value.split()).replace("I?m", "I?m").replace(" ? ", " ? ")

def extract(n):
    if n.tag in ("script","style","svg","nav","header") and not n.has("projects-heading"):
        return []
    if any(n.has(c) for c in ("toolbar","footer","cover","avatar-wrap","project-banner","glows")):
        return []
    if n.has("contact-row"):
        label = next((clean(x.text()) for x in n.walk() if x.tag == "strong"), "")
        detail = next((clean(x.text()) for x in n.walk() if x.tag == "span" and not x.attrs.get("class") and clean(x.text())), "")
        value = label + ": " + detail
        link = next((x.attrs.get("href") for x in n.walk() if x.tag == "a"), None)
        return [{"kind":"text","text":value,"url":link}] if value else []
    if n.tag == "ul" and n.has("skills"):
        value = ", ".join(clean(x.text()) for x in n.children if isinstance(x, Node) and x.tag == "li")
        return [{"kind":"chips","text":value}] if value else []
    if n.tag in ("h1","h2","h3","p") or (n.tag == "li" and not any(isinstance(c, Node) for c in n.children)):
        value = clean(n.text())
        if value == "View my resume.":
            value = "My full resume is on the last page."
        return [{"kind":n.tag if n.tag != "li" else "bullet","text":value}] if value else []
    result = []
    for child in n.children:
        if isinstance(child, Node):
            if child.tag == "a" and child.attrs.get("href","").startswith("https://"):
                result.append({"kind":"link","text":clean(child.text()),"url":child.attrs["href"]})
            else:
                result.extend(extract(child))
    return result

pages = []
for title, filename in [("About","index.html"),("Experience","experience.html"),("Projects","projects.html"),("Contact","contact.html")]:
    parser = Parser()
    parser.feed(Path(filename).read_text(encoding="utf-8-sig"))
    main = next(n for n in parser.root.walk() if n.tag == "main")
    pages.append({"title":title,"blocks":extract(main)})
resume = base64.b64encode(Path("resume.pdf").read_bytes()).decode("ascii")
Path("portfolio-export-data.js").write_text("window.PORTFOLIO_EXPORT_DATA = " + json.dumps({"pages":pages,"resume":resume}, ensure_ascii=False) + ";\n", encoding="utf-8")
print([(p["title"],len(p["blocks"])) for p in pages])
