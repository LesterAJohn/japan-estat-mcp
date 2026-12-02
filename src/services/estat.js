import { createHash } from "node:crypto";
import { ESTAT_BULK_ITEM_PARAMETERS, getEStatOperation } from "./estatSpec.js";

const API_ORIGIN = "https://api.e-stat.go.jp";
const MAX_RESPONSE_BYTES = 5 * 1024 * 1024;
const RETRYABLE_HTTP_STATUSES = new Set([429, 502, 503, 504]);

// Hash exact identifiers instead of normalizing them into collision-prone paths.
export function estatCredentialPath(serverName, scope) {
  const digest = createHash("sha256")
    .update(JSON.stringify([scope.tenantId, scope.principalType, scope.principalId]))
    .digest("hex");
  return `${serverName}/estat/credentials/${digest}`;
}

function scrubText(value, appId) {
  if (!appId) return value;
  return String(value)
    .replaceAll(appId, "[REDACTED]")
    .replaceAll(encodeURIComponent(appId), "[REDACTED]");
}

function scrub(value, appId) {
  if (typeof value === "string") return scrubText(value, appId);
  if (Array.isArray(value)) return value.map((entry) => scrub(entry, appId));
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, entry]) => [
      scrubText(key, appId),
      key.toLowerCase() === "appid" ? "[REDACTED]" : scrub(entry, appId)
    ]));
  }
  return value;
}

function parseRetryAfter(value) {
  if (!value) return 0;
  const seconds = Number(value);
  const milliseconds = Number.isFinite(seconds)
    ? seconds * 1000
    : Date.parse(value) - Date.now();
  return Math.min(Math.max(milliseconds, 0), 1000);
}

