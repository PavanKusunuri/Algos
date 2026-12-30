# The Python twin of web/js/run/judge.js. Runs in the browser (Pyodide) and in python3 when
# scripts/validate.mjs checks our own solutions. Takes PAYLOAD (JSON) and evaluates to JSON.
#
# payload: {"spec": {...}, "code": "...", "reference": "...", "custom": [...], "n": 1}
import collections, copy, functools, heapq, itertools, json, math, bisect, random, re, string, sys, traceback, typing


class ListNode:
    def __init__(self, val=0, next=None):
        self.val, self.next = val, next


class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val, self.left, self.right = val, left, right


def to_list(values):
    dummy = tail = ListNode()
    for v in values:
        tail.next = tail = ListNode(v)
    return dummy.next


def from_list(head):
    out = []
    while head is not None:
        if len(out) > 10000:
            raise ValueError("This list never ends: its nodes form a cycle.")
        out.append(head.val)
        head = head.next
    return out


def to_tree(values):
    if not values or values[0] is None:
        return None
    root = TreeNode(values[0])
    queue, i = [root], 1
    for node in queue:
        if i >= len(values):
            break
        for side in ("left", "right"):
            v = values[i] if i < len(values) else None
            i += 1
            if v is not None:
                child = TreeNode(v)
                setattr(node, side, child)
                queue.append(child)
    return root


def from_tree(root):
    out, queue = [], [root]
    for node in queue:
        if len(out) > 10000:
            raise ValueError("This tree never ends: its nodes form a cycle.")
        out.append(node.val if node else None)
        if node:
            queue += [node.left, node.right]
    while out and out[-1] is None:
        out.pop()
    return out


IN = {"list": to_list, "tree": to_tree}
OUT = {"list": from_list, "tree": from_tree}


def plain(v):
    """A result as JSON would see it: tuples become lists, sets become sorted lists."""
    if isinstance(v, (list, tuple, collections.deque)):
        return [plain(x) for x in v]
    if isinstance(v, (set, frozenset)):
        return sorted((plain(x) for x in v), key=repr)
    if isinstance(v, dict):
        return {str(k): plain(x) for k, x in v.items()}
    return v


def show(v):
    try:
        return json.dumps(plain(v), separators=(",", ":"))
    except (TypeError, ValueError):
        return repr(v)


def same(a, b):
    a, b = plain(a), plain(b)
    if isinstance(a, bool) or isinstance(b, bool):
        return isinstance(a, bool) and isinstance(b, bool) and a == b
    if isinstance(a, list) or isinstance(b, list):
        return isinstance(a, list) and isinstance(b, list) and len(a) == len(b) and all(map(same, a, b))
    if isinstance(a, dict) or isinstance(b, dict):
        return isinstance(a, dict) and isinstance(b, dict) and a.keys() == b.keys() and all(same(a[k], b[k]) for k in a)
    return a == b


def ordered(v, inner=False):
    v = plain(v)
    if not isinstance(v, list):
        return v
    return sorted(show(sorted(x, key=show) if inner and isinstance(x, list) else x) for x in v)


# Questions where several answers are right: (result, arguments, one right answer) -> bool
def valid_96(out, args, best):
    s = args[0]
    return isinstance(out, str) and out in s and out == out[::-1] and len(out) == len(best)


def valid_134(out, args, best):
    s, opened, i = args[0], 0, 0
    for ch in out:
        opened += ch == "("
        opened -= ch == ")"
        if opened < 0:
            return False
    for ch in s:
        if i < len(out) and ch == out[i]:
            i += 1
        elif ch not in "()":
            return False
    return opened == 0 and i == len(out) and len(out) == len(best)


def valid_213(order, args, want):
    n, pre = args
    order = plain(order)
    if not isinstance(order, list) or len(order) != len(want) or len(set(order)) != len(order):
        return False
    return not order or (all(0 <= c < n for c in order) and all(order.index(b) < order.index(a) for a, b in pre))


def valid_222(out, args, want):
    words = args[0]
    letters = sorted(set("".join(words)))
    if want == "":
        return out == ""
    if sorted(out) != letters:
        return False

    def less(a, b):
        for x, y in zip(a, b):
            if x != y:
                return out.index(x) < out.index(y)
        return len(a) <= len(b)

    return all(less(words[i - 1], words[i]) for i in range(1, len(words)))


VALID = {96: valid_96, 134: valid_134, 213: valid_213, 222: valid_222}


def error_text(e):
    line = ""
    for frame in traceback.extract_tb(e.__traceback__)[::-1]:
        if frame.filename == "<answer>":
            line = f" (line {frame.lineno} of your code)"
            break
    return f"{type(e).__name__}: {e}{line}"


