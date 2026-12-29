"""Check the generated site without fetching external URLs."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
from xml.etree import ElementTree
import sys

root = Path(sys.argv[1])

class Page(HTMLParser):
    def __init__(self, file):
        super().__init__()
        self.file = file
        self.base = base
        self.ids = set()
        self.headings = 0
        self.in_link = False
        self.feed_links = []
        self.feed(file.read_text())
        self.close()
        assert self.headings == 1, f'{file}: expected one h1'
        assert 'theme' in self.ids and 'main' in self.ids, file

    def handle_endtag(self, tag):
        if tag == 'a':
            self.in_link = False

    def handle_starttag(self, tag, pairs):
        if tag == 'a':
            assert not self.in_link, f'{self.file}: nested link'
            self.in_link = True
        attrs = dict(pairs)
        if tag == 'body':
            assert attrs['data-base'] == base
        if tag == 'h1':
            self.headings += 1
        if 'id' in attrs:
            assert attrs['id'] not in self.ids, (self.file, attrs['id'])
            self.ids.add(attrs['id'])
        if tag == 'img':
            assert 'alt' in attrs, self.file
        for key in ('href', 'src'):
            if key not in attrs:
                continue
            link = urlsplit(attrs[key])
            if link.scheme or link.netloc or not link.path:
                continue
            folder = root if link.path.startswith('/') else self.file.parent
            if link.path.startswith('/'):
                assert link.path.startswith(self.base), (self.file, link.path, self.base)
            target = (folder / link.path.removeprefix(self.base)).resolve()
            assert target.is_relative_to(root.resolve()), target
            if target.is_dir():
                target /= 'index.html'
            assert target.is_file(), (self.file, link.path)
            if tag == 'a' and target.name == 'index.html' and target.parent != root.resolve():
                self.feed_links.append(link.path)

feed = ElementTree.parse(root / 'feed.xml')
base = urlsplit(feed.findtext('channel/link')).path
pages = list(root.rglob('*.html'))
home = Page(root / 'index.html')
for page in pages:
    if page.parent != root:
        Page(page)
links = [urlsplit(node.text).path for node in feed.findall('channel/item/link')]
assert len(home.feed_links) == len(pages)-1
if root.name == 'out':
    assert links == home.feed_links, 'Production feed must match the index'
ElementTree.parse(root / 'sitemap.xml')
print(f'{root}: {len(pages)} pages, {len(links)} RSS entries, links and assets OK')
