# Lucky Crown

A web-based casual game platform with backend and frontend game logic, built on the Base44 platform.

## What it does

- Core game engine and frontend logic for casual casino-style games
- "Money Mania" slot module with configurable payout logic
- Reliable RNG (random number generation) for fair game outcomes
- User ledger balances with persistent state across sessions

## Key engineering pieces

- **RNG implementation**: Deterministic, auditable random outcome generation for slot mechanics
- **Ledger system**: Tracks user balances with consistent state persistence — no silent balance drift between sessions
- **Game state management**: Handles session state, spin results, and payout calculation

## Stack

- JavaScript
- Base44 platform integration

## Status

Built and functional. This repo focuses on the core game logic and backend ledger system rather than UI polish.

## Note

This is a casual/social gaming platform, not a real-money gambling product. Built as an engineering exercise in RNG systems, state management, and ledger consistency — the kind of problem that shows up in fintech and gaming backends alike.
