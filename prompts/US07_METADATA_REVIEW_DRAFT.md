# US-07 — Video metadata editor (review draft)

**Status:** Pending team review and approval. This document records AI-assisted implementation context; it does not assert prior approval.

## User instructions preserved

> revisa lo que pide el profesor y lo que falta por hacer

> haz primero al prioridad 2 que creo que sera mas facil

The identified priority 2 in the preceding review was **complete the video metadata editor with tags and categories**, as required by `REQUIREMENT.md` US-07.

## Implementation scope

- Extend video metadata API to accept tags (list, at most 10, each up to 30 characters) and category (up to 50 characters).
- Preserve existing JSON metadata, video content, authorization, and legacy videos.
- Add editing fields in ProTube Studio and optional fields on upload.
- Return tags/category in video APIs, display them in the player, and make them searchable.
- Add tests for persistence, ownership, input validation, and legacy compatibility.

## Review checklist

- [ ] Team reviews/approves this prompt record and the implementation.
- [ ] Link related GitHub Projects task.
- [ ] Ensure PR review, CI checks, and coverage meet course requirements.
- [ ] Document any changes or follow-up prompts.

**Review note (9 December 2026):** Historical record; prior team approval has not been verified. See [AI traceability audit](../docs/AI_TRACEABILITY.md) for commit and requirement associations. Do not treat this record as an approved prompt for future use.

Full Docker, E2E and coverage validation passed on 9 December ([run](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48276440791)). This does not establish prior prompt approval or verify every manual scenario. Retain the original checklist as historical context.
