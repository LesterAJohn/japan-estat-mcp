import assert from "node:assert/strict";
import test from "node:test";

import { ESTAT_OPERATION_DEFINITIONS, getEStatPath } from "../src/services/estatSpec.js";
import { EStatClient, estatCredentialPath } from "../src/services/estat.js";
import { createMcpServer } from "../src/mcp/server.js";
import { withAuthenticatedContext } from "../src/auth/context.js";

const alice = { tenantId: "tenant-a", principalType: "user", principalId: "alice" };
const bob = { tenantId: "tenant-a", principalType: "user", principalId: "bob" };

function vaultMock(seed = {}) {
  const values = new Map(Object.entries(seed));
  return {
    async setSecret(path, value) { values.set(path, value); },
    async getSecret(path) { return values.get(path) ?? null; },
    async deleteSecret(path) { values.delete(path); }
  };
}

function xmlSuccess(value = "ok") {
  return new Response(
    `<GET_STATS_DATA><RESULT><STATUS>0</STATUS><ERROR_MSG>ok</ERROR_MSG></RESULT><VALUE>${value}</VALUE></GET_STATS_DATA>`,
    { status: 200, headers: { "content-type": "application/xml" } }
  );
}

test("e-Stat credentials use exact principal scope and never fall back", async () => {
  const vaultService = vaultMock();
  const client = new EStatClient({ vaultService, serverName: "japan-estat-mcp" });
  assert.notEqual(estatCredentialPath("japan-estat-mcp", alice), estatCredentialPath("japan-estat-mcp", bob));
  assert.notEqual(
    estatCredentialPath("japan-estat-mcp", { ...alice, principalId: "a.b" }),
    estatCredentialPath("japan-estat-mcp", { ...alice, principalId: "a-b" })
  );
  await client.setCredential(alice, "placeholder-app-id");
  assert.equal((await client.credential(alice)).appId, "placeholder-app-id");
  assert.equal(await client.credential(bob), null);
  await client.deleteCredential(alice);
  assert.equal(await client.credential(alice), null);
});

test("official version-operation-format inventory is complete and paths are versioned", () => {
  const counts = Object.fromEntries(["1.0", "2.0", "2.1", "3.0"].map((version) => [
    version,
    ESTAT_OPERATION_DEFINITIONS.filter((operation) => operation.version === version).length
  ]));
  assert.deepEqual(counts, { "1.0": 5, "2.0": 6, "2.1": 7, "3.0": 7 });
  const endpointCounts = Object.fromEntries(["1.0", "2.0", "2.1", "3.0"].map((version) => [
    version,
    ESTAT_OPERATION_DEFINITIONS
      .filter((operation) => operation.version === version)
      .reduce((total, operation) => total + operation.formats.length, 0)
  ]));
  assert.deepEqual(endpointCounts, { "1.0": 7, "2.0": 16, "2.1": 20, "3.0": 22 });
  assert.equal(getEStatPath("3.0", "getStatsList", "csv"), "/rest/3.0/app/getSimpleStatsList");
  assert.equal(getEStatPath("2.1", "getStatsDatas", "json"), "/rest/2.1/app/json/getStatsDatas");
  assert.equal(getEStatPath("1.0", "getStatsData", "jsonp"), "/rest/1.0/app/jsonp/getStatsData");
  assert.equal(ESTAT_OPERATION_DEFINITIONS.some((item) => item.version === "1.0" && item.operationId === "getDataCatalog"), false);
  assert.equal(ESTAT_OPERATION_DEFINITIONS.some((item) => item.version === "2.0" && item.operationId === "getStatsDatas"), false);
});

