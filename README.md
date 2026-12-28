# Number Guessing Game

A clean, zero-dependency Python CLI game where players guess a secret number across three difficulty tiers, with persistent CSV logging, formatted ASCII table snapshots, and summary statistics.

## Features

- **Three Difficulty Tiers**:
  - `Easy`: 1–50, 10 attempts
  - `Medium`: 1–100, 7 attempts (default)
  - `Hard`: 1–200, 8 attempts
- **Persistent Results & Reporting**:
  - Appends every round to `game_results.csv`
  - Generates a formatted ASCII table in `game_results_table.txt`
  - Computes win rate and best scores overall and per difficulty (`--stats`)
- **Flexible CLI**:
  - Preset difficulty (`--difficulty easy|medium|hard` or `1|2|3`)
  - Custom results path (`--results-file`)
  - Ephemeral mode (`--no-save`)
  - Graceful handling of `Ctrl+C` / `EOF`

## Project Structure

```text
NUMBER-GUESSING-GAME/
├── pyproject.toml
├── README.md
├── play.py                          # Convenience launcher (no install needed)
├── src/
│   └── number_guessing_game/
│       ├── __init__.py
│       ├── __main__.py              # `python -m number_guessing_game`
│       ├── cli.py                   # Argument parsing and interactive loop
│       ├── engine.py                # Core gameplay and feedback logic
│       ├── models.py                # Domain models, enums, and difficulties
│       └── storage.py               # CSV persistence, ASCII tables, and stats
└── tests/
    ├── __init__.py
    ├── test_cli.py
    ├── test_engine.py
    └── test_storage.py
```

## Quick Start

### Run Directly (No Installation Required)

```bash
python3 play.py
```

Or run as a module from the project root with `PYTHONPATH=src`:

```bash
PYTHONPATH=src python3 -m number_guessing_game
```

### Install as a Package

```bash
pip install -e .
number-guessing-game
```

## CLI Options

```text
usage: number-guessing-game [-h] [-d DIFFICULTY] [--results-file RESULTS_FILE]
                            [--no-save] [--stats] [-V]
```

- `-d, --difficulty`: Choose `1`/`easy`, `2`/`medium`, or `3`/`hard`.
- `--results-file PATH`: Path to the CSV results file (default: `game_results.csv`).
- `--no-save`: Play without writing results to disk.
- `--stats`: Print saved results and summary statistics, then exit.
- `-V, --version`: Show the package version and exit.

### Examples

```bash
# View saved results and statistics
python3 play.py --stats

# Start directly on Hard mode without saving
python3 play.py --difficulty hard --no-save
```

## Running Tests

```bash
python3 -m unittest discover -s tests -v
```
