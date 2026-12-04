#!/usr/bin/env python3
"""PreToolUse hook: hard-deny access to _archive/ per AGENTS.md."""
import json
import re
import sys

ARCHIVE_PAT = re.compile(r'(?:^|[/"\'\s\\])_archive(?:/|[/"\'\s\\]|$)')


def main() -> None:
    try:
        payload = json.load(sys.stdin)
    except Exception:
        print(json.dumps({"decision": "allow"}))
        return

    tool_call = payload.get("toolCall") or {}
    args = tool_call.get("args") or {}
    text_blob = json.dumps(args, ensure_ascii=False)
    # Check Path, TargetFile, AbsolutePath, CommandLine, or any string value
    hit = bool(ARCHIVE_PAT.search(text_blob))
    if not hit:
        for v in args.values():
            if isinstance(v, str) and ARCHIVE_PAT.search(v):
                hit = True
                break

    if hit:
        print(
            json.dumps(
                {
                    "decision": "deny",
                    "reason": "AGENTS.md rule violation: _archive/ is historical legacy and must not be read or referenced.",
                },
                ensure_ascii=False,
            )
        )
    else:
        print(json.dumps({"decision": "allow"}))


if __name__ == "__main__":
    main()
