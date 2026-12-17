# 5. NWT translation and theocratic terminology across EN, DE, and VI

Date: 2026-12-17

## Status

Accepted

## Context

The content is designed for Jehovah's Witnesses conducting meetings for field service. Consistent, accurate *New World Translation of the Holy Scriptures* (NWT) wording and theocratic terminology in English, German, and Vietnamese is essential for natural, respectful, and accurate use during meetings.

## Decision

- **English (`en`)**: Use *New World Translation of the Holy Scriptures* (2013 revision). Key terms: *Jehovah*, *Kingdom*, *good news*, *field ministry* / *ministry*, *publisher*, *householder*, *disciple*, *meeting for field service*.
- **German (`de`)**: Use *Neue-Welt-Übersetzung der Heiligen Schrift* (2018 revision). Key terms: *Jehova*, *Königreich*, *gute Botschaft*, *Predigtdienst*, *Verkündiger*, *Wohnungsinhaber*, *Jünger*, *Zusammenkunft für den Predigtdienst*.
- **Vietnamese (`vi`)**: Use *Kinh Thánh — Bản dịch Thế Giới Mới*. Key terms: *Đức Giê-hô-va*, *Nước Trời*, *tin mừng*, *thánh chức* / *rao giảng*, *người công bố*, *chủ nhà*, *môn đồ*, *buổi nhóm rao giảng*.
- Automated checks in `scripts/validate.mjs` verify expected terminology and flag common non-NWT substitutions (e.g., all-caps "LORD" in English scripture quotes).

## Consequences

- All three language tracks read naturally and consistently in a field service meeting setting.
- AI agents have explicit terminology rules in `AGENTS.md` and automated validation feedback.
