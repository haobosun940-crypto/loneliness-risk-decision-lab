"""Fail closed on unreviewed inputs before publishing. No external services."""
from pathlib import Path
from hashlib import sha256
import csv,io,json,re,zipfile

ROOT=Path(__file__).resolve().parents[1]
def require(ok,reason):
    if not ok:
        raise ValueError(reason)

def check(name,data,depth=0):
    path=Path(name)
    require(not path.is_absolute() and ".." not in path.parts and not re.search(
        r"(?i)(\.sqlite|\.db\b|backup|\.bak|-wal|-shm|-journal|private-test|\.env|\.tar|\.7z|\.gz)",name),name)
    require(not data.startswith((b"SQLite format",bytes.fromhex("377f0682"),bytes.fromhex("377f0683"))),name)
    if zipfile.is_zipfile(io.BytesIO(data)):
        require(depth<=1 and (name=="outputs/loneliness_risk_research_package.zip" or path.suffix in (".docx",".xlsx",".pptx")),name)
        with zipfile.ZipFile(io.BytesIO(data)) as z:
            require(len(z.namelist())==len(set(z.namelist())),name)
            for part in z.infolist():
                require(not part.flag_bits&1 and part.external_attr>>28!=10,part.filename)
                require(not re.search("(?i)embeddings/|vbaProject|activeX/",part.filename),part.filename)
                check(part.filename,z.read(part),depth+1)
    elif path.suffix in (".csv",".html",".xml",".rels",".svg",".txt",".md",".js",".json",".do"):
        text=data.decode("utf-8-sig")
        require(not re.search(r"(?i)[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?<![\d.])1[3-9]\d[ -]?\d{4}[ -]?\d{4}(?!\d)|/Users/|-----BEGIN .*PRIVATE KEY|gh[pousr]_[a-z0-9]{20,}",text),name)

def main():
    manifest=json.loads((ROOT/"public-manifest.json").read_text())
    for folder in ("static","assets","data","outputs"):
        for p in (ROOT/folder).rglob("*"):
            key=p.relative_to(ROOT).as_posix()
            require(not p.is_symlink(),key)
            if p.is_file() and p.name!=".DS_Store":
                require(key in manifest,key)
    for n,h in manifest.items():
        p=ROOT/n
        require(p.resolve()==p and p.is_file(),n)
        b=p.read_bytes()
        require(sha256(b).hexdigest()==h,n)
        check(n,b)
    with (ROOT/"data/synthetic_participants.csv").open() as f:
        rows=list(csv.DictReader(f))
    require(len(rows)==420 and len({r["participant_id"] for r in rows})==420,"sample count")
    for r in rows:
        require(re.fullmatch(r"Sim-\d{5}",r["participant_id"]) and r["source_type"]=="synthetic_pilot"
                and r["region"]==r["created_at"]=="Withheld","unexpected profile")
    expected={n for n in manifest if n.startswith(("data/","outputs/")) and not n.endswith((".zip","publication_links.json"))}
    with zipfile.ZipFile(ROOT/"outputs/loneliness_risk_research_package.zip") as z:
        require(set(z.namelist())==expected and len(expected)==13,"unexpected download contents")
        for n in expected:
            require(sha256(z.read(n)).hexdigest()==manifest[n],n)
    print("Verified approved inputs, 420 simulated IDs, 13 downloads and nested documents.")

if __name__=="__main__":
    main()