test("JSON, XML, JSONP, and CSV requests use official endpoints and redact appId", async () => {
  const vaultService = vaultMock();
  let observed;
  const client = new EStatClient({
    vaultService,
    serverName: "japan-estat-mcp",
    fetchImpl: async (url, options) => {
      observed = { url: String(url), options };
      if (String(url).includes("jsonp")) {
        return new Response(
          `estatCallback({"GET_STATS_LIST":{"RESULT":{"STATUS":0},"APPID":"placeholder-app-id"}});`,
          { status: 200, headers: { "content-type": "application/javascript" } }
        );
      }
      if (String(url).includes("getSimpleStatsList")) {
        return new Response("STAT_NAME,placeholder-app-id", { status: 200, headers: { "content-type": "text/csv" } });
      }
      if (String(url).includes("getStatsList")) {
        return new Response(JSON.stringify({
          GET_STATS_LIST: { RESULT: { STATUS: 0 }, PARAMETER: { appId: "placeholder-app-id" } }
        }), { status: 200, headers: { "content-type": "application/json" } });
      }
      return xmlSuccess("placeholder-app-id");
    }
  });
  await client.setCredential(alice, "placeholder-app-id");

  const json = await client.request(alice, "3.0", "getStatsList", "json", { searchWord: "人口" });
  assert.match(observed.url, /^https:\/\/api\.e-stat\.go\.jp\/rest\/3\.0\/app\/json\/getStatsList\?/);
  assert.equal(observed.options.redirect, "error");
  assert.equal(JSON.stringify(json).includes("placeholder-app-id"), false);

  const xml = await client.request(alice, "1.0", "getStatsData", "xml", { statsDataId: "table-1" });
  assert.equal(observed.url.includes("/rest/1.0/app/getStatsData?"), true);
  assert.equal(xml.data.includes("placeholder-app-id"), false);

  const jsonp = await client.request(alice, "2.1", "getStatsList", "jsonp", { callback: "estatCallback" });
  assert.equal(observed.url.includes("/rest/2.1/app/jsonp/getStatsList?"), true);
  assert.equal(jsonp.data.includes("placeholder-app-id"), false);

  const csv = await client.request(alice, "3.0", "getStatsList", "csv", {});
  assert.equal(observed.url.includes("/rest/3.0/app/getSimpleStatsList?"), true);
  assert.equal(csv.data.includes("placeholder-app-id"), false);
});

test("dataset registration and bulk-read POST forms match operation semantics", async () => {
  const vaultService = vaultMock();
  const calls = [];
  const client = new EStatClient({
    vaultService,
    serverName: "japan-estat-mcp",
    fetchImpl: async (url, options) => {
      calls.push({ url: String(url), options });
      if (String(url).includes("getStatsDatas")) {
        return new Response(JSON.stringify({ GET_STATS_DATA: { RESULT: { STATUS: 0 } } }), { status: 200 });
      }
      return xmlSuccess();
    }
  });
  await client.setCredential(alice, "placeholder-app-id");

  await client.request(alice, "3.0", "getStatsDatas", "json", {
    statsDatasSpec: JSON.stringify([{ statsDataId: "table-1", limit: "25" }])
  });
  assert.equal(calls[0].options.method, "POST");
  assert.equal(calls[0].options.headers["content-type"], "application/x-www-form-urlencoded");
  assert.match(calls[0].options.body, /statsDatasSpec=/);
  assert.match(calls[0].options.body, /appId=placeholder-app-id/);

  await client.request(alice, "1.0", "postDataset", "xml", {
    processMode: "D",
    dataSetId: "dataset-1"
  });
  assert.equal(calls[1].options.method, "POST");
  assert.match(calls[1].url, /\/rest\/1\.0\/app\/postDataset$/);
  assert.match(calls[1].options.body, /processMode=D/);
  assert.match(calls[1].options.body, /appId=placeholder-app-id/);
});

test("request validation rejects unsupported endpoints, formats, fields and malformed bulk specs", async () => {
  const vaultService = vaultMock();
  const client = new EStatClient({
    vaultService, serverName: "japan-estat-mcp",
    fetchImpl: async () => xmlSuccess()
  });
  await client.setCredential(alice, "placeholder-app-id");

  await assert.rejects(
    () => client.request(alice, "1.0", "getDataCatalog", "xml", {}),
    /Unsupported e-Stat/
  );
  await assert.rejects(
    () => client.request(alice, "2.0", "getStatsData", "csv", { statsDataId: "x" }),
    /Unsupported e-Stat/
  );
  await assert.rejects(
    () => client.request(alice, "3.0", "getStatsData", "json", { appId: "caller-value" }),
    /appId is provisioned from Vault/
  );
  await assert.rejects(
    () => client.request(alice, "3.0", "getStatsData", "json", { statsDataId: "x", dataSetId: "y" }),
    /Exactly one/
  );
  await assert.rejects(
    () => client.request(alice, "3.0", "getStatsDatas", "json", { statsDatasSpec: "not-json" }),
    /JSON-encoded list/
  );
  await assert.rejects(
    () => client.request(alice, "3.0", "getStatsDatas", "json", {
      statsDatasSpec: JSON.stringify([{ statsDataId: "x", unexpected: "y" }])
    }),
    /unsupported parameter/
  );
  await assert.rejects(
    () => client.request(alice, "3.0", "getStatsDatas", "json", {
      statsDatasSpec: JSON.stringify([{ limit: "10" }])
    }),
    /exactly one dataSetId or statsDataId/
  );
  await assert.rejects(
    () => client.request(alice, "2.0", "getStatsList", "jsonp", {}),
    /callback is required/
  );
});

