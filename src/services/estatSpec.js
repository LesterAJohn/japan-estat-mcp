const DIMENSION_PARAMETERS = [
  "lvTab", "cdTab", "cdTabFrom", "cdTabTo",
  "lvTime", "cdTime", "cdTimeFrom", "cdTimeTo",
  "lvArea", "cdArea", "cdAreaFrom", "cdAreaTo"
];
export const ESTAT_BULK_ITEM_PARAMETERS = [
  "dataSetId", "statsDataId", ...DIMENSION_PARAMETERS, "startPosition", "limit", "Limit"
];

for (let index = 1; index <= 15; index += 1) {
  const suffix = String(index).padStart(2, "0");
  DIMENSION_PARAMETERS.push(
    `lvCat${suffix}`,
    `cdCat${suffix}`,
    `cdCat${suffix}From`,
    `cdCat${suffix}To`
  );
}

const TABLE_LIST_BASE = [
  "lang", "surveyYears", "openYears", "statsField", "statsCode",
  "searchWord", "searchKind", "statsNameList"
];
const TABLE_LIST_V2 = [...TABLE_LIST_BASE, "startPosition", "limit", "updatedDate"];
const TABLE_LIST_V3 = [...TABLE_LIST_V2, "collectArea", "explanationGetFlg"];
const DATA_BASE = [
  "lang", "dataSetId", "statsDataId", ...DIMENSION_PARAMETERS,
  "startPosition", "limit", "metaGetFlg", "cntGetFlg"
];
const DATA_V21 = [...DATA_BASE, "sectionHeaderFlg"];
const DATA_V3 = [
  ...DATA_BASE, "explanationGetFlg", "annotationGetFlg", "replaceSpChar",
  "sectionHeaderFlg"
];
const DATASET_BASE = [
  "lang", "dataSetId", "statsDataId", ...DIMENSION_PARAMETERS,
  "processMode", "dataSetName"
];
const CATALOG_BASE = [
  "lang", "surveyYears", "openYears", "statsField", "statsCode",
  "searchWord", "dataType", "catalogId", "resourceId", "startPosition",
  "limit", "updatedDate"
];
const BULK_BASE = [
  "lang", "metaGetFlg", "sectionHeaderFlg", "statsDatasSpec"
];
const BULK_V3 = [
  "lang", "metaGetFlg", "explanationGetFlg", "annotationGetFlg",
  "replaceSpChar", "sectionHeaderFlg", "statsDatasSpec"
];

const VERSION_SPECS = {
  "1.0": {
    source: "https://www.e-stat.go.jp/api/sites/default/files/uploads/2014/12/API-specVer1.0.pdf",
    release: "2014-10-31 (official specification PDF revision: 2018-05)",
    operations: {
      getStatsList: { method: "GET", formats: ["xml"], parameters: TABLE_LIST_BASE },
      getMetaInfo: { method: "GET", formats: ["xml"], parameters: ["lang", "statsDataId"], required: ["statsDataId"] },
      getStatsData: { method: "GET", formats: ["xml", "json", "jsonp"], parameters: DATA_BASE, requiredOneOf: ["dataSetId", "statsDataId"] },
      postDataset: {
        method: "POST", formats: ["xml"],
        parameters: [...DATASET_BASE, "penSpecified"],
        classification: "mutating",
        mutation: "processMode E creates/updates; D deletes by dataSetId"
      },
      refDataset: { method: "GET", formats: ["xml"], parameters: ["lang", "dataSetId"] }
    }
  },
  "2.0": {
    source: "https://www.e-stat.go.jp/api/api-info/e-stat-manual",
    release: "2015-01-30",
    operations: {
      getStatsList: { method: "GET", formats: ["xml", "json", "jsonp"], parameters: TABLE_LIST_V2 },
      getMetaInfo: { method: "GET", formats: ["xml", "json", "jsonp"], parameters: ["lang", "statsDataId"], required: ["statsDataId"] },
      getStatsData: { method: "GET", formats: ["xml", "json", "jsonp"], parameters: DATA_BASE, requiredOneOf: ["dataSetId", "statsDataId"] },
      postDataset: {
        method: "POST", formats: ["xml"],
        parameters: [...DATASET_BASE, "openSpecified"],
        classification: "mutating",
        mutation: "processMode E creates/updates; D deletes by dataSetId"
      },
      refDataset: { method: "GET", formats: ["xml", "json", "jsonp"], parameters: ["lang", "dataSetId", "callback"] },
      getDataCatalog: { method: "GET", formats: ["xml", "json", "jsonp"], parameters: CATALOG_BASE }
    }
  },
  "2.1": {
    source: "https://www.e-stat.go.jp/api/api-info/e-stat-manual2-1",
    release: "2016-07-14",
    operations: {
      getStatsList: { method: "GET", formats: ["xml", "json", "jsonp"], parameters: TABLE_LIST_V2 },
      getMetaInfo: { method: "GET", formats: ["xml", "json", "jsonp"], parameters: ["lang", "statsDataId", "callback"], required: ["statsDataId"] },
      getStatsData: { method: "GET", formats: ["xml", "json", "jsonp", "csv"], parameters: DATA_V21, requiredOneOf: ["dataSetId", "statsDataId"] },
      postDataset: {
        method: "POST", formats: ["xml"],
        parameters: [...DATASET_BASE, "openSpecified"],
        classification: "mutating",
        mutation: "processMode E creates/updates; D deletes by dataSetId"
      },
      refDataset: { method: "GET", formats: ["xml", "json", "jsonp"], parameters: ["lang", "dataSetId", "callback"] },
      getDataCatalog: { method: "GET", formats: ["xml", "json", "jsonp"], parameters: CATALOG_BASE },
      getStatsDatas: {
        method: "POST", formats: ["xml", "json", "csv"],
        parameters: BULK_BASE
      }
    }
  },
  "3.0": {
    source: "https://www.e-stat.go.jp/api/api-info/e-stat-manual3-0",
    release: "2019-07-26",
    operations: {
      getStatsList: { method: "GET", formats: ["xml", "json", "jsonp", "csv"], parameters: TABLE_LIST_V3 },
      getMetaInfo: {
        method: "GET", formats: ["xml", "json", "jsonp", "csv"],
        parameters: ["lang", "statsDataId", "explanationGetFlg"], required: ["statsDataId"]
      },
      getStatsData: { method: "GET", formats: ["xml", "json", "jsonp", "csv"], parameters: DATA_V3, requiredOneOf: ["dataSetId", "statsDataId"] },
      postDataset: {
        method: "POST", formats: ["xml"],
        parameters: [...DATASET_BASE, "openSpecified"],
        classification: "mutating",
        mutation: "processMode E creates/updates; D deletes by dataSetId"
      },
      refDataset: {
        method: "GET", formats: ["xml", "json", "jsonp"],
        parameters: ["lang", "dataSetId", "collectArea", "explanationGetFlg"]
      },
      getDataCatalog: {
        method: "GET", formats: ["xml", "json", "jsonp"],
        parameters: [...CATALOG_BASE, "collectArea", "explanationGetFlg"]
      },
      getStatsDatas: {
        method: "POST", formats: ["xml", "json", "csv"],
        parameters: BULK_V3
      }
    }
  }
};

