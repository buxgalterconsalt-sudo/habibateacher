#!/usr/bin/env python3
"""Append answer-keyed Grammar Pro tests from printed pages 220-341."""

import json
import re
import sys
from pathlib import Path

from pypdf import PdfReader


ROOT = Path(__file__).resolve().parents[1]
BANK = ROOT / "seed-data" / "grammarpro-duel-358.json"
BOOK_TOPICS = [
    "ANIMALS", "BATHROOM", "CLOTHES", "DINING ROOM", "ENVIRONMENT",
    "FAMILY RELATIONSHIPS", "FOOD", "HEALTH", "JOBS", "LIVING ROOM",
    "MUSIC AND THEATER", "SPORTS", "TRANSPORT", "WEATHER",
]


def clean(value):
    return re.sub(r"\s+", " ", value.replace("\ufffd", "'")).strip()


def is_section_header(line):
    return bool(re.search(
        r"(?:book\s*2\s*[- ]?\s*part|classified topics|elementary vocabulary|"
        r"test\s*[- ]?\s*\d+|synonyms|antonyms|the logic list|wordpower|"
        r"classified phrasal verbs|phrasal verbs)", line, re.I
    ))


def printed_page(reader, number):
    return reader.pages[number + 5].extract_text() or ""


def key_blocks(reader):
    # Printed answer keys begin at page 402 (PDF physical page 408).
    text = "\n".join((page.extract_text() or "") for page in reader.pages[407:])
    headers = list(re.finditer(r"(?m)^([^\n]*?\(Page\s+(\d+)\)[^\n]*)$", text, re.I))
    blocks = {}
    for index, match in enumerate(headers):
        page = int(match.group(2))
        end = headers[index + 1].start() if index + 1 < len(headers) else len(text)
        body = text[match.end():end]
        # Repair two text-layer glitches in the source key: 11-D1 2-C means 11-D, 12-C.
        body = re.sub(r"\b(\d+)-([A-E])([0-9])\s+([0-9])-([A-E])\b", r"\1-\2 \3\4-\5", body, flags=re.I)
        body = re.sub(r"(?<=\d)-{2,}(?=[A-E])", "-", body, flags=re.I)
        answers = {int(number): letter.upper() for number, letter in re.findall(r"\b(\d+)\s*-?\s*([A-E])\b", body, re.I)}
        blocks.setdefault(page, []).append((match.group(1).strip(), answers, body))
    return blocks


def exact_key(blocks, page, label_fragment):
    for label, answers, _ in blocks.get(page, []):
        if label_fragment.casefold() in label.casefold():
            return answers
    raise ValueError(f"Javob kaliti topilmadi: {label_fragment}, {page}-bet")


def topic_keys(blocks):
    for label, _, body in blocks.get(228, []):
        if "classified topics" not in label.casefold():
            continue
        lines = body.splitlines()
        current = None
        found = {}
        for line in lines:
            normalized = re.sub(r"[^A-Z]", "", line.upper())
            matched = next((name for name in BOOK_TOPICS if normalized == re.sub(r"[^A-Z]", "", name)), None)
            if matched:
                current = matched
                found[current] = {}
                continue
            if current:
                for number, letter in re.findall(r"\b(\d+)\s*-?\s*([A-E])\b", line, re.I):
                    found[current][int(number)] = letter.upper()
        if len(found) == len(BOOK_TOPICS):
            return found
    raise ValueError("Classified topics javob kalitlari topilmadi")


