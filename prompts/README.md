# Prompts

The course requires shared AI configuration and prompts to be agreed, reviewed and approved **before use** (NFR-06/NFR-07; see [README.md](../README.md) and [REQUIREMENT.md](../REQUIREMENT.md)).

## Workflow for future work

1. Confirm the shared AI configuration is approved. Identify the real backlog task and relevant requirements.
2. Reuse an approved prompt or propose a new one using [TEMPLATE.md](TEMPLATE.md); obtain team approval before implementation.
3. Preserve the actual prompt and approval evidence in the repository. Use a numbered approved-prompt filename (NN-short-description.md) for new approved prompts; keep historical filenames stable so existing commit references do not break.
4. Clearly mark AI use in the commit message, referencing the prompt path and real task. Avoid unnecessary AI commentary in source code, but never conceal AI assistance from the commit/PR record.
5. Link test evidence and the prompt in the PR; request review and resolve Copilot comments before merging.

Example (illustrative, not a real task):

```text
fix(scope): describe the change

AI-assisted: prompts/<approved-prompt-file>.md
Task: <actual GitHub issue or Projects item link>
Requirement: <US or NFR>
```

## Historical records and approval status

The existing prompt records, including files with _DRAFT and historical sprint records, document prior AI-assisted work or proposed changes. Their presence does not prove prior approval. Keep the original text and existing paths; append clearly dated review notes instead of rewriting history or claiming old instructions were approved. Do not use a historical record as an approved prompt unless real approval is established.

See [AI traceability audit](../docs/AI_TRACEABILITY.md) for the existing prompt index, commit counts, missing references and outstanding task/approval evidence. The 9 December shared configuration is proposed and pending team review.
