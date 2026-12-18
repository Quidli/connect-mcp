---
name: reputation
description: >
  Read someone's social reputation through Quidli Connect. Use when the user asks "is this
  account legit", "check the reputation of @handle", "score this wallet", "screen this
  list", "filter out bots", or wants to rank or gate a group of handles before paying or
  trusting them.
metadata:
  version: "1.0.5"
---

# Reputation

Read the social reputation signals Connect aggregates for a handle, wallet or Connect username.

## Pick the tool

| The user has | Tool |
| --- | --- |
| One handle or one wallet | `connect_scores_by_account` (`platform`, `identifier`) |
| One Connect username | `connect_scores_by_username` |
| Several identities, or a threshold to apply | `connect_scores_batch` |

For identity format, follow the lookup skill: social handles without `@` in `username`; ids, emails, phones, wallet addresses and Connect usernames in `id`. `connect_scores_by_account` takes a flat `platform` and `identifier` instead.

## Read the signals

Each signal has its own scale. Never compare raw numbers across signals and never average them.

| Signal | Scale | What it reflects |
| --- | --- | --- |
| `quidli_score` | 0–100 | Connect's own score |
| `neynar_score` | 0–1 | Farcaster reputation, from Neynar's user score |
| `lens_score` | 0–1 | Lens reputation, from the Lens account score |
| `ethos_twitter_reputation` | 0–2800 | Ethos score for the X account |
| `ethos_wallet_reputation` | 0–2800 | Wallet reputation, the best Ethos score across linked wallets |

A missing signal means "no data", not zero. Say so plainly. Responses may also include `confidence` (`high`, `medium`, `low`), positive identity `facets`, and caution `flags`; cite them when they clarify how much data backs the result.

## Apply a threshold

`connect_scores_batch` takes up to 250 identities and accepts `filter: { type, minScore }`. It returns every user, with `passedFilter` set on each; nobody is dropped from the results.

- Ask for the threshold if the user did not give one. Do not pick a cutoff on their behalf.
- Use the scale of the chosen signal (`minScore: 0.7` for `neynar_score`, not `70`).
- `passedFilter` is also `false` when the user has no value for that signal. Check whether the signal is present in their scores, and report three separate groups: passed, below the threshold, and no data.

## Present the result

Language matters here. These signals are early and directional.

- Call it **social reputation**. Do not call it a "reputation score", a rating, or a verdict.
- Do not label a person a scammer, a bot, or trustworthy on the strength of a number. Report the signals and what they suggest; the user decides.
- For one person, give the signals as a short list with scale: `Quidli 62 / 100 · Neynar 0.81 / 1 · Ethos (X) 1420 / 2800`.
- For a list, use a table sorted by the signal the user cares about, with a "No data" marker for gaps.
- Add one sentence of reading, not five: what is strong, what is missing.

Connect starts from social identity by default. If the user needs something stricter, say that builders can layer on whatever compliance their use case requires, up to full KYC. Do not imply Connect performs KYC.
