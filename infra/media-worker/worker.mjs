// The old address stays for installed apps, which refuse redirects; the new one serves the site.
const ORIGINS = new Set(["https://latentheinzels.heinzel.team", "https://latent-heinzels.heinzel.team", "https://latent-heinzels.com"]);
const PREFIX = "/media/";
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Expose-Headers": "Accept-Ranges, Content-Length, Content-Range, ETag, Last-Modified",
};

function objectKey(url) {
  if (!ORIGINS.has(url.origin) || !url.pathname.startsWith(PREFIX)) return null;
  let parts;
  try {
    parts = url.pathname.slice(PREFIX.length).split("/").map(decodeURIComponent);
  } catch {
    return null;
  }
  if (parts.some(p => !p || p === "." || p === ".." || /[/\\\x00-\x1f\x7f]/.test(p))) return null;
  return "media/" + parts.join("/");
}

// Unsupported range sets use the full representation. A valid but unsatisfiable range returns 416.
function byteRange(header, size) {
  const match = /^bytes=(\d*)-(\d*)$/i.exec(header ?? "");
  if (!match || (!match[1] && !match[2])) return null;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  return start > end ? { unsatisfiable: true } : { offset: start, length: end - start + 1 };
}

function tagsMatch(header, tag, weak) {
  if (header.trim() === "*") return true;
  return (header.match(/(?:W\/)?"[^"]*"/g) ?? []).some(value => (weak ? value.replace(/^W\//, "") : value) === tag);
}

function headersFor(object) {
  const headers = new Headers(cors);
  object.writeHttpMetadata(headers);
  headers.set("Content-Type", headers.get("Content-Type") || "application/octet-stream");
  headers.set("Content-Length", String(object.size));
  headers.set("ETag", object.httpEtag);
  headers.set("Last-Modified", object.uploaded.toUTCString());
  headers.set("Accept-Ranges", "bytes");
  headers.set("X-Content-Type-Options", "nosniff");
  const caching = headers.get("Cache-Control") || "public, max-age=0, must-revalidate";
  headers.set("Cache-Control", caching + ", no-transform");
  return headers;
}

function empty(status, additions = {}) {
  return new Response(null, {status, headers: {...cors, ...additions}});
}

export default {
  async fetch(request, env) {
    const key = objectKey(new URL(request.url));
    if (!key) return empty(404);
    if (request.method === "OPTIONS") {
      return empty(204, {
        "Access-Control-Allow-Methods": "GET, HEAD",
        "Access-Control-Allow-Headers": "Range, If-Range, If-Match, If-None-Match, If-Modified-Since, If-Unmodified-Since",
        "Access-Control-Max-Age": "600",
      });
    }
    if (request.method !== "GET" && request.method !== "HEAD") return empty(405, {Allow: "GET, HEAD, OPTIONS"});
    const input = request.headers;
    for (let attempt = 0; attempt < 2; attempt++) {
      const object = await env.ALBUMS.head(key);
      if (!object) return empty(404);
      const headers = headersFor(object);
      const tag = object.httpEtag;
      const modified = Date.parse(headers.get("Last-Modified"));
      const match = input.get("If-Match");
      const none = input.get("If-None-Match");
      if (match !== null ? !tagsMatch(match, tag, false) : modified > Date.parse(input.get("If-Unmodified-Since"))) {
        return empty(412, {ETag: tag});
      }
      if (none !== null ? tagsMatch(none, tag, true) : modified <= Date.parse(input.get("If-Modified-Since"))) {
        headers.delete("Content-Length");
        return new Response(null, {status: 304, headers});
      }
      if (request.method === "HEAD") return new Response(null, {headers});
      // R2 upload timestamps have subsecond precision; the HTTP date alone cannot identify same-second replacements.
      const validator = input.get("If-Range");
      const range = validator === null || validator === tag ? byteRange(input.get("Range"), object.size) : null;
      if (range?.unsatisfiable) return empty(416, {"Content-Range": "bytes */" + object.size, "Accept-Ranges": "bytes", ETag: tag});
      const result = await env.ALBUMS.get(key, {onlyIf: {etagMatches: object.etag}, ...(range && {range})});
      if (!result) return empty(404);
      if (!result.body || result.version !== object.version) {
        await result.body?.cancel();
        continue;
      }
      if (range) {
        headers.set("Content-Range", "bytes " + range.offset + "-" + (range.offset + range.length - 1) + "/" + object.size);
        headers.set("Content-Length", String(range.length));
      }
      return new Response(result.body, {status: range ? 206 : 200, headers, encodeBody: "manual"});
    }
    return empty(503, {"Retry-After": "1"});
  },
};
