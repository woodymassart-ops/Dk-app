"""Bundle the official French CC-BY-4.0 SRD and its Paladin annex at build time."""
from pathlib import Path
from urllib.request import urlopen, Request
from pypdf import PdfReader, PdfWriter
import re, unicodedata

out = Path(__file__).resolve().parent / "public" / "books"
out.mkdir(parents=True, exist_ok=True)
url = "https://media.dndbeyond.com/compendium-images/srd/5.2/FR_SRD_CC_v5.2.1.pdf"
target = out / "dnd.pdf"
with urlopen(Request(url, headers={"User-Agent": "Mordrim offline rulebook build"}), timeout=90) as response:
    data = response.read()
if not data.startswith(b"%PDF-"):
    raise RuntimeError("Official SRD download is not a PDF")
target.write_bytes(data)
reader = PdfReader(target)
def norm(s):
    return "".join(c for c in unicodedata.normalize("NFKD", s.lower()) if not unicodedata.combining(c))
texts = [norm(p.extract_text() or "") for p in reader.pages]
# Find the class's actual description rather than its entry in the contents.
starts = [i for i,t in enumerate(texts) if i > 5 and re.search(r"(?m)^\s*paladin\s*$", t) and ("niveau" in t or "aptitude" in t)]
if not starts:
    raise RuntimeError("Cannot locate Paladin class in French SRD")
start = starts[0]
ends = [i for i in range(start+1,min(start+18,len(texts))) if re.search(r"(?m)^\s*(rodeur|ranger)\s*$", texts[i])]
if not ends:
    raise RuntimeError("Cannot locate end of Paladin class")
end = ends[0]
writer = PdfWriter()
writer.add_page(reader.pages[0]) # Original license and attribution.
for i in range(start,end+1): # Keep boundary pages to avoid truncating shared columns.
    writer.add_page(reader.pages[i])
writer.add_metadata({"/Title":"Paladin — extrait du SRD 5.2.1","/Author":"Wizards of the Coast LLC","/Subject":"Extrait du document de référence 5.2.1, CC BY 4.0"})
with (out/"paladin.pdf").open("wb") as stream:
    writer.write(stream)
(out/"ATTRIBUTION.txt").write_text("This work includes material from the System Reference Document 5.2.1 by Wizards of the Coast LLC, available at https://www.dndbeyond.com/srd. Licensed under CC BY 4.0: https://creativecommons.org/licenses/by/4.0/. Paladin PDF: excerpt, with original license page preserved. Source: "+url+"\n", encoding="utf-8")
print(f"Bundled SRD: {len(reader.pages)} pages; Paladin: source pages {start+1}–{end+1}")