test("read-only API calls retry once; mutating dataset operations never retry", async () => {
  const vaultService = vaultMock();
  let readCalls = 0;
  const client = new EStatClient({
    vaultService, serverName: "japan-estat-mcp",
    fetchImpl: async (_url, options) => {
      if (options.method === "POST") return new Response("failure", { status: 503 });
      readCalls += 1;
      if (readCalls === 1) return new Response("retry", { status: 503 });
      return xmlSuccess();
    }
  });
  await client.setCredential(alice, "placeholder-app-id");
  await client.request(alice, "3.0", "getMetaInfo", "xml", { statsDataId: "table-1" });
  assert.equal(readCalls, 2);

  let mutationCalls = 0;
  client.fetchImpl = async () => {
    mutationCalls += 1;
    return new Response("failure", { status: 503 });
  };
  await assert.rejects(
    () => client.request(alice, "3.0", "postDataset", "xml", { processMode: "D", dataSetId: "dataset-1" }),
    /HTTP 503/
  );
  assert.equal(mutationCalls, 1);
});

test("upstream errors and bad result codes fail without leaking the credential", async () => {
  const vaultService = vaultMock();
  const client = new EStatClient({
    vaultService, serverName: "japan-estat-mcp",
    fetchImpl: async () => { throw new Error("placeholder-app-id"); }
  });
  await client.setCredential(alice, "placeholder-app-id");
  await assert.rejects(
    () => client.request(alice, "3.0", "getMetaInfo", "xml", { statsDataId: "x" }),
    (error) => !error.message.includes("placeholder-app-id") && error.status === 502
  );
  client.fetchImpl = async () => new Response(
    `<GET_META_INFO><RESULT><STATUS>100</STATUS></RESULT></GET_META_INFO>`,
    { status: 200 }
  );
  await assert.rejects(
    () => client.request(alice, "3.0", "getMetaInfo", "xml", { statsDataId: "x" }),
    /API error \(code 100\)/
  );
});

test("versioned MCP tools and discovery are registered; service calls stay out of agent memory", async () => {
  const previousKey = process.env.MCP_ADMIN_AUTH_KEY;
  const previousFetch = globalThis.fetch;
  process.env.MCP_ADMIN_AUTH_KEY = "admin-placeholder";
  let fetchCalls = 0;
  globalThis.fetch = async () => {
    fetchCalls += 1;
    return xmlSuccess();
  };
  const vaultService = {
    async getSecret(path) {
      if (path === estatCredentialPath("japan-estat-mcp", alice)) return { appId: "placeholder-app-id" };
      return null;
    }
  };
  const agentService = {
    scopeFromAuth: (context) => context?.metadata ?? alice,
    async getConfig() { return { enabled: false }; }
  };
  const server = createMcpServer({
    name: "japan-estat-mcp", version: "test", serviceClient: {},
    configStore: { defaultScope: alice }, vaultService, agentService
  });
  const invoke = async (name, args, identity = alice) => {
    const result = await withAuthenticatedContext(
      { metadata: identity },
      () => server._registeredTools[name].handler(args)
    );
    return JSON.parse(result.content[0].text);
  };
  try {
    for (const operation of ESTAT_OPERATION_DEFINITIONS) {
      assert.ok(server._registeredTools[operation.tool], `missing ${operation.tool}`);
      assert.equal(server._toolRegistry.tools.has(operation.tool), false);
    }
    const discovered = await invoke("estat_discover_operations", { version: "3.0" });
    assert.equal(discovered.data.length, 7);
    const suggestion = await invoke("estat_suggest_query", {
      version: "3.0", operationId: "getMetaInfo"
    });
    assert.deepEqual(suggestion.data.arguments.parameters, { statsDataId: "<statsDataId>" });

    const deleteArgs = {
      format: "xml",
      parameters: { processMode: "D", dataSetId: "dataset-1" }
    };
    const denied = await invoke("estat_v3_0_post_dataset", deleteArgs);
    assert.equal(denied.status, 401);
    assert.equal(fetchCalls, 0);

    const allowed = await invoke("estat_v3_0_post_dataset", {
      ...deleteArgs, authorizationKey: "admin-placeholder"
    });
    assert.equal(allowed.ok, true);
    assert.equal(fetchCalls, 1);
  } finally {
    await server.close();
    if (previousKey === undefined) delete process.env.MCP_ADMIN_AUTH_KEY;
    else process.env.MCP_ADMIN_AUTH_KEY = previousKey;
    globalThis.fetch = previousFetch;
  }
});