def load(source, names):
    scope = {
        "__name__": "answer", "ListNode": ListNode, "TreeNode": TreeNode, "to_list": to_list, "from_list": from_list,
        "to_tree": to_tree, "from_tree": from_tree,
    }
    for module in (collections, functools, heapq, itertools, math, bisect, random, re, string, typing):
        scope[module.__name__] = module
    for module, members in (
        (collections, ["Counter", "defaultdict", "deque", "OrderedDict"]), (functools, ["cache", "lru_cache", "cmp_to_key", "reduce"]),
        (heapq, ["heappush", "heappop", "heapify", "heapreplace", "heappushpop", "nlargest", "nsmallest"]),
        (bisect, ["bisect_left", "bisect_right", "insort"]), (typing, ["List", "Optional", "Dict", "Set", "Tuple"]),
        (math, ["inf", "gcd"]),
    ):
        for name in members:
            scope[name] = getattr(module, name)
    exec(compile(source, "<answer>", "exec"), scope)
    missing = [n for n in names if not callable(scope.get(n))]
    if missing:
        raise NameError(f"Define {' and '.join(missing)}.")
    return scope


def judge_case(spec, api, case, check):
    mode, types = spec["mode"], spec.get("in") or []

    def convert(x, i):
        x = copy.deepcopy(x)
        return IN[types[i]](x) if i < len(types) and types[i] else x

    def back(x):
        return OUT[spec["out"]](x) if spec.get("out") else x

    if mode == "class":
        name, ctor, ops = case
        result = {"input": f"{name}\n{spec['fn']}({', '.join(map(show, ctor))})", "expected": [], "actual": [], "passed": True}
        try:
            obj = api[spec["fn"]](*[convert(a, i) for i, a in enumerate(ctor)])
            for method, args, *want in ops:
                call = f"{method}({', '.join(map(show, args))})"
                result["input"] += f"\n.{call}"
                got = getattr(obj, method)(*copy.deepcopy(args))
                if not want:
                    continue
                result["expected"].append(f"{call} → {show(want[0])}")
                result["actual"].append(f"{call} → {show(got)}")
                if not same(got, want[0]):
                    result["passed"] = False
                    break
        except Exception as e:
            result["passed"], result["error"] = False, error_text(e)
        result["expected"], result["actual"] = "\n".join(result["expected"]), "\n".join(result["actual"])
        return result

    if mode == "pair":
        enc, dec = spec["fn"].split("+")
        x = case[0][0]
        base = {"input": f"{dec}({enc}({show(x)}))", "expected": show(x)}
        try:
            text = api[enc](convert(x, 0))
            if not isinstance(text, str):
                return {**base, "actual": f"{enc} returned {show(text)}", "passed": False, "error": f"{enc} must return a string."}
            got = back(api[dec](text))
            return {**base, "actual": show(got), "passed": same(got, x)}
        except Exception as e:
            return {**base, "actual": "", "passed": False, "error": error_text(e)}

    args, expected = case
    base = {"input": f"{spec['fn']}({', '.join(map(show, args))})", "expected": show(expected)}
    try:
        live = [convert(a, i) for i, a in enumerate(args)]
        returned = api[spec["fn"]](*live)
        if mode == "inplace":
            got = OUT[types[0]](live[0]) if types and types[0] else live[0]
        elif mode == "prefix":
            got = live[0][:returned] if isinstance(returned, int) and returned >= 0 else f"returned {show(returned)}, not a length"
        else:
            got = back(returned)
        if mode == "any":
            passed = same(ordered(got), ordered(expected))
        elif mode == "sets":
            passed = same(ordered(got, True), ordered(expected, True))
        elif mode == "valid":
            passed = bool(check and check(got, copy.deepcopy(args), expected))
            base["expected"] += " (or another valid answer)"
        else:
            passed = same(got, expected)
        return {**base, "actual": show(got), "passed": passed}
    except Exception as e:
        return {**base, "actual": "", "passed": False, "error": error_text(e)}


def judge(payload):
    spec, custom = payload["spec"], payload.get("custom")
    names = spec["fn"].split("+") if spec["mode"] == "pair" else [spec["fn"]]
    check = VALID.get(payload.get("n"))
    sys.setrecursionlimit(3000)
    try:
        api = load(payload["code"], names)
    except Exception as e:
        return {"results": [], "fatal": error_text(e)}
    cases = spec["cases"]
    if custom is not None:
        try:
            ref = load(payload["reference"], names)
        except Exception as e:
            return {"results": [], "fatal": f"Could not work out the expected answer: {error_text(e)}"}
        if spec["mode"] == "pair":
            cases = [[custom]]
        else:
            mode = "exact" if spec["mode"] == "valid" else spec["mode"]
            run = judge_case({**spec, "mode": mode}, ref, [custom, None], check)
            if run.get("error"):
                return {"results": [], "fatal": f"Our solution could not handle that input ({run['error']}). Check that it fits the problem."}
            cases = [[custom, json.loads(run["actual"])]]
    return {"results": [judge_case(spec, api, c, check) for c in cases]}


json.dumps(judge(json.loads(PAYLOAD)))
