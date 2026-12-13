import dns from "node:dns";
import { syncBuiltinESMExports } from "node:module";
import net from "node:net";
import https from "node:https";

const DNS_OVER_HTTPS_ENDPOINT = "https://cloudflare-dns.com/dns-query";
const dnsOverHttpsHost = new URL(DNS_OVER_HTTPS_ENDPOINT).hostname;
const systemLookup = dns.lookup.bind(dns);

async function queryDns(name, type) {
  const url = new URL(DNS_OVER_HTTPS_ENDPOINT);
  url.searchParams.set("name", name);
  url.searchParams.set("type", type);

  const result = await new Promise((resolve, reject) => {
    const request = https.get({
      hostname: "1.1.1.1",
      port: 443,
      path: `${url.pathname}${url.search}`,
      servername: dnsOverHttpsHost,
      headers: { accept: "application/dns-json", host: dnsOverHttpsHost },
      timeout: 8000,
    }, (response) => {
      let body = "";
      response.setEncoding("utf8");
      response.on("data", (chunk) => { body += chunk; });
      response.on("end", () => {
        if (response.statusCode < 200 || response.statusCode >= 300) {
          reject(new Error(`DNS-over-HTTPS returned HTTP ${response.statusCode}`));
          return;
        }
        try {
          resolve(JSON.parse(body));
        } catch (error) {
          reject(error);
        }
      });
    });
    request.on("timeout", () => request.destroy(new Error("DNS-over-HTTPS request timed out")));
    request.on("error", reject);
  });
  if (result.Status !== 0 || !result.Answer?.length) {
    const error = new Error(`No ${type} DNS record found for ${name}`);
    error.code = result.Status === 3 ? "ENOTFOUND" : "ENODATA";
    throw error;
  }
  return result.Answer.map((answer) => answer.data);
}

function parseSrvRecord(record) {
  const [priority, weight, port, ...hostParts] = record.trim().split(/\s+/);
  return { priority: Number(priority), weight: Number(weight), port: Number(port), name: hostParts.join(" ").replace(/\.$/, "") };
}

function parseTxtRecord(record) {
  const chunks = [...record.matchAll(/"((?:\\.|[^"\\])*)"/g)].map((match) =>
    match[1].replace(/\\([\\"])/g, "$1")
  );
  return chunks.length ? chunks : [record.replace(/^"|"$/g, "")];
}

function withCallback(promise, callback) {
  promise.then((value) => callback(null, value), callback);
}

function resolveSrv(hostname, callback) {
  withCallback(queryDns(hostname, "SRV").then((records) => records.map(parseSrvRecord)), callback);
}

function resolveTxt(hostname, callback) {
  withCallback(queryDns(hostname, "TXT").then((records) => records.map(parseTxtRecord)), callback);
}

async function lookupAll(hostname, requestedFamily = 0) {
  const types = requestedFamily === 4 ? ["A"] : requestedFamily === 6 ? ["AAAA"] : ["A", "AAAA"];
  const answers = await Promise.allSettled(types.map((type) => queryDns(hostname, type)));
  const addresses = [];
  for (let index = 0; index < answers.length; index += 1) {
    const result = answers[index];
    if (result.status === "fulfilled") {
      addresses.push(...result.value.map((address) => ({ address, family: types[index] === "A" ? 4 : 6 })));
    }
  }
  if (!addresses.length) {
    const failure = answers.find((result) => result.status === "rejected");
    throw failure?.reason || Object.assign(new Error(`Could not resolve ${hostname}`), { code: "ENOTFOUND" });
  }
  return addresses;
}

function lookup(hostname, options, callback) {
  if (typeof options === "function") {
    callback = options;
    options = {};
  }
  if (typeof options === "number") options = { family: options };
  options ||= {};

  // The DoH request itself must use the OS resolver to avoid recursing through this fallback.
  if (hostname === dnsOverHttpsHost || net.isIP(hostname)) {
    return systemLookup(hostname, options, callback);
  }

  lookupAll(hostname, options.family || 0).then((addresses) => {
      if (options.all) return addresses;
      return addresses[0];
    }).then((result) => options.all ? callback(null, result) : callback(null, result.address, result.family), callback);
}

dns.resolveSrv = resolveSrv;
dns.resolveTxt = resolveTxt;
dns.promises.resolveSrv = (hostname) => queryDns(hostname, "SRV").then((records) => records.map(parseSrvRecord));
dns.promises.resolveTxt = (hostname) => queryDns(hostname, "TXT").then((records) => records.map(parseTxtRecord));
dns.lookup = lookup;
dns.promises.lookup = (hostname, options = {}) => new Promise((resolve, reject) => {
  lookup(hostname, options, (error, address, family) => {
    if (error) return reject(error);
    resolve(typeof address === "string" ? { address, family } : address);
  });
});

syncBuiltinESMExports();

console.log("[DNS] Using Cloudflare DNS-over-HTTPS fallback");
