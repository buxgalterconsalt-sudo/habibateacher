#!/usr/bin/env python3
"""Build the duel-only question bank from Grammar Pro's printed page 358 onward."""

import json
import re
import sys
from pathlib import Path

from pypdf import PdfReader


TESTS = [
    (1, "Reading Comprehension", 343, 5),
    (2, "Paragraph Completion", 359, 5),
    (3, "Paragraph Summarizing", 365, 5),
    (4, "Appropriate Questions", 368, 5),
    (5, "Appropriate Answers", 373, 5),
    (6, "Making up a story", 377, 5),
    (7, "Dialogue Completion", 381, 5),
    (8, "Proverbs", 388, 5),
    (9, "Idioms", 391, 3),
    (10, "Slang", 398, 3),
]


def normalized(text):
    return re.sub(r"\s+", " ", text.replace("\ufffd", "'")).strip()


def answer_keys(reader):
    keys = {}
    heading = re.compile(r"Test\s+(\d+)\s*:\s*([^\(]+)\(Page\s+(\d+)\)", re.I)
    answer = re.compile(r"\b(\d+)\s*[-.]\s*([A-E])\b", re.I)
    for page in reader.pages[435:437]:
        text = page.extract_text() or ""
        matches = list(heading.finditer(text))
        for index, match in enumerate(matches):
            test_no = int(match.group(1))
            body_end = matches[index + 1].start() if index + 1 < len(matches) else len(text)
            body = text[match.end():body_end]
            keys[test_no] = {int(n): letter.upper() for n, letter in answer.findall(body)}
    return keys


def parse_test_pages(reader, test_no, start_printed_page, end_printed_page, key):
    option_count = TESTS[test_no - 1][3]
    result = []
    current = None
    shared_passage = []
    passage_used = False
    expected_number = 196 if test_no == 1 else 1

    def finish():
        nonlocal current, passage_used
        if current is None:
            return
        next_passage = []
        tail_lines = current.get("tail_lines", [])
        if tail_lines:
            if len(tail_lines) >= 2:
                next_passage = tail_lines
            else:
                current["options"][-1].extend(tail_lines)
        prompt = normalized(" ".join(current["prompt"]))
        options = [normalized(" ".join(items)) for items in current["options"]]
        if len(options) != option_count or any(not item for item in options):
            raise ValueError(
                f"Test {test_no}, savol {current['number']}: "
                f"{len(options)}/{option_count} ta variant aniqlandi"
            )
        correct = key.get(current["number"])
        if correct not in "ABCDE"[:option_count]:
            raise ValueError(f"Test {test_no}, savol {current['number']}: javob kalitida topilmadi")
        passage = normalized(" ".join(shared_passage))
        # Section instructions belong in neither the question nor its reading passage.
        if passage.lower() in {
            "complete the following paragraphs.",
            "find the appropriate questions for the following answers.",
            "find the appropriate answers for the following questions.",
            "choose the appropriate answers for the following questions.",
            "select the sentence which gives a summary of the passage.",
            "complete the following dialogues.",
            "choose the correct proverb.",
            "choose the right order to make up a story.",
            "choose the correct answer.",
        }:
            passage = ""
        result.append({
            "q": prompt,
            "options": options,
            "answer": correct,
            "passage": passage,
            "sourcePage": current["page"],
            "test": test_no,
            "number": current["number"],
        })
        current = None
        if next_passage:
            shared_passage[:] = next_passage
            passage_used = False
        else:
            passage_used = True

    for physical_page in range(start_printed_page + 6, end_printed_page + 7):
        page = reader.pages[physical_page - 1]
        text = page.extract_text() or ""
        printed_page = physical_page - 6
        for raw in text.splitlines():
            chunks = re.split(r"(?<=\S)\s+(?=[A-E]\)\s)", raw.strip())
            for line in chunks:
                line = line.strip()
                if not line:
                    if current is not None and len(current["options"]) == option_count:
                        current["post_option_gap"] = True
                    continue
                if line == str(printed_page):
                    continue
                qmatch = re.match(r"^(\d+)\.?\s+(.*)$", line)
                omatch = re.match(r"^([A-E]\))\s*(.*)$", line, re.I)
                actual_question_header = qmatch and (
                    test_no != 6 or re.match(r"^(?:1\.|I\.)\s*", qmatch.group(2), re.I)
                )
                is_next_question = actual_question_header and int(qmatch.group(1)) == expected_number + (1 if current else 0)
                is_first_question = actual_question_header and current is None and int(qmatch.group(1)) == expected_number
                if is_next_question or is_first_question:
                    if current is not None:
                        finish()
                        expected_number += 1
                    current = {
                        "number": int(qmatch.group(1)),
                        "page": printed_page,
                        "prompt": [qmatch.group(2)] if qmatch.group(2) else [],
                        "options": [],
                        "option_index": -1,
                        "post_option_gap": False,
                        "tail_lines": [],
                    }
                    continue
                if current is None:
                    if printed_page >= 358:
                        if passage_used:
                            shared_passage.clear()
                            passage_used = False
                        shared_passage.append(line)
                    continue
                if omatch:
                    letter = omatch.group(1)[0].upper()
                    expected = "ABCDE"[:option_count]
                    if len(current["options"]) < option_count and letter == expected[len(current["options"])]:
                        current["options"].append([omatch.group(2)] if omatch.group(2) else [])
                        current["option_index"] = len(current["options"]) - 1
                    else:
                        # A wrapped passage or question may contain a line beginning with a letter.
                        if current["options"]:
                            current["options"][current["option_index"]].append(line)
                        else:
                            current["prompt"].append(line)
                    continue
                if current["options"]:
                    if len(current["options"]) < option_count:
                        current["options"][current["option_index"]].append(line)
                    else:
                        current["tail_lines"].append(line)
                else:
                    current["prompt"].append(line)
    finish()
    return result


def main():
    if len(sys.argv) != 2:
        raise SystemExit("Usage: python scripts/build-grammarpro-duel.py <GrammarPro.pdf>")
    source = Path(sys.argv[1])
    destination = Path(__file__).resolve().parents[1] / "seed-data" / "grammarpro-duel-358.json"
    reader = PdfReader(str(source), strict=False)
    keys = answer_keys(reader)
    questions = []
    for index, (test_no, title, start_page, option_count) in enumerate(TESTS):
        end_page = TESTS[index + 1][2] - 1 if index + 1 < len(TESTS) else 401
        first_page = max(start_page, 358)
        items = parse_test_pages(reader, test_no, first_page, end_page, keys.get(test_no, {}))
        if not items:
            raise ValueError(f"Test {test_no} ({title}) bo'yicha savol topilmadi")
        for item in items:
            item["testTitle"] = title
            questions.append(item)
        print(f"{test_no}. {title}: {len(items)} savol")
    destination.write_text(json.dumps({"source": "Grammar Pro, printed pages 358-401", "questions": questions}, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Jami {len(questions)} savol: {destination}")


if __name__ == "__main__":
    main()