function unique(items) {
  return [...new Set(items)];
}

function toSnakeCase(value) {
  return value.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
}

export function getEStatToolName(version, operationId) {
  return `estat_v${version.replace(".", "_")}_${toSnakeCase(operationId)}`;
}

export function getEStatPath(version, operationId, format) {
  const root = `/rest/${version}/app/`;
  if (format === "json") return `${root}json/${operationId}`;
  if (format === "jsonp") return `${root}jsonp/${operationId}`;
  if (format === "csv") return `${root}getSimple${operationId.slice(3)}`;
  return `${root}${operationId}`;
}

export const ESTAT_OPERATION_DEFINITIONS = Object.entries(VERSION_SPECS).flatMap(
  ([version, versionSpec]) => Object.entries(versionSpec.operations).map(([operationId, definition]) => {
    const formats = definition.formats;
    const parameters = unique([
      ...(definition.parameters ?? []),
      ...(formats.includes("jsonp") ? ["callback"] : [])
    ]);
    return {
      version,
      source: versionSpec.source,
      sourceRelease: versionSpec.release,
      operationId,
      tool: getEStatToolName(version, operationId),
      method: definition.method,
      formats,
      parameters,
      nestedParameters: operationId === "getStatsDatas" ? [...ESTAT_BULK_ITEM_PARAMETERS] : [],
      required: definition.required ?? [],
      requiredOneOf: definition.requiredOneOf ? [definition.requiredOneOf] : [],
      classification: definition.classification ?? "read-only",
      permission: definition.classification === "mutating"
        ? "e-Stat application ID and MCP administrator authorization"
        : "e-Stat application ID",
      mutation: definition.mutation ?? null,
      paths: Object.fromEntries(formats.map((format) => [format, getEStatPath(version, operationId, format)]))
    };
  })
);

export const ESTAT_OPERATION_BY_KEY = new Map(
  ESTAT_OPERATION_DEFINITIONS.map((definition) => [
    `${definition.version}:${definition.operationId}`,
    definition
  ])
);

export function getEStatOperation(version, operationId) {
  return ESTAT_OPERATION_BY_KEY.get(`${version}:${operationId}`) ?? null;
}

export function getEStatDiscoveryData() {
  return ESTAT_OPERATION_DEFINITIONS.map((operation) => ({
    version: operation.version,
    operationId: operation.operationId,
    method: operation.method,
    formats: [...operation.formats],
    paths: { ...operation.paths },
    tool: operation.tool,
    classification: operation.classification,
    permission: operation.permission,
    parameters: [...operation.parameters],
    nestedParameters: [...operation.nestedParameters],
    required: [...operation.required],
    requiredOneOf: [...operation.requiredOneOf],
    source: operation.source,
    sourceRelease: operation.sourceRelease
  }));
}