function wait(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

async function readLimitedBody(response, controller) {
  const chunks = [];
  let bytes = 0;
  if (!response.body) return Buffer.alloc(0);
  for await (const chunk of response.body) {
    bytes += chunk.length;
    if (bytes > MAX_RESPONSE_BYTES) {
      controller.abort();
      throw Object.assign(new Error("e-Stat response exceeds 5 MiB"), { status: 502 });
    }
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

function findApiStatus(value) {
  if (!value || typeof value !== "object") return undefined;
  for (const [key, child] of Object.entries(value)) {
    if (key.toUpperCase() === "STATUS") return String(child);
    const found = findApiStatus(child);
    if (found !== undefined) return found;
  }
  return undefined;
}

function parseJsonp(text) {
  const match = /^\s*[A-Za-z_$][\w.$]*\s*\(([\s\S]*)\)\s*;?\s*$/.exec(text);
  if (!match) throw Object.assign(new Error("e-Stat returned invalid JSONP"), { status: 502 });
  try {
    return JSON.parse(match[1]);
  } catch {
    throw Object.assign(new Error("e-Stat returned invalid JSONP"), { status: 502 });
  }
}

function assertApiSuccess(format, body) {
  if (format === "csv") return;
  let status;
  if (format === "json") {
    status = findApiStatus(body);
  } else if (format === "jsonp") {
    status = findApiStatus(parseJsonp(body));
  } else {
    const match = /<STATUS>\s*([^<]+?)\s*<\/STATUS>/i.exec(body);
    status = match?.[1]?.trim();
  }
  if (!status || !["0", "1", "2"].includes(status)) {
    throw Object.assign(
      new Error(status
        ? `e-Stat reported API error (code ${status})`
        : "e-Stat response is missing its documented result status"),
      { status: 502 }
    );
  }
}

function normalizeParameters(operation, format, parameters = {}) {
  if (!parameters || typeof parameters !== "object" || Array.isArray(parameters)) {
    throw Object.assign(new Error("parameters must be an object"), { status: 400 });
  }
  const allowed = new Set(operation.parameters);
  for (const [key, value] of Object.entries(parameters)) {
    if (key === "appId") {
      throw Object.assign(new Error("appId is provisioned from Vault and cannot be supplied"), { status: 400 });
    }
    if (!allowed.has(key)) {
      throw Object.assign(new Error(`Parameter ${key} is not supported by this API version and operation`), { status: 400 });
    }
    const maxLength = key === "statsDatasSpec" ? 100000 : 4000;
    if (typeof value !== "string" || value.length > maxLength) {
      throw Object.assign(new Error(`Parameter ${key} must be a string of at most ${maxLength} characters`), { status: 400 });
    }
  }
  if (format !== "jsonp" && parameters.callback !== undefined) {
    throw Object.assign(new Error("callback is only valid for JSONP output"), { status: 400 });
  }
  if (format === "jsonp" && !parameters.callback) {
    throw Object.assign(new Error("callback is required for JSONP output"), { status: 400 });
  }
  if (parameters.callback && !/^[A-Za-z_$][\w.$]{0,127}$/.test(parameters.callback)) {
    throw Object.assign(new Error("callback must be a valid JavaScript function name"), { status: 400 });
  }
  for (const name of operation.required) {
    if (!parameters[name]) {
      throw Object.assign(new Error(`${name} is required for ${operation.operationId}`), { status: 400 });
    }
  }
  for (const names of operation.requiredOneOf) {
    const present = names.filter((name) => Boolean(parameters[name]));
    if (present.length !== 1) {
      throw Object.assign(new Error(`Exactly one of ${names.join(" or ")} is required`), { status: 400 });
    }
  }
  if (operation.operationId === "postDataset") {
    const processMode = parameters.processMode || "E";
    if (!["E", "D"].includes(processMode)) {
      throw Object.assign(new Error("processMode must be E (create/update) or D (delete)"), { status: 400 });
    }
    if (processMode === "D") {
      if (!parameters.dataSetId) {
        throw Object.assign(new Error("dataSetId is required when processMode is D"), { status: 400 });
      }
    } else {
      const filters = operation.parameters.filter((name) =>
        /^(lv|cd)(Tab|Time|Area|Cat\d{2})/.test(name)
      );
      if (!parameters.statsDataId || !filters.some((name) => parameters[name])) {
        throw Object.assign(new Error("processMode E requires statsDataId and at least one documented filter"), { status: 400 });
      }
      if (parameters.dataSetId && !parameters.statsDataId) {
        throw Object.assign(new Error("Updating a dataset requires statsDataId"), { status: 400 });
      }
    }
  }
  if (operation.operationId === "getStatsDatas") {
    let list;
    try {
      list = JSON.parse(parameters.statsDatasSpec);
    } catch {
      throw Object.assign(new Error("statsDatasSpec must be a JSON-encoded list"), { status: 400 });
    }
    if (!Array.isArray(list) || list.length === 0) {
      throw Object.assign(new Error("statsDatasSpec must be a non-empty JSON list"), { status: 400 });
    }
    const allowedBulkParameters = new Set(ESTAT_BULK_ITEM_PARAMETERS);
    for (const [index, item] of list.entries()) {
      if (!item || typeof item !== "object" || Array.isArray(item)) {
        throw Object.assign(new Error(`statsDatasSpec item ${index + 1} must be an object`), { status: 400 });
      }
      const keys = Object.keys(item);
      if (keys.some((key) => !allowedBulkParameters.has(key))) {
        throw Object.assign(new Error(`statsDatasSpec item ${index + 1} has an unsupported parameter`), { status: 400 });
      }
      const identifiers = ["dataSetId", "statsDataId"].filter((key) => item[key] !== undefined);
      if (identifiers.length !== 1) {
        throw Object.assign(new Error(`statsDatasSpec item ${index + 1} requires exactly one dataSetId or statsDataId`), { status: 400 });
      }
      if (Object.values(item).some((value) =>
        !["string", "number"].includes(typeof value) || String(value).length > 4000
      )) {
        throw Object.assign(new Error(`statsDatasSpec item ${index + 1} values must be bounded strings or numbers`), { status: 400 });
      }
    }
  }
  return parameters;
}

function outputType(format) {
  if (format === "json") return "application/json";
  if (format === "jsonp") return "application/javascript";
  if (format === "csv") return "text/csv";
  return "application/xml";
}

export class EStatClient {
  constructor({ vaultService, serverName, timeoutMs = 15000, fetchImpl = fetch }) {
    this.vaultService = vaultService;
    this.serverName = serverName;
    this.timeoutMs = timeoutMs;
    this.fetchImpl = fetchImpl;
  }

  path(scope) {
    return estatCredentialPath(this.serverName, scope);
  }

  async setCredential(scope, appId) {
    try {
      await this.vaultService.setSecret(this.path(scope), { appId });
    } catch {
      throw Object.assign(new Error("Unable to write e-Stat credential to Vault"), { status: 503 });
    }
    return { configured: true };
  }

  async deleteCredential(scope) {
    try {
      await this.vaultService.deleteSecret(this.path(scope));
    } catch {
      throw Object.assign(new Error("Unable to delete e-Stat credential from Vault"), { status: 503 });
    }
    return { configured: false };
  }

  async credential(scope) {
    try {
      return await this.vaultService.getSecret(this.path(scope));
    } catch (error) {
      if (Number(error?.statusCode ?? error?.response?.statusCode) === 404) return null;
      throw Object.assign(new Error("Unable to read e-Stat credential from Vault"), { status: 503 });
    }
  }

  async request(scope, version, operationId, format, parameters = {}) {
    const operation = getEStatOperation(version, operationId);
    if (!operation || !operation.formats.includes(format)) {
      throw Object.assign(new Error("Unsupported e-Stat version, operation, or output format"), { status: 400 });
    }
    normalizeParameters(operation, format, parameters);
    const appId = (await this.credential(scope))?.appId;
    if (typeof appId !== "string" || !appId) {
      throw Object.assign(new Error("e-Stat application ID is not configured for this principal"), { status: 503 });
    }

    const url = new URL(operation.paths[format], API_ORIGIN);
    const requestParameters = new URLSearchParams();
    for (const [key, value] of Object.entries(parameters)) requestParameters.set(key, value);
    requestParameters.set("appId", appId);
    const isPost = operation.method === "POST";
    const requestUrl = isPost ? url : new URL(`${url.href}?${requestParameters.toString()}`);
    const headers = { Accept: outputType(format) };
    const init = {
      method: operation.method,
      headers,
      redirect: "error"
    };
    if (isPost) {
      headers["content-type"] = "application/x-www-form-urlencoded";
      init.body = requestParameters.toString();
    }

    const attempts = operation.classification === "read-only" ? 2 : 1;
    let response;
    let content;
    for (let attempt = 0; attempt < attempts; attempt += 1) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), this.timeoutMs);
      try {
        response = await this.fetchImpl(requestUrl, { ...init, signal: controller.signal });
        if (!response.ok) {
          const canRetry = attempt + 1 < attempts && RETRYABLE_HTTP_STATUSES.has(response.status);
          const retryDelay = parseRetryAfter(response.headers?.get?.("retry-after"));
          if (canRetry) {
            await response.body?.cancel().catch(() => undefined);
            await wait(retryDelay);
            continue;
          }
          throw Object.assign(new Error(`e-Stat returned HTTP ${response.status}`), { status: 502 });
        }
        content = await readLimitedBody(response, controller);
        break;
      } catch (error) {
        if (error?.status) throw error;
        if (attempt + 1 < attempts) {
          await wait(100);
          continue;
        }
        throw Object.assign(new Error("e-Stat request failed or timed out"), { status: 502 });
      } finally {
        clearTimeout(timer);
      }
    }

    const text = scrubText(content.toString("utf8"), appId);
    let data = text;
    if (format === "json") {
      try {
        data = JSON.parse(content.toString("utf8"));
      } catch {
        throw Object.assign(new Error("e-Stat returned invalid JSON"), { status: 502 });
      }
      assertApiSuccess(format, data);
      data = scrub(data, appId);
    } else if (format === "jsonp") {
      assertApiSuccess(format, text);
    } else if (format === "xml") {
      assertApiSuccess(format, text);
    }

    return {
      version,
      operationId,
      method: operation.method,
      format,
      contentType: response?.headers?.get?.("content-type") ?? outputType(format),
      data
    };
  }
}
