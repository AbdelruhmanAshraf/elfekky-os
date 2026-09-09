# Notion map

The canonical list lives in code at `src/integrations/notion/config.ts` — that file is
the contract, this document explains it.

## Data sources

| Area | Data Source ID |
|---|---|
| Actions | `f134daee-80b8-4e5f-9d22-bd411503ac68` |
| Projects | `0c0ded36-ce23-4fd6-831c-80f4753f20a4` |
| Money | `67c78f46-029a-4956-a613-b8d8728beb9e` |
| Outreach | `6d7ad8fb-fe16-4b1a-889d-4d4e73241a93` |
| Feedback | `5143be2b-7c44-4d2c-ac45-10f8fafbd1cf` |
| Habits | `adce0095-1fce-41bb-8ca2-464bdea44cf3` |
| Idea Bank | `4ea1a69d-8d6c-4363-baef-ccd497f67a8d` |
| Quran | `91bb2b60-ca7b-45a5-974f-ca8c36fad753` |
| Training | `21b6afb8-beec-4c6d-ad67-1c4d24a03f8e` |
| Exercise Library | `6964f3d3-c7e4-41c7-a187-a34f24acf501` |
| Offers & Products | `4938f787-cde4-47b7-baad-65debec9e9cc` |
| Career Pipeline | `74844ffa-463b-4e72-ac06-503b5f510eb9` |
| Partnerships & Affiliates | `f31d6f2c-ccac-432a-92bf-e522e7b5af8b` |
| واجهة Contractor Bench | `11a34282-8edd-445b-8008-7497ff8970f2` |
| واجهة Price Book | `7610b248-53b2-4c79-9bd4-d7901532c727` |
| Content | `8dee69ca-e56e-8347-b1b1-87b2cff5e8d7` |

## Properties read by the Phase 2.1 slice

**Actions** — `Action` (title), `Area`, `Status`, `Priority`, `Big 3` (checkbox),
`Deep Work` (checkbox), `Due` (date), `Energy`, `Project Name`.

**Projects** — `Project` (title), `Area`, `Status`, `Priority`, `Next Action`,
`Waiting For`, `Cash Collected` (number), `Revenue Potential` (number).

Property names are **case- and space-sensitive**. Renaming one in Notion breaks the
read silently — the mapper falls back to a default rather than throwing, so a value
that suddenly shows as `Unsorted` or `P2` is the symptom of a rename.

## API contract

- Version: `2025-09-03` minimum (the `/v1/data_sources/*` endpoints). Override with
  `NOTION_VERSION` in `.env`.
- Read: `POST /v1/data_sources/{data_source_id}/query`
- Write: `PATCH /v1/pages/{page_id}`

## `Status` may be one of two different property types

Notion has both a `select` property and a separate native `status` property. They look
identical in the UI but need different request bodies:

```json
{ "Status": { "select": { "name": "Done" } } }
{ "Status": { "status": { "name": "Done" } } }
```

Sending the wrong one is a hard `400`. So `notion_set_choice_property` in
`src-tauri/src/notion.rs` reads the page first, inspects
`properties.Status.type`, and sends the matching body. Completing an action therefore
costs one `GET` plus one `PATCH`.

The same ambiguity is why `Status` is **not** used in query filters. Only the `Big 3`
checkbox is filtered server-side; `Status != Done` and `Status == Active` are applied
after mapping, where the property type does not matter.

## Do not break Content automation

The Content database drives existing Notion automations. `Name`, `Status`, `Type` and
`Select` are automation-sensitive. Page URLs must stay stable; titles and properties may
change, but renaming or removing a property requires auditing the automation first
(master brief §14).
