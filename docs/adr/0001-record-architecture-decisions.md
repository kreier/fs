# 1. Record architecture decisions

Date: 2026-12-17

## Status

Accepted

## Context

This repository supports field service meetings with multi-language scripture discussions, offline mobile usage, and dual-platform deployment. Both human contributors and AI agents will maintain and extend the codebase and content.

## Decision

We will record significant architectural decisions in `docs/adr/` using lightweight Markdown Architecture Decision Records (ADRs) inspired by Michael Nygard's format (Title, Date, Status, Context, Decision, Consequences).

## Consequences

- Future contributors and AI agents can read `docs/adr/` to understand why constraints exist (e.g., relative paths for dual hosting, NWT terminology, offline-first sync).
- Any change to hosting, data schema, sync strategy, or translation rules requires updating or adding an ADR.