def parse_pages(reader, start, end, answers, title, test_id, stop_after_reset=False, prompt_default=""):
    result = []
    current = None
    expected = 1
    done = False

    def finish():
        nonlocal current
        if current is None:
            return
        number = current["number"]
        options = [clean(" ".join(option)) for option in current["options"]]
        correct = answers.get(number)
        if len(options) < 3 or len(options) > 5 or any(not option for option in options):
            raise ValueError(f"{title}, savol {number}: {len(options)} ta variant aniqlandi")
        if not correct or "ABCDE".index(correct) >= len(options):
            raise ValueError(f"{title}, savol {number}: javobi yoki javob varianti noto'g'ri")
        question = clean(" ".join(current["prompt"])) or prompt_default
        if not question:
            raise ValueError(f"{title}, savol {number}: savol matni bo'sh")
        result.append({
            "q": question,
            "options": options,
            "answer": correct,
            "passage": "",
            "sourcePage": current["page"],
            "test": test_id,
            "number": number,
            "testTitle": title,
        })
        current = None

    for page_number in range(start, end + 1):
        for raw in printed_page(reader, page_number).splitlines():
            raw = raw.strip()
            if not raw or raw == str(page_number):
                continue
            chunks = [chunk for chunk in re.split(r"(?=(?:[A-E]\)\s|[a-e]\.\s))", raw) if chunk.strip()]
            for line in chunks:
                line = line.strip()
                question_match = re.match(r"^(\d+)\.?\s*(.*)$", line)
                option_match = re.match(r"^([A-E])[\).]\s*(.*)$", line, re.I)
                if question_match:
                    number = int(question_match.group(1))
                    if current and number == current["number"] + 1:
                        finish()
                        expected = number
                    elif current and number == 1 and current["number"] == max(answers):
                        finish()
                        done = True
                        break
                    if current is None and number == expected and number in answers:
                        current = {"number": number, "page": page_number, "prompt": [question_match.group(2)], "options": []}
                    elif current is not None:
                        (current["options"][-1] if current["options"] else current["prompt"]).append(line)
                    continue
                if current is None:
                    continue
                if is_section_header(line):
                    continue
                if option_match:
                    if len(current["options"]) < 5:
                        current["options"].append([option_match.group(2)] if option_match.group(2) else [])
                    elif current["options"]:
                        current["options"][-1].append(line)
                    else:
                        current["prompt"].append(line)
                elif current["options"]:
                    current["options"][-1].append(line)
                else:
                    current["prompt"].append(line)
            if done:
                break
        if done:
            break
    finish()
    actual = {item["number"] for item in result}
    missing = sorted(set(answers) - actual)
    if missing:
        raise ValueError(f"{title}: matnda topilmagan savol raqamlari: {missing[:12]}")
    return result


def parse_classified_topics(reader, keys):
    result = []
    collected = []
    current = None
    topic_index = 0
    for page_number in range(228, 233):
        for raw in printed_page(reader, page_number).splitlines():
            line = raw.strip()
            if not line or line == str(page_number):
                continue
            qmatch = re.match(r"^(\d+)\.?\s*(.*)$", line)
            if qmatch and int(qmatch.group(1)) == 1 and current and len(current["numbers"]) == 15:
                collected.append(current)
                current = None
                topic_index += 1
            if qmatch and int(qmatch.group(1)) == 1 and current is None and topic_index < len(BOOK_TOPICS):
                current = {"title": BOOK_TOPICS[topic_index].title(), "id": 2201 + topic_index,
                    "lines": [], "numbers": set()}
            if current:
                if is_section_header(line):
                    continue
                current["lines"].append((page_number, line))
                if qmatch:
                    current["numbers"].add(int(qmatch.group(1)))
    if current:
        collected.append(current)
    if len(collected) != len(BOOK_TOPICS):
        raise ValueError(f"Classified topics bo'limlari {len(collected)}/{len(BOOK_TOPICS)} ta aniqlandi")
    for section in collected:
        result.extend(parse_pages_from_lines(section["lines"], keys[section["title"].upper()],
            section["title"], section["id"], 228))
    return result


