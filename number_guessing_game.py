

import csv
from datetime import datetime
from pathlib import Path
import random


RESULTS_FILE = Path(__file__).with_name("game_results.csv")
TABLE_FILE = Path(__file__).with_name("game_results_table.txt")
CSV_HEADERS = [
    "timestamp",
    "difficulty",
    "max_num",
    "secret",
    "attempts",
    "max_attempts",
    "outcome",
]

DIFFICULTIES = {
    "1": ("Easy", 50, 10),      # ceil(log2(50)) = 6 optimal guesses
    "2": ("Medium", 100, 7),    # ceil(log2(100)) = 7 optimal guesses
    "3": ("Hard", 200, 8),      # ceil(log2(200)) = 8 optimal guesses
}


# Time: O(r * c) | Space: O(r * c), where r = saved rounds, c = columns
def format_table_lines(rows):
    col_widths = [
        max(len(row[col]) for row in rows if col < len(row))
        for col in range(len(rows[0]))
    ]
    border = "+-" + "-+-".join("-" * w for w in col_widths) + "-+"
    fmt = "| " + " | ".join(f"{{:<{w}}}" for w in col_widths) + " |"

    lines = [border, fmt.format(*rows[0]), border]
    for row in rows[1:]:
        lines.append(fmt.format(*row))
    lines.append(border)
    return lines


# Time: O(r * c) | Space: O(r * c), where r = saved rounds, c = columns
def load_results():
    if not RESULTS_FILE.exists():
        return []
    with open(RESULTS_FILE, mode="r", newline="", encoding="utf-8") as file:
        return [row for row in csv.reader(file) if any(cell.strip() for cell in row)]


# Time: O(r * c) | Space: O(r * c)
def save_table_file():
    rows = load_results()
    if not rows:
        return
    TABLE_FILE.write_text("\n".join(format_table_lines(rows)) + "\n", encoding="utf-8")


# Time: O(r * c) to refresh table file (O(1) to append CSV row) | Space: O(r * c)
def save_result(difficulty, max_num, secret, attempts, max_attempts, outcome):
    file_exists = RESULTS_FILE.exists()
    is_empty = (not file_exists) or RESULTS_FILE.stat().st_size == 0

    needs_newline = False
    if not is_empty:
        with open(RESULTS_FILE, mode="rb") as check_file:
            check_file.seek(-1, 2)
            needs_newline = check_file.read(1) not in (b"\n", b"\r")

    with open(RESULTS_FILE, mode="a", newline="", encoding="utf-8") as file:
        if needs_newline:
            file.write("\n")
        writer = csv.writer(file)
        if is_empty:
            writer.writerow(CSV_HEADERS)
        writer.writerow([
            datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            difficulty,
            max_num,
            secret,
            attempts,
            max_attempts,
            outcome,
        ])
        file.flush()
    save_table_file()


# Time: O(r * c) | Space: O(r * c), where r = saved rounds, c = columns
def display_results():
    rows = load_results()
    if not rows:
        print("No saved results yet.")
        return

    print(f"\n=== Saved Results ({RESULTS_FILE.name}) ===")
    print("\n".join(format_table_lines(rows)))


# Time: O(1) per valid choice (O(r) with retries) | Space: O(1)
def choose_difficulty():
    print("\nChoose a difficulty:")
    for key, (name, max_num, attempts) in DIFFICULTIES.items():
        print(f"  {key}. {name} (1-{max_num}, {attempts} attempts)")

    while True:
        choice = input("Enter 1, 2, or 3 [default 2]: ").strip() or "2"
        if choice in DIFFICULTIES:
            return DIFFICULTIES[choice]
        print("Invalid choice. Please enter 1, 2, or 3.")



def play_round(best_score):
    name, max_num, max_attempts = choose_difficulty()
    secret = random.randint(1, max_num)  # Time: O(1) | Space: O(1)
    attempts = 0

    print(f"\n[{name}] I'm thinking of a number between 1 and {max_num}.")
    print(f"You have {max_attempts} attempts. Good luck!\n")

    while attempts < max_attempts:
        remaining = max_attempts - attempts
        raw = input(
            f"Attempt {attempts + 1}/{max_attempts} ({remaining} left) - Enter your guess: "
        ).strip()

        try:
            guess = int(raw)
        except ValueError:
            print("Please enter a valid whole number.")
            continue

        if guess < 1 or guess > max_num:
            print(f"Please guess a number between 1 and {max_num}.")
            continue

        attempts += 1

        if guess < secret:
            print("Too low! Try again.")
        elif guess > secret:
            print("Too high! Try again.")
        else:
            print(f"\nCongratulations! You guessed {secret} in {attempts} attempt(s)!")
            save_result(name, max_num, secret, attempts, max_attempts, "Won")
            if best_score is None or attempts < best_score:
                best_score = attempts
                print(f"New best score: {best_score} attempt(s)!")
            return best_score

    print(f"\nGame over! The number was {secret}.")
    save_result(name, max_num, secret, attempts, max_attempts, "Lost")
    return best_score



def main():
    print("=== Number Guessing Game ===")
    best_score = None

    while True:
        best_score = play_round(best_score)
        again = input("\nPlay again? (y/n): ").strip().lower()
        if again not in ("y", "yes"):
            print(f"Results saved to {RESULTS_FILE.name}. Thanks for playing!")
            display_results()
            break


if __name__ == "__main__":
    main()
