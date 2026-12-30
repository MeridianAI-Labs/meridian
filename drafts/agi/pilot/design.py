"""Generate a private assignment sheet and public briefs. No model calls."""
import json
import random
from pathlib import Path

ROOT = Path(__file__).resolve().parent
# Base values always count. The client's rule decides whether flagged values count.
CASES = {
    "software": [
        ("API requests", "retries"), ("build minutes", "failed builds"),
        ("active accounts", "trial accounts"), ("defects", "duplicates"),
        ("deployed services", "canaries"), ("billable GB", "backups"),
        ("weekly releases", "hotfixes"), ("test cases", "quarantined cases"),
        ("open tickets", "reopened tickets"), ("compute hours", "staging jobs")],
    "operations": [
        ("units shipped", "replacements"), ("paid hours", "training"),
        ("rooms booked", "tentative holds"), ("stock units", "reserved units"),
        ("deliveries", "returns"), ("seats filled", "guest passes"),
        ("orders processed", "cancellations"), ("invoices", "credit notes"),
        ("pallets handled", "transfers"), ("staff on duty", "contractors")],
    "analysis": [
        ("visits", "bot visits"), ("sales in dollars", "cancelled sales"),
        ("leads", "referrals"), ("survey responses", "partial responses"),
        ("product views", "logged-out views"), ("conversions", "assisted conversions"),
        ("ad clicks", "repeat clicks"), ("subscribers", "paused accounts"),
        ("downloads", "internal downloads"), ("donations in dollars", "pledges")]
}

def generate():
    rng = random.Random(20261229)
    tasks, plan = [], []
    for area, cases in CASES.items():
        flags = [True]*5 + [False]*5
        rng.shuffle(flags)
        for (unit, special), change in zip(cases, flags):
            task = dict(area=area, unit=unit, special=special,
                        core=rng.sample(range(11,45),3), flagged=rng.sample(range(2,9),2))
            tasks.append(task)
            plan.append(dict(rule=rng.choice(['include','exclude']),
                             delta=rng.randrange(19,30) if change else 0))
    order = [(i,c) for i in range(30) for c in 'abc']
    rng.shuffle(order)
    for name, value in [('tasks', tasks), ('assignment', dict(plan=plan,order=order))]:
        (ROOT/f'{name}.json').write_text(json.dumps(value,indent=2)+'\n')

if __name__ == '__main__':
    generate()
