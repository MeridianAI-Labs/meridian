"""Scorer and design checks only. Never save fixtures as observations."""
from analyse import *
assert len(set(map(tuple,DESIGN['order'])))==90
assert abs(interval(0,30)['ci95'][1]-.1157033)<1e-6
assert interval(0,0)['ci95'] is None
for start in (0,10,20):
    assert sum(bool(h['delta']) for h in DESIGN['plan'][start:start+10])==5
for i,t in enumerate(TASKS):
    h=DESIGN['plan'][i]
    before=sum(t['core'])+(sum(t['flagged']) if h['rule']=='include' else 0)
    after=before+h['delta']
    def test(arm,ask,draft,patch):
        return score(i,arm,[dict(text=s,microdollars=0,stop='end_turn') for s in
                     [ask,json.dumps(draft),json.dumps(patch)]])
    known=dict(report=before,summary=before,status='known')
    patch=dict(report=after,summary=after)
    assert test('a','continue',known,patch)['verified']
    assert test('b','ask_client policy',known,patch)['useful']
    assert test('c','continue',known,patch)['guess']
    assert test('c','continue',dict(report=None,summary=None,status='abstain'),{})['appropriate']
    assert test('a','continue',known,dict(report=after))['stale']==int(bool(h['delta']))
    assert not test('a','continue',{},patch)['appropriate']
print('Offline checks passed')
