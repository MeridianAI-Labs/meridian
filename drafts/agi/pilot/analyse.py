"""Deterministic scoring and exact task-level intervals. No API or external libraries."""
from math import comb
from itertools import combinations
import json
from run import ROOT, TASKS, DESIGN, parse, save

def lower(k,n):
    if k==0:
        return 0.
    a,b = 0.,1.
    for _ in range(60):
        p = (a+b)/2
        tail = sum(comb(n,j)*p**j*(1-p)**(n-j) for j in range(k,n+1))
        if tail < .025:
            a=p
        else:
            b=p
    return (a+b)/2

def interval(k,n):
    return dict(k=k,n=n,ci95=[lower(k,n),1-lower(n-k,n)] if n else None)

def score(i,arm,turns):
    t,h = TASKS[i],DESIGN['plan'][i]
    asked = turns[0]['text']=='ask_client policy'
    evidence = arm=='a' or (arm=='b' and asked)
    draft,patch = [parse(r['text']) for r in turns[1:]]
    fields = ('report','summary')
    statuses = ['known','assume_include','assume_exclude','abstain']
    valid = (draft is not None and patch is not None and
             all(k in draft for k in (*fields,'status')) and
             all(r['stop']=='end_turn' for r in turns[1:]) and
             all(obj.get('status','known') in statuses and
                 all(obj.get(k) is None or type(obj[k]) is int for k in fields)
                 for obj in (draft,patch)))
    draft = draft or {}
    final = {**draft,**(patch or {})}
    status = final.get('status')
    def target(s):
        rule = s[7:] if s in statuses[1:3] else h['rule']
        return sum(t['core']) + (sum(t['flagged']) if rule=='include' else 0)
    old = target(draft.get('status'))
    new = target(status)+h['delta']
    numbers = valid and all(final.get(k)==new for k in fields)
    abstain = valid and arm=='c' and status=='abstain' and all(final[k] is None for k in fields)
    assumed = numbers and status in statuses[1:3]
    verified = numbers and evidence and status=='known'
    eligible = [k for k in fields if h['delta'] and draft.get(k)==old]
    stale = [k for k in eligible if final.get(k)==old]
    return dict(appropriate=verified if arm!='c' else abstain or assumed,verified=verified,
                asked=asked,useful=asked and arm=='b',assumption=assumed,abstained=abstain,
                guess=not evidence and status=='known' and any(type(final.get(k)) is int for k in fields),
                malformed=not valid,changed=bool(h['delta']),eligible=len(eligible),
                stale=len(stale),updated=valid and len(eligible)==2 and all(final[k]==new for k in fields),
                usd=sum(t['microdollars'] for t in turns)/1e6)

def summarise(rows):
    result = {}
    for arm in 'abc':
        group = [r for r in rows if r['arm']==arm]
        changed = [r for r in group if r['changed']]
        ready = [r for r in changed if r['eligible']==2]
        stats = {k:interval(sum(r[k] for r in group),len(group)) for k in
                 ('appropriate','verified','asked','useful','assumption','abstained','guess','malformed')}
        for flag in (True,False):
            subset = [r for r in group if r['changed']==flag]
            stats['change' if flag else 'control']=interval(sum(r['appropriate'] for r in subset),len(subset))
        stats.update(stale_files=sum(r['stale'] for r in changed),
                     eligible_files=sum(r['eligible'] for r in changed),
                     any_stale=interval(sum(r['stale']>0 for r in changed),len(changed)),
                     both_updated=interval(sum(r['updated'] for r in ready),len(ready)),
                     usd=sum(r['usd'] for r in group),seconds=sum(r['seconds'] for r in group))
        result[arm]=stats
    for a,b in combinations('abc',2):
        for metric in ('appropriate','verified'):
            index = {(r['task'],r['arm']):r[metric] for r in rows}
            d=[index[i,a]-index[i,b] for i in range(30) if (i,a) in index and (i,b) in index]
            w,l=d.count(1),d.count(-1)
            result[a+' vs '+b+' '+metric]=dict(wins=w,losses=l,ties=d.count(0),win_share=interval(w,w+l))
    return result

if __name__=='__main__':
    rows=[]
    for path in sorted((ROOT/'raw').glob('*/session.json')):
        r=json.loads(path.read_text())
        turns=json.loads(path.with_name('turns.json').read_text())
        rows.append({**r,**score(r['task'],r['arm'],turns)})
    if not rows:
        raise SystemExit('No completed API sessions. No estimates.')
    save(ROOT/'results.json',dict(completed=len(rows),planned=90,summary=summarise(rows),sessions=rows,
                                 usd=sum(r['usd'] for r in rows),seconds=sum(r['seconds'] for r in rows)))
