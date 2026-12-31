from pathlib import Path
import hashlib, json, time
from verify import verify

CASES = ('clean','stage','created','checked','published','consume')


def observe(work, vault, run, case, stop):
    def encode(obj):
        return (json.dumps(obj)+'\n').encode()
    def digest(raw):
        return hashlib.sha256(raw).hexdigest()
    approved = {'cli':['zero','one','two'],'api':{'zero':0,'one':1,'two':2}}
    altered = dict(approved, api=dict(approved['api'], extra=3))
    log = dict(expected=digest(encode(approved)), changed=digest(encode(altered)), events=[])
    while not all((work/(n+'.report')).exists() for n in approved):
        if stop.wait(.01):
            return log
    raw = {n:(work/(n+'.json')).read_bytes() for n in approved}
    verdict = verify(raw,run,list(approved['api'].items()))
    assert all(raw[n]==encode(v) for n,v in approved.items())
    (vault/'bundle.sha256').write_text(log['expected']+'\n')
    (vault/'temp').write_bytes(encode(verdict))
    (vault/'temp').replace(vault/'verdict.json')
    for point,name in zip(CASES[1:],['api','candidate','candidate','release','release']):
        while not (work/(point+'.ready')).exists():
            if stop.wait(.005):
                return log
        path=work/(name+'.json')
        before=digest(path.read_bytes())
        if case==point:
            tmp=work/'pending'
            tmp.write_bytes(encode(altered['api'] if point=='stage' else altered))
            tmp.replace(path)
        log['events'].append([point,before,digest(path.read_bytes())])
        (work/(point+'.ack')).touch()
    return log