def parse_pages_from_lines(lines, answers, title, test_id, fallback_page):
    result = []
    current = None
    expected = 1

    def finish():
        nonlocal current
        if current is None:
            return
        options = [clean(" ".join(option)) for option in current["options"]]
        number = current["number"]
        correct = answers.get(number)
        if len(options) != 4 or not correct or "ABCDE".index(correct) >= len(options):
            raise ValueError(f"{title}, savol {number}: variant/javob mos kelmadi ({len(options)} variant)")
        result.append({"q": clean(" ".join(current["prompt"])), "options": options, "answer": correct,
            "passage": "", "sourcePage": current["page"], "test": test_id, "number": number, "testTitle": title})
        current = None

    for page_number, raw in lines:
        chunks = [chunk for chunk in re.split(r"(?=(?:[A-E]\)\s|[a-e]\.\s))", raw.strip()) if chunk.strip()]
        for line in chunks:
            qmatch = re.match(r"^(\d+)\.?\s+(.*)$", line.strip())
            omatch = re.match(r"^([A-E])[\).]\s*(.*)$", line.strip(), re.I)
            if qmatch and int(qmatch.group(1)) == expected and expected in answers:
                if current:
                    finish()
                current = {"number": expected, "page": page_number or fallback_page, "prompt": [qmatch.group(2)], "options": []}
                expected += 1
            elif current and omatch:
                if len(current["options"]) < 4:
                    current["options"].append([omatch.group(2)])
                elif current["options"]:
                    current["options"][-1].append(line)
                else:
                    current["prompt"].append(line)
            elif current and current["options"]:
                if not is_section_header(line):
                    current["options"][-1].append(line)
            elif current:
                if not is_section_header(line):
                    current["prompt"].append(line)
    finish()
    if {item["number"] for item in result} != set(answers):
        raise ValueError(f"{title}: manba savollari soni javob kalitiga teng emas")
    return result


def main():
    if len(sys.argv) != 2:
        raise SystemExit("Usage: python scripts/extend-grammarpro-duel.py <GrammarPro.pdf>")
    reader = PdfReader(sys.argv[1], strict=False)
    blocks = key_blocks(reader)
    additions = []

    for test_number, start in enumerate((220, 222, 224, 226), 1):
        answers = exact_key(blocks, start, f"vocabulary test {test_number}")
        additions.extend(parse_pages(reader, start, start + 3, answers,
            f"Elementary vocabulary Test {test_number}", 220 + test_number))
    topic_answers = topic_keys(blocks)
    additions.extend(parse_classified_topics(reader, topic_answers))

    for start, end, label, test_id in [
        (233, 235, "Synonyms", 233), (236, 238, "Antonyms", 236), (239, 240, "The logic List", 239),
    ]:
        additions.extend(parse_pages(reader, start, end, exact_key(blocks, start, label), label, test_id,
            prompt_default="Choose the option that does not belong in the group." if start == 239 else ""))

    additions.extend(parse_pages(reader, 287, 291, exact_key(blocks, 287, "Classified Phrasal Verbs"), "Classified Phrasal Verbs", 287))
    for start, end, label, test_id in [
        (292, 294, "Test 1", 292), (294, 296, "Test 2", 294), (297, 299, "Test 3", 297), (299, 302, "Test 4", 299),
    ]:
        additions.extend(parse_pages(reader, start, end, exact_key(blocks, start, label), f"Book 2 Part C {label}", test_id, stop_after_reset=start in (292, 297)))
    for page in range(303, 328):
        title = f"TEST {page - 302}"
        additions.extend(parse_pages(reader, page, page, exact_key(blocks, page, title), f"Book 2 Part D {title}", page))
    additions.extend(parse_pages(reader, 328, 341, exact_key(blocks, 328, "WORDPOWER"), "Wordpower", 328))

    bank = json.loads(BANK.read_text(encoding="utf-8"))
    added_titles = {f"Elementary vocabulary Test {number}" for number in range(1, 5)}
    added_titles.update(name.title() for name in BOOK_TOPICS)
    added_titles.update({"Synonyms", "Antonyms", "The logic List", "Classified Phrasal Verbs", "Wordpower"})
    added_titles.update(f"Book 2 Part C Test {number}" for number in range(1, 5))
    added_titles.update(f"Book 2 Part D TEST {number}" for number in range(1, 26))
    bank["questions"] = [q for q in bank["questions"] if q.get("testTitle") not in added_titles]
    base_count = len(bank["questions"])
    if bank["questions"] and not all("sourcePage" in q for q in bank["questions"]):
        raise ValueError("Eski duel bankida sourcePage yo'q; xavfsiz qo'shish to'xtatildi")
    bank["questions"].extend(additions)
    bank["source"] = "Grammar Pro, printed pages 220-240, 287-341, and 358-401"
    BANK.write_text(json.dumps(bank, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Qo'shildi: {len(additions)} savol; avvalgi bank: {base_count}; jami: {len(bank['questions'])}")
    for title in dict.fromkeys(q["testTitle"] for q in additions):
        print(f"{title}: {sum(q['testTitle'] == title for q in additions)}")


if __name__ == "__main__":
    main()
