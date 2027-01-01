# -*- coding: utf-8 -*-
"""Собирает docs/tracker/tasks.js из docs/learning-plan.md.

Запуск из корня репо:  python docs/tracker/build-tasks.py
Данные лежат в tasks.js (window.TRACKER_PLAN = ...), чтобы страница работала и по file://.
Правки статусов в трекере живут в localStorage браузера, этот файл — только исходный план.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PLAN = ROOT / "docs" / "learning-plan.md"
OUT = ROOT / "docs" / "tracker" / "tasks.js"

# Ручные правки реального состояния поверх снимка плана.
# День 5: сделано по факту (см. docs/progress.md), в плане он ещё «не начат».
TASK_OVERRIDES = {
    5: [False, True, True, False, False],
}
DAY_STATUS_OVERRIDES = {
    5: "в работе",
}

HEAD_DAY = re.compile(r"^### День (\d+)\.\s*(.+?)\s*—\s*(.+?)\s*$")
HEAD_SPRINT = re.compile(r"^## Спринт (\d+)\s*$")
THEORY_LINK = re.compile(r"^-\s*\[(.+)\]\((.+)\)\s*$")
TASK = re.compile(r"^-\s*\[([ xX])\]\s*(.+)$")
ITEM = re.compile(r"^-\s+(.+)$")
SCORE_PATTERNS = [
    re.compile(r"средн\w*[^0-9]{0,12}(\d+(?:[.,]\d+)?)\s*/\s*10"),
    re.compile(r"Мини-собес[^0-9]{0,12}(\d+(?:[.,]\d+)?)\s*/\s*10"),
    re.compile(r"среднее\s+(\d+(?:[.,]\d+)?)"),
]


def extract_score(notes):
    for pat in SCORE_PATTERNS:
        m = pat.search(notes)
        if m:
            return float(m.group(1).replace(",", "."))
    return None


def parse_plan(text):
    sprints = []
    days = []
    sprint = None
    day = None
    section = None
    desc_lines = []

    def flush_day():
        nonlocal day, desc_lines
        if not day:
            return
        desc = " ".join(x.strip() for x in desc_lines if x.strip()).strip()
        kind = ""
        m = re.match(r"^\*([^*]+)\*\.?\s*(.*)$", desc)
        if m:
            kind, desc = m.group(1), m.group(2).strip()
        day["kind"] = kind
        day["summary"] = desc
        day["score"] = extract_score(day["notes"])
        day["status"] = DAY_STATUS_OVERRIDES.get(day["n"], day["status"])
        if day["n"] in TASK_OVERRIDES:
            flags = TASK_OVERRIDES[day["n"]]
            for i, task in enumerate(day["tasks"]):
                if i < len(flags):
                    task["done"] = flags[i]
        days.append(day)
        day = None
        desc_lines = []

    for raw in text.splitlines():
        line = raw.rstrip()

        m = HEAD_SPRINT.match(line)
        if m:
            flush_day()
            sprint = {"id": int(m.group(1)), "title": f"Спринт {m.group(1)}", "days": []}
            sprints.append(sprint)
            section = None
            continue

        m = HEAD_DAY.match(line)
        if m:
            flush_day()
            n = int(m.group(1))
            day = {
                "n": n,
                "title": m.group(2).strip(),
                "status": m.group(3).strip(),
                "sprint": sprint["id"] if sprint else 0,
                "kind": "",
                "summary": "",
                "tasks": [],
                "questions": [],
                "theory": [],
                "notes": "",
                "score": None,
            }
            if sprint:
                sprint["days"].append(n)
            section = "desc"
            desc_lines = []
            continue

        if day is None:
            continue

        if line.strip() in ("Задачи:", "Вопросы к собеседованию:", "Теория:", "Заметки:"):
            section = line.strip().rstrip(":")
            continue

        if line.strip() == "":
            if section == "desc":
                desc_lines.append("")
            continue

        if section == "desc":
            desc_lines.append(line)
        elif section == "Задачи":
            mt = TASK.match(line)
            if mt:
                day["tasks"].append({"text": mt.group(2).strip(), "done": mt.group(1).lower() == "x"})
            elif line.lstrip().startswith(("-", "1.", "2.", "3.")):
                # подзадачи/нумерация внутри задачи — приклеить к предыдущей
                if day["tasks"]:
                    day["tasks"][-1]["text"] += " " + line.strip().lstrip("-").strip()
        elif section == "Вопросы к собеседованию":
            mi = ITEM.match(line)
            if mi:
                day["questions"].append(mi.group(1).strip())
        elif section == "Теория":
            mt = THEORY_LINK.match(line)
            if mt:
                day["theory"].append({"title": mt.group(1).strip(), "url": mt.group(2).strip()})
            else:
                mi = ITEM.match(line)
                if mi:
                    day["theory"].append({"title": mi.group(1).strip(), "url": ""})
        elif section == "Заметки":
            if line.lstrip().startswith(">"):
                s = line.lstrip()[1:]
                day["notes"] += (s[1:] if s.startswith(" ") else s) + "\n"

    flush_day()

    for d in days:
        d["notes"] = d["notes"].strip()
    # дни, не попавшие в спринт (на всякий случай)
    return {
        "source": "docs/learning-plan.md",
        "generated": "build-tasks.py",
        "start": "2026-10-20",
        "sprintCount": len(sprints),
        "dayCount": len(days),
        "sprints": sprints,
        "days": days,
    }


def main():
    if not PLAN.exists():
        print("нет файла", PLAN, file=sys.stderr)
        return 1
    text = PLAN.read_text(encoding="utf-8")
    data = parse_plan(text)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    payload = json.dumps(data, ensure_ascii=False, indent=1)
    OUT.write_text(
        "// Сгенерировано build-tasks.py из docs/learning-plan.md. Руками не править.\n"
        "// Правки прогресса живут в localStorage браузера (трекер), план — в learning-plan.md.\n"
        "window.TRACKER_PLAN = " + payload + ";\n",
        encoding="utf-8",
    )
    tasks = sum(len(d["tasks"]) for d in data["days"])
    done = sum(1 for d in data["days"] for t in d["tasks"] if t["done"])
    scores = [d["score"] for d in data["days"] if d["score"]]
    print("дней:", data["dayCount"], "спринтов:", data["sprintCount"])
    print("задач:", tasks, "отмечено в плане:", done)
    print("оценок мини-собес:", len(scores), scores)
    print("записано:", OUT)
    for d in data["days"][:7]:
        print(d["n"], d["status"], "| задач:", len(d["tasks"]), "| вопросы:", len(d["questions"]),
              "| теория:", len(d["theory"]), "| заметки:", len(d["notes"]), "| score:", d["score"])
    return 0


if __name__ == "__main__":
    sys.exit(main())
