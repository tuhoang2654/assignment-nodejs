const { parse } = require("url");

function compilePath(pattern) {
  // Supports "/api/products/:id"
  const keys = [];
  const reSrc = pattern
    .split("/")
    .map((seg) => {
      if (seg.startsWith(":")) {
        keys.push(seg.slice(1));
        return "([^/]+)";
      }
      return seg.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    })
    .join("/");
  const re = new RegExp(`^${reSrc}$`);
  return { re, keys };
}

function createRouter() {
  const routes = [];

  function add(method, pattern, ...handlers) {
    const { re, keys } = compilePath(pattern);
    routes.push({ method: method.toUpperCase(), pattern, re, keys, handlers });
  }

  async function handle(req, res, ctx) {
    const parsed = parse(req.url, true);
    const pathname = parsed.pathname || "/";
    const method = (req.method || "GET").toUpperCase();

    // Tim route dau tien co method va path khop voi request.
    for (const r of routes) {
      if (r.method !== method) continue;
      const m = pathname.match(r.re);
      if (!m) continue;

      // Chuyen cac doan ":id" trong URL thanh ctx.params.id.
      const params = {};
      for (let i = 0; i < r.keys.length; i++) params[r.keys[i]] = m[i + 1];
      const reqCtx = { ...ctx, query: parsed.query || {}, params };

      // Simple middleware chain: handler(req,res,ctx,next)
      let idx = -1;
      const next = async () => {
        idx++;
        const fn = r.handlers[idx];
        if (!fn) return;
        await fn(req, res, reqCtx, next);
      };
      await next();
      return true;
    }
    return false;
  }

  return {
    add,
    get: (p, ...h) => add("GET", p, ...h),
    post: (p, ...h) => add("POST", p, ...h),
    put: (p, ...h) => add("PUT", p, ...h),
    del: (p, ...h) => add("DELETE", p, ...h),
    handle
  };
}

module.exports = { createRouter };

