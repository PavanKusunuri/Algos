"""Runs the site's Python judge (web/py/judge.py) over our own solutions, for scripts/validate.mjs.

Reads a JSON list of jobs on stdin, prints a JSON list of problems. A job with no "spec" (the
questions checked by JavaScript tests) only has to compile and define something.
"""
import json
import signal
import sys


class Slow(BaseException):
    pass


def alarm(_sig, _frame):
    raise Slow()


def main():
    source = open(sys.argv[1], encoding="utf-8").read()
    source = source.replace("\njson.dumps(judge(json.loads(PAYLOAD)))", "")
    judge = {}
    exec(compile(source, "judge.py", "exec"), judge)
    problems = []
    signal.signal(signal.SIGALRM, alarm)
    for job in json.load(sys.stdin):
        where = job["where"]
        signal.alarm(10)
        try:
            if job["spec"] is None:
                judge["load"](job["code"], [])
                continue
            result = judge["judge"](job)
            failed = [r for r in result["results"] if not r["passed"]]
            if job.get("mustFail"):
                if not result.get("fatal") and not failed:
                    problems.append(f"{where}: the empty Python starter passes")
                if result.get("fatal"):
                    problems.append(f"{where}: does not load: {result['fatal']}")
            elif result.get("fatal"):
                problems.append(f"{where}: Python: {result['fatal']}")
            elif failed:
                first = failed[0]
                problems.append(f"{where}: Python fails {first['input']!r}: expected {first['expected']}, got {first.get('actual')} {first.get('error', '')}")
        except Slow:
            problems.append(f"{where}: Python takes more than 10 seconds")
        except Exception as error:  # a broken job must not hide the others
            problems.append(f"{where}: Python: {type(error).__name__}: {error}")
        finally:
            signal.alarm(0)
    print(json.dumps(problems))


main()
