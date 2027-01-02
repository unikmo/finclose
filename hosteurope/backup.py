#!/usr/bin/python3
"""Finbuks cold recovery copy. No credentials or decrypted rows in logs."""
import sqlite3, hashlib, json, pathlib, tempfile, shutil, os, time, stat
from contextlib import closing
Path=pathlib.Path
def digest(path):
    with path.open('rb') as f:
        return hashlib.file_digest(f,'sha256').hexdigest()
def eligible(name, now, hold):
    import re
    return not hold and bool(re.fullmatch(r'fb-[0-9]{10}\.sqlite',name)) and int(name[3:13])+30*86400 <= now
def run():
    os.umask(0o077)
    source=Path('/var/lib/finbuks/application.sqlite')
    root=Path('/var/backups/finbuks')
    if root.is_symlink() or root.stat().st_uid or root.stat().st_mode&0o077: raise RuntimeError('unsafe archive directory')
    if not stat.S_ISREG(source.lstat().st_mode) or source.stat().st_mode&0o077: raise RuntimeError('unsafe source')
    now=int(time.time())
    dest=root/f'fb-{now}.sqlite'
    with tempfile.TemporaryDirectory(dir=root) as tmp:
        snapshot=Path(tmp)/'backup'
        restore=Path(tmp)/'restore'
        with closing(sqlite3.connect(source.as_uri()+'?mode=ro',uri=True)) as db, closing(sqlite3.connect(snapshot)) as out:
            db.backup(out)
        sha=digest(snapshot)
        shutil.copyfile(snapshot,restore)
        if digest(restore)!=sha: raise RuntimeError('restore checksum mismatch')
        with closing(sqlite3.connect(restore.as_uri()+'?mode=ro',uri=True)) as db:
            if db.execute('PRAGMA integrity_check').fetchall()!=[('ok',)] or db.execute('select count(*) from identity').fetchone()!=(1,): raise RuntimeError('restore failed')
            count=db.execute('select count(*) from records').fetchone()[0]
        os.link(snapshot,dest)
        dest.with_suffix('.sha256').write_text(sha+'\n')
    # Any legal hold or pending export freezes snapshot rotation globally.
    policy=Path('/etc/finbuks/retention-controls.json')
    hold=True
    if policy.exists() and policy.lstat().st_uid==0 and stat.S_ISREG(policy.lstat().st_mode) and not policy.stat().st_mode&0o022:
        data=json.loads(policy.read_text())
        hold=not (data.get('version')==1 and data.get('holds')==[] and data.get('pendingExports')==[] and data.get('rotationDays')==30)
    removed=0
    for file in root.iterdir():
        if not eligible(file.name,now,hold): continue
        receipt=file.with_suffix('.sha256')
        if not all(p.is_file() and not p.is_symlink() and p.stat().st_uid==0 and p.stat().st_nlink==1 for p in [file,receipt]):continue
        if digest(file)!=receipt.read_text().strip(): raise RuntimeError('archive mismatch')
        file.unlink()
        receipt.unlink()
        removed+=1
    print(json.dumps(dict(snapshot=dest.name,checksum=sha,integrity='ok',records=count,removed=removed,rotationHeld=hold)))
if __name__=='__main__':run()
