"""Audit all delivered files, recorded costs and the paired assignment after collection."""
from run import ROOT, TASKS, DESIGN, MODEL, brief, ask_client, update, parse
import json
from collections import Counter

def read(path):
    return json.loads(path.read_text())

counts = Counter()
total = 0
for n,(i,c) in enumerate(DESIGN['order']):
    base=ROOT/'raw'/f'{n:03}'
    session=read(base/'session.json')
    assert (session['task'],session['arm'])==(i,c)
    turns=read(base/'turns.json')
    assert len(turns)==3
    policy=DESIGN['plan'][i]['rule']
    delta=DESIGN['plan'][i]['delta']
    assert turns[0]['prompt']==brief(TASKS[i],policy,c)
    assert turns[1]['prompt']==ask_client(turns[0]['text'],TASKS[i],policy,c)+' Turn 2: draft both files.'
    assert turns[2]['prompt']==update(delta)
    counts[c, bool(delta)]+=1
    for turn in turns:
        assert turn['model'].startswith(MODEL)
        u=turn['usage']
        assert u['input_tokens']<=750 and u['output_tokens']<=200
        cached=u.get('input_tokens_details',{}).get('cached_tokens',0)
        cost=2*(u['input_tokens']-cached)+0.1*cached+10*u['output_tokens']
        assert abs(cost-turn['microdollars'])<.001
        total+=cost
    current={}
    for folder,turn in zip(('draft','final'),turns[1:]):
        current.update(parse(turn['text']) or {})
        for key in ('report','summary'):
            expected={key:current[key]} if key in current else {}
            assert read(base/folder/(key+'.json'))==expected
assert len(counts)==6 and all(n==15 for n in counts.values())
assert total<=1_000_000
assert abs(read(ROOT/'results.json')['usd']-total/1e6)<1e-8
print('90 sessions, 270 replies, 360 reconstructed files. USD',total/1e6)
