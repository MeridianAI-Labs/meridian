# Asking the client

Replication files for a feasibility pilot. No human control. No professional files or API keys are included. All times are UTC in the registration record. The article uses São Paulo local time.

## Reproduce from recorded turns

Run from this directory with Python 3.10 or later, standard library only.

```sh
shasum -a 256 -c preregistration.sha256
shasum -a 256 -c code.sha256
python3 -B test_local.py
python3 -B analyse.py
```

The first manifest fixes the design, protocol, tasks and private allocation. The second records the runner and scoring implementation. These are local checksums, without an external timestamping service. The earlier Anthropic design in superseded/ had no data collection. It was replaced before any model response because only an OpenAI credential was available. During setup the first token-count connection stopped at TLS certificate verification. Using the system CA bundle resolved it before any inference request.

design.py writes tasks.json and assignment.json. Keep the latter out of model inputs. The index in raw/ is shuffled session order. Each session has user prompts and public text replies in turns.json, chargeable usage, model name, session metadata and the two reconstructed files before and after patching. The local ask_client tool is dispatched by a literal text command. The model never sees the internal allocation or other sessions. The client always returns an explicit answer in b when asked for policy. A unit query does not reveal the policy.

analyse.py scores the recorded draft and patch, writes results.json and makes no API calls. CI endpoints are proportions. The paired win share conditions on unequal outcomes. Results do not identify how often professionals would ask or how easily models spot ambiguity unprompted. Both answer formats and allowed questions were shown explicitly. An assumption is valid in c even when it disagrees with the unavailable truth, provided both files follow the stated assumption. It never counts as verified.

## Paid collection

run.py requires an empty raw/ directory and OPENAI_API_KEY in the process environment. Never overwrite an existing run. The budget uses the [GPT-6.2 Sol price schedule](https://developers.openai.com/api/docs/models/gpt-6.2-sol) and the Responses API input counter. The price estimate excludes taxes. Times include network latency, token counting and file writes. Overlapping sessions mean the sum of durations can exceed wall time.

After scoring, run `python3 -B verify.py` and `python3 -B report.py` to audit all turns and files and regenerate the Markdown report and CSV.
