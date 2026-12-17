const FACET_ATTRIBUTES = [
  {
    attribute: "language",
    field: "language",
    type: "string",
  },
  {
    attribute: "script",
    field: "script",
    type: "string",
  },

  { attribute: "inCollection", field: "inCollection", type: "string" },
  {
    attribute: "associatedTradition",
    field: "associatedTradition",
    type: "string",
  },
  { attribute: "personGender", field: "personGender", type: "string" },
  { attribute: "printMethod", field: "printMethod", type: "string" },
  { attribute: "script", field: "script", type: "string" },
  { attribute: "workIsAbout", field: "workIsAbout", type: "string" },
  { attribute: "workGenre", field: "workGenre", type: "string" },
  { attribute: "author", field: "author", type: "string" },
  {
    attribute: "translator",
    field: "translator",
    type: "string",
  },
  {
    attribute: "type",
    field: "type",
    type: "string",
  },
  {
    attribute: "associatedCentury",
    field: "associatedCentury",
    type: "string",
  },
  {
    attribute: "scans_access",
    field: "scans_access",
    type: "string"
  },
  {
    attribute: "etext_access",
    field: "etext_access",
    type: "string"
  },
  {
    attribute: "scans_quality",
    field: "scans_quality",
    type: "string"
  },
  {
    attribute: "etext_quality",
    field: "etext_quality",
    type: "string"
  },
  {
    attribute: "publicationDate",
    field: "publicationDate",
    type: "string"
  },
  {
    attribute: "placeType",
    field: "placeType",
    type: "string"
  },
  {
    attribute: "associated_res",
    field: "associated_res",
    type: "string"
  },
  {
    attribute: "etext_search",
    field: "etext_search",
    type: "string"
  },
  {
    attribute: "nocomm_search",
    field: "nocomm_search",
    type: "string"
  },
  {
    attribute: "exclude_etexts",
    field: "exclude_etexts",
    type: "string"
  }
];

// instanceOf is only set on docs indexed since it was added in git-to-dbs, merged also works on older ones
const versionsFilter = (RID) => "instanceOf:"+RID+" OR merged:"+RID

export { FACET_ATTRIBUTES, versionsFilter };
