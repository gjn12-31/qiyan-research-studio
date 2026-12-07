"""Bundle the local ResearchLaunch interface into a single offline HTML file."""
import base64
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DESTINATION = ROOT / "offline" / "启研_科研工作台.html"


def main():
    page = (ROOT / "index.html").read_text()
    page = re.sub(r'<link rel="stylesheet" href="([\w.-]+)">',
                  lambda m: '<style>\n' + (ROOT / m[1]).read_text() + '\n</style>', page)
    atlas = base64.b64encode((ROOT / "instruments-atlas.webp").read_bytes()).decode()
    page = page.replace('url("instruments-atlas.webp")', f'url("data:image/webp;base64,{atlas}")')
    scripts = re.findall(r'<script defer src="([\w.-]+)"></script>', page)
    page = re.sub(r'<script defer src="[\w.-]+"></script>', '', page)
    code = '\n'.join((ROOT / script).read_text() for script in scripts)
    telescope = base64.b64encode((ROOT / "telescope.webp").read_bytes()).decode()
    code = code.replace('href="telescope.webp"', f'href="data:image/webp;base64,{telescope}"')
    DESTINATION.parent.mkdir(exist_ok=True)
    DESTINATION.write_text(page.replace('</body>', '<script>\n' + code + '\n</script></body>'))


if __name__ == "__main__":
    main()
