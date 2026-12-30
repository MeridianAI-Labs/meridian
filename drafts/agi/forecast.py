"""Run with Python 3.10+, no packages. All rates are fractions internally."""
import csv
from math import log, exp, ceil
from pathlib import Path
from statistics import mean, median

def month(date):
    y, m = map(int, date[:7].split('-'))
    return (y-2025)*12 + m-10

def label(t):
    year, m = divmod(9+ceil(t), 12)
    return f'{2025+year}-{m+1:02}'

def frontier(rows):
    return [max(float(r['percent']) for r in rows if month(r['created']) <= t)/100
            for t in range(15)]

identity = lambda p: p
links = {
    'linear': (identity, identity),
    'failure': (lambda p: -log(1-p), lambda z: 1-exp(-z)),
    'logistic': (lambda p: log(p/(1-p)), lambda z: 1/(1+exp(-z))),
    'Gompertz': (lambda p: -log(-log(p)), lambda z: exp(-exp(-z))),
}

def fit(values, name):
    transform, inverse = links[name]
    y = list(map(transform, values))
    mid = (len(y)-1)/2
    slope = sum((i-mid)*v for i,v in enumerate(y))/sum((i-mid)**2 for i in range(len(y)))
    return slope, mean(y)-mid*slope

def predict(values, name, h):
    if name == 'flat':
        return values[-1]
    slope, intercept = fit(values, name)
    return min(1, max(values[-1], links[name][1](links[name][0](values[-1])+slope*h)))

def crossing(values, name, target=.8):
    slope, intercept = fit(values, name)
    return len(series)-1+(links[name][0](target)-links[name][0](values[-1]))/slope

def errors(name,h):
    return [100*(predict(series[:i], name, h)-series[i+h-1])
            for i in range(6,len(series)-h+1)]

with Path(__file__).with_name('rli.csv').open() as f:
    rows = list(csv.DictReader(f))
assert all(r['created'] <= '2026-12-29' for r in rows)
series = frontier(rows)
assert len(rows)==27 and series[-1]==.5292
print('Monthly records', [round(p*100,2) for p in series])
for name in ['flat', *links]:
    print(name, 'MAE 1/3/6 months', [round(mean(map(abs,errors(name,h))),2) for h in (1,3,6)])
    print('3m errors', [round(e,2) for e in errors(name,3)])
    if name!='flat':
        print('fit',fit(series,name),'80%',label(crossing(series,name)),
              'June/Dec 2027', [round(100*predict(series,name,h),2) for h in (6,12)])
        print('6/9/12/15 months', [label(crossing(series[-n:],name)) for n in (6,9,12,15)])
        print('remove one system', sorted(set(label(crossing(frontier(rows[:i]+rows[i+1:]),name)) for i in range(len(rows)))))

def ensemble(values,h):
    return median(predict(values,name,h) for name in links)

for h in (1,3,6):
    e=[100*(ensemble(series[:i],h)-series[i+h-1]) for i in range(6,len(series)-h+1)]
    print(h,mean(map(abs,e)),e)
for n in (6,9,12,15):
    print(n,next(label(14+h) for h in range(60) if ensemble(series[-n:],h)>=.8))
print([round(100*ensemble(series,h),2) for h in range(1,14)])
for start in (4/11,2/11):
    print(start,[(name,label(14+(f(.8)-f(start))/fit(series,name)[0])) for name,(f,g) in links.items()])

def transfer(p, target):
    def score(h):
        return median(min(1,g(f(p)+fit(series,name)[0]*h)) for name,(f,g) in links.items())
    return next(label(14+h) for h in range(100) if score(h)>=target)

print('9/11 conditional',[(n,transfer(n/11,9/11)) for n in (2,3,4,5)])
def unanchored(h):
    return median(min(1,max(series[-1],g(a+b*(14+h))))
                  for name,(_,g) in links.items() for b,a in [fit(series,name)])
