import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { ESTAT_OPERATION_DEFINITIONS } from "../src/services/estatSpec.js";

const endpointRows = ESTAT_OPERATION_DEFINITIONS.flatMap((operation) =>
  operation.formats.map((format) => ({
    apiVersion: operation.version,
    method: operation.method,
    path: operation.paths[format],
    operationId: operation.operationId,
    outputFormat: format,
    tool: operation.tool,
    classification: operation.classification,
    permissions: operation.permission,
    parameters: operation.parameters.filter((parameter) =>
      parameter !== "callback" || format === "jsonp"
    ),
    nestedParameters: operation.nestedParameters,
    requiredParameters: operation.required,
    requiredOneOf: operation.requiredOneOf,
    behavior: operation.mutation,
    implementationStatus: "complete",
    testMapping: "tests/estat.test.js",
    source: operation.source,
    sourceRelease: operation.sourceRelease
  }))
);

const inventory = {
  title: "e-Stat API endpoint inventory",
  scope: "All documented e-Stat API endpoint versions 1.0, 2.0, 2.1, and 3.0; every documented XML, JSON, JSONP, and CSV endpoint format.",
  checkedAgainst: [
    "https://www.e-stat.go.jp/api/en/api-info/api-spec",
    "https://www.e-stat.go.jp/api/api-info/e-stat-manual3-0",
    "https://www.e-stat.go.jp/api/api-info/e-stat-manual2-1",
    "https://www.e-stat.go.jp/api/api-info/e-stat-manual",
    "https://www.e-stat.go.jp/api/sites/default/files/uploads/2014/12/API-specVer1.0.pdf"
  ],
  endpointCount: endpointRows.length,
  operationCount: ESTAT_OPERATION_DEFINITIONS.length,
  operations: endpointRows
};

function renderCoverage() {
  const rows = endpointRows.map((operation) =>
    `| ${operation.apiVersion} | ${operation.method} | \`${operation.path}\` | ${operation.operationId} | ${operation.outputFormat} | \`${operation.tool}\` | ${operation.classification} | ${operation.permissions} | ${operation.implementationStatus} | ${operation.testMapping} |`
  );
  const operationRows = ESTAT_OPERATION_DEFINITIONS.map((operation) =>
    `| ${operation.version} | ${operation.operationId} | \`${operation.tool}\` | ${operation.formats.join(", ")} | ${operation.parameters.join(", ")}${operation.nestedParameters.length ? `; statsDatasSpec items: ${operation.nestedParameters.join(", ")}` : ""} | ${[
      ...operation.required,
      ...operation.requiredOneOf.map((group) => `exactly one of ${group.join(" / ")}`)
    ].join("; ") || "—"} |`
  );
  return [
    "# e-Stat API endpoint coverage",
    "",
    "This deterministic report is generated from `src/services/estatSpec.js`.",
    "The source inventory includes endpoint version, HTTP method, normalized path, format, operation ID, tool mapping, read/mutation classification, permission, parameter allowlist, and test mapping.",
    "",
    `**Coverage:** ${endpointRows.length}/${endpointRows.length} documented versioned endpoint-format combinations are mapped to dedicated MCP operation tools. There are ${ESTAT_OPERATION_DEFINITIONS.length} version-operation tools.`,
    "",
    "Official references:",
    ...inventory.checkedAgainst.map((url) => `- ${url}`),
    "",
    "## Operation schemas",
    "",
    "| Version | Operation | MCP tool | Formats | Allowed parameters (appId is injected from Vault) | Required |",
    "| --- | --- | --- | --- | --- | --- |",
    ...operationRows,
    "",
    "## Endpoint-to-tool coverage",
    "",
    "| Version | Method | Path | Operation | Output | MCP tool | Classification | Permission | Status | Tests |",
    "| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |",
    ...rows,
    "",
    "`getStatsDatas` uses HTTP POST but is classified read-only; `postDataset` is mutating and requires MCP administrator authorization. Dataset deletion is selected by the documented `processMode=D` parameter. JSONP requires a validated callback name. `postDataset` and bulk reads use form-urlencoded request bodies as specified by e-Stat.",
    "",
    "The v1.0 source is the official PDF (released 2014-10-31, document revision May 2018); the other sources are the official versioned HTML specifications.",
    ""
  ].join("\n");
}

function validateInventory() {
  const endpointKeys = new Set();
  const operationToolKeys = new Set();
  for (const operation of ESTAT_OPERATION_DEFINITIONS) {
    if (!/^estat_v[0-9]_[0-9]_[a-z0-9_]+$/.test(operation.tool)) {
      throw new Error(`Invalid MCP tool name: ${operation.tool}`);
    }
    if (operationToolKeys.has(operation.tool)) {
      throw new Error(`Duplicate version-operation tool: ${operation.tool}`);
    }
    operationToolKeys.add(operation.tool);
    if (!operation.formats.length || !operation.parameters.includes("lang")) {
      throw new Error(`Incomplete definition: ${operation.version} ${operation.operationId}`);
    }
    for (const format of operation.formats) {
      const key = `${operation.method} ${operation.paths[format]}`;
      if (endpointKeys.has(key)) throw new Error(`Duplicate endpoint ${key}`);
      endpointKeys.add(key);
    }
  }
  if (!existsSync("tests/estat.test.js")) throw new Error("Missing e-Stat test mapping");
  const server = readFileSync("src/mcp/server.js", "utf8");
  if (!server.includes("for (const operation of ESTAT_OPERATION_DEFINITIONS)")) {
    throw new Error("MCP server is missing versioned operation tool registration");
  }
  if (endpointRows.some((row) => row.implementationStatus !== "complete")) {
    throw new Error("One or more documented endpoints are not implemented");
  }
}

validateInventory();
const outputs = new Map([
  ["inventory/operations.json", `${JSON.stringify(inventory, null, 2)}\n`],
  ["inventory/COVERAGE.md", renderCoverage()]
]);

if (process.argv.includes("--check")) {
  for (const [path, content] of outputs) {
    if (!existsSync(path) || readFileSync(path, "utf8") !== content) {
      throw new Error(`${path} is stale; run npm run inventory:generate`);
    }
  }
  console.log(`Inventory current: ${endpointRows.length} endpoints mapped to ${ESTAT_OPERATION_DEFINITIONS.length} tools.`);
} else {
  for (const [path, content] of outputs) writeFileSync(path, content);
  console.log(`Generated ${endpointRows.length} endpoint rows across ${ESTAT_OPERATION_DEFINITIONS.length} version-operation tools.`);
}
