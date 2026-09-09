/**
 * Notion contract: data source IDs and exact property names.
 *
 * These IDs are configuration, not secrets (master brief §13).
 *
 * PROPERTY NAMES ARE A CONTRACT. Notion property names are case- and
 * space-sensitive, and renaming one in Notion silently breaks reads here. The
 * Content database in particular drives existing automations — do not rename its
 * properties without auditing that automation first (master brief §14).
 */

export const NOTION_DATA_SOURCES = {
  actions: "f134daee-80b8-4e5f-9d22-bd411503ac68",
  projects: "0c0ded36-ce23-4fd6-831c-80f4753f20a4",
  money: "67c78f46-029a-4956-a613-b8d8728beb9e",
  outreach: "6d7ad8fb-fe16-4b1a-889d-4d4e73241a93",
  feedback: "5143be2b-7c44-4d2c-ac45-10f8fafbd1cf",
  habits: "adce0095-1fce-41bb-8ca2-464bdea44cf3",
  ideaBank: "4ea1a69d-8d6c-4363-baef-ccd497f67a8d",
  quran: "91bb2b60-ca7b-45a5-974f-ca8c36fad753",
  training: "21b6afb8-beec-4c6d-ad67-1c4d24a03f8e",
  exerciseLibrary: "6964f3d3-c7e4-41c7-a187-a34f24acf501",
  offersAndProducts: "4938f787-cde4-47b7-baad-65debec9e9cc",
  careerPipeline: "74844ffa-463b-4e72-ac06-503b5f510eb9",
  partnerships: "f31d6f2c-ccac-432a-92bf-e522e7b5af8b",
  contractorBench: "11a34282-8edd-445b-8008-7497ff8970f2",
  priceBook: "7610b248-53b2-4c79-9bd4-d7901532c727",
  content: "8dee69ca-e56e-8347-b1b1-87b2cff5e8d7",
} as const;

/** Property names in the Actions database. */
export const ACTION_PROPS = {
  title: "Action",
  area: "Area",
  status: "Status",
  priority: "Priority",
  due: "Due",
  deepWork: "Deep Work",
  big3: "Big 3",
  energy: "Energy",
  owner: "Owner",
  projectName: "Project Name",
  notes: "Notes",
} as const;

/** Property names in the Projects database. */
export const PROJECT_PROPS = {
  title: "Project",
  area: "Area",
  status: "Status",
  priority: "Priority",
  nextAction: "Next Action",
  waitingFor: "Waiting For",
  revenuePotential: "Revenue Potential",
  cashCollected: "Cash Collected",
  owner: "Owner",
  notes: "Notes",
} as const;

/** The value written back to `Status` when an action is completed. */
export const DONE_STATUS = "Done";