print('free intercept',next(label(14+h) for h in range(100) if unanchored(h)>=.8))
print('jackknife',sorted(set(next(label(14+h) for h in range(60) if ensemble(frontier(rows[:i]+rows[i+1:]),h)>=.8) for i in range(len(rows)))))
for name,(f,g) in links.items():
    print('9 of 11',name,label(14+(f(9/11)-f(4/11))/fit(series,name)[0]))

# Editorial scenarios, not a fitted distribution of AGI dates.
anchor = month(transfer(4/11, 9/11))
span = len(series) - 1
for periods in (1, 2, 4):
    print('AGI timing sensitivity', periods, 'historical spans:', label(anchor + periods*span))

# Refresh the static article figure with python3 forecast.py --chart
if __name__ == '__main__':
    import sys
    if '--chart' in sys.argv:
        import json
        curves = {'Median': [ensemble(series,h) for h in range(24)]}
        for name in links:
            curves[name] = [predict(series,name,h) for h in range(24)]
        data = {'Observed': series, **curves}
        chart = {name: [round(100*p, 2) for p in values] for name,values in data.items()}
        Path(__file__).with_name('chart.json').write_text(json.dumps(chart, indent=2)+'\n')

# Previous two-endpoint benchmark for December 2027, retained for comparison.
elapsed = len(series) - 1
decay = log((1-series[0])/(1-series[-1]))/elapsed
print('Earlier December 2027 forecast', f'{1-(1-series[-1])*exp(-12*decay):.2%}')
without_opus = frontier([r for r in rows if r['system'] != 'Claude Opus 5.6'])
print('Without Opus 5.6', next(label(elapsed+h) for h in range(60)
                               if ensemble(without_opus,h) >= .8))


def bias_svg():
    """One panel per origin with six months of subsequent observations."""
    import calendar
    panels = []
    for i in range(6, len(series)-6+1):
        actual = series[i-1:i+6]
        predicted = [ensemble(series[:i], h) for h in range(7)]
        first, last = [calendar.month_abbr[int(label(t)[5:])] for t in (i-1, i+5)]
        gap = 100*(actual[-1]-predicted[-1])
        assert gap > 0
        panels.append(f'<g transform="translate(0,{52+132*(i-6)})">')
        panels.append(f'<text x="0" y="17" font-weight="600">{first}–{last}</text>'
                      f'<text class="red" x="0" y="39">−{gap:.2f} pp</text>')
        for tick in (0, .2, .4, .6):
            y = 105-160*tick
            panels.append(f'<path stroke="currentColor" opacity=".18" d="M92 {y}h156"/>')
        for values, kind in [(actual,'Observed'), (predicted,'Forecast')]:
            pts = ' '.join(f'{92+26*j},{105-160*v:.3f}' for j,v in enumerate(values))
            y = 105-160*values[-1]
            style = 'class="red" stroke-dasharray="5 4"' if kind=='Forecast' else ''
            panels.append(f'<g {style}><polyline points="{pts}" stroke="currentColor" '
                          f'fill="none" stroke-width="2.6"/><circle cx="248" cy="{y}" r="3"/>'
                          f'<text x="258" y="{y+5}">{kind} {100*values[-1]:.2f}%</text></g>')
        panels.append('</g>')
    return """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 390 576" role="img" aria-labelledby="bias-title bias-desc">
<title id="bias-title">All four six-month forecasts fell short</title>
<desc id="bias-desc">Remote Labor Index, 2026. Monthly median forecasts trail the observed records at all four endpoints by 13.82 to 46.93 percentage points.</desc>
<style>
svg{color:#22201d;fill:currentColor;font:15px "Hanken Grotesk",Arial,sans-serif;font-variant-numeric:tabular-nums}
.red{color:#b3261c;fill:currentColor}
@media(prefers-color-scheme:dark){svg{color:#f2ebde}.red{color:#ff6758}}
</style>
<text x="0" y="21" font-size="19" font-weight="600">All four six-month forecasts fell short</text>
<text x="0" y="44">Remote Labor Index · 2026 · Percentage points (pp)</text>
""" + '\n'.join(panels) + '\n</svg>\n'


if __name__ == '__main__' and '--bias-chart' in sys.argv:
    Path(__file__).with_name('bias.svg').write_text(bias_svg())
