/**
 * Checks the production build: run `npm run build`, then `npm test`.
 * Starts the site with a fake local mail server, so no real email is sent.
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import http from "node:http";

const PORT = 3211;
const PORT_OFF = 3212; // same site without a mail password
const SMTP = 3225;
const LIVE = "https://kmgrowth.in";
const PAGE_CACHE = ".next/server/route-cache";
let failures = 0;
const check = (name, ok, detail = "") => {
  if (!ok) failures++;
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok || !detail ? "" : ` — ${detail}`}`);
};

// Fake mail server: accepts everything except messages containing REJECT-ME.
const mails = [];
const smtp = net.createServer((s) => {
  let buf = "";
  let inData = false;
  s.on("error", () => {});
  s.write("220 test\r\n");
  s.on("data", (d) => {
    buf += d;
    for (;;) {
      const end = inData ? buf.indexOf("\r\n.\r\n") : buf.indexOf("\r\n");
      if (end < 0) return;
      const chunk = buf.slice(0, end);
      buf = buf.slice(end + (inData ? 5 : 2));
      if (inData) {
        inData = false;
        if (chunk.includes("REJECT-ME")) s.write("554 rejected\r\n");
        else {
          mails.push(chunk);
          s.write("250 ok\r\n");
        }
      } else if (/^EHLO/i.test(chunk)) s.write("250-test\r\n250 AUTH PLAIN\r\n");
      else if (/^AUTH/i.test(chunk)) s.write("235 ok\r\n");
      else if (/^DATA/i.test(chunk)) {
        inData = true;
        s.write("354 go\r\n");
      } else if (/^QUIT/i.test(chunk)) s.end("221 bye\r\n");
      else s.write("250 ok\r\n");
    }
  });
});

const start = (port, env) =>
  spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(port)], {
    env: { ...process.env, ...env },
    stdio: "ignore",
  });

// node:http lets us set the Host header, which fetch does not.
const get = (path, headers = {}, port = PORT) =>
  new Promise((resolve, reject) => {
    http
      .get({ host: "127.0.0.1", port, path, headers }, (res) => {
        let body = "";
        res.setEncoding("utf8");
        res.on("data", (d) => (body += d));
        res.on("end", () => resolve({ status: res.statusCode, location: res.headers.location, body }));
      })
      .on("error", reject);
  });

const ready = async (port) => {
  for (let i = 0; i < 60; i++) {
    try {
      await get("/robots.txt", {}, port);
      return;
    } catch {
      await new Promise((r) => setTimeout(r, 500));
    }
  }
  throw new Error("The site did not start. Run `npm run build` first.");
};

const good = {
  name: "Test Person",
  email: "test@example.com",
  organisation: "",
  type: "growth",
  message: "This is a test enquiry with enough detail.",
  consent: true,
  website: "",
  elapsedMs: 9000,
};
let visitor = 0;
const post = async (body, { port = PORT, ip = `10.0.0.${++visitor}` } = {}) => {
  const res = await fetch(`http://127.0.0.1:${port}/api/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "cf-connecting-ip": ip },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
  return { status: res.status, ...(await res.json()) };
};

async function contactForm() {
  const sent = await post(good);
  check("form: valid enquiry is delivered", sent.status === 200 && sent.ok === true && mails.length === 1, JSON.stringify(sent));
  check("form: reply goes to the visitor", /Reply-To:.*test@example\.com/i.test(mails[0] ?? ""));

  const before = mails.length;
  const bad = [
    ["missing name", { ...good, name: "" }, 422],
    ["bad email", { ...good, email: "nope" }, 422],
    ["unknown enquiry type", { ...good, type: "x" }, 422],
    ["short message", { ...good, message: "hi" }, 422],
    ["no consent", { ...good, consent: false }, 422],
    ["hidden field filled", { ...good, website: "spam" }, 400],
    ["sent too fast", { ...good, elapsedMs: 500 }, 400],
    ["no timing", { ...good, elapsedMs: undefined }, 400],
    ["invalid JSON", "{", 400],
    ["null body", "null", 400],
    ["mail server rejects", { ...good, message: "REJECT-ME please, this must fail." }, 502],
  ];
  for (const [name, body, status] of bad) {
    const r = await post(body);
    check(`form: ${name} → ${status}, no success`, r.status === status && r.ok === false && Boolean(r.error), JSON.stringify(r));
  }
  check("form: none of those sent an email", mails.length === before);

  const inject = await post({ ...good, name: "Eve\r\nBcc: victim@example.com" });
  check("form: header injection is neutralised", inject.ok && !/^Bcc:/im.test(mails.at(-1)));

  const many = [];
  for (let i = 0; i < 6; i++) many.push(await post(good, { ip: "10.9.9.9" }));
  check("form: 6th message in 10 minutes is blocked", many[4].status === 200 && many[5].status === 429);

  const off = await post(good, { port: PORT_OFF });
  check("form: without a password → 503, no success", off.status === 503 && off.ok === false);
  const notice = "awaiting setup";
  check("contact page: setup notice only without a password", (await get("/contact", {}, PORT_OFF)).body.includes(notice) && !(await get("/contact")).body.includes(notice));
}

async function redirects() {
  const map = { "/index.html": "/", "/about.html": "/about", "/offerings.html": "/work-with-me", "/challenges.html": "/work-with-me", "/connect.html": "/contact" };
  const www = [{ Host: "www.kmgrowth.in" }, { "x-forwarded-host": "www.kmgrowth.in" }];
  const same = (loc, path) => loc && new URL(loc, LIVE).href === new URL(path, LIVE).href;
  for (const [from, to] of Object.entries(map)) {
    const r = await get(from, { Host: "kmgrowth.in" });
    check(`redirect: ${from} → ${to}`, r.status === 308 && same(r.location, to), `${r.status} ${r.location}`);
    check(`redirect: ${to} is final`, (await get(to, { Host: "kmgrowth.in" })).status === 200);
    for (const h of www) {
      const w = await get(from, h);
      check(`redirect: www${from} in one step (${Object.keys(h)[0]})`, w.status === 308 && w.location.startsWith(LIVE) && same(w.location, to), `${w.status} ${w.location}`);
    }
  }
  for (const path of ["/", "/about", "/work-with-me/growth-advisory", "/contact?type=growth"]) {
    for (const h of www) {
      const w = await get(path, h);
      check(`redirect: www${path} (${Object.keys(h)[0]})`, w.status === 308 && w.location.startsWith(LIVE) && same(w.location, path), `${w.status} ${w.location}`);
    }
  }
}

async function pagesAndArticles() {
  const sitemap = (await get("/sitemap.xml")).body;
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  const articles = fs
    .readdirSync("content/insights")
    .filter((f) => f.endsWith(".md") && !f.startsWith("_"))
    .map((f) => ({ path: `/insights/${f.slice(0, -3)}`, src: fs.readFileSync(`content/insights/${f}`, "utf8") }))
    .map((a) => ({ ...a, published: /^status: published/m.test(a.src), date: a.src.match(/^(?:updated): (\S+)/m)?.[1] ?? a.src.match(/^date: (\S+)/m)[1] }));
  const home = (await get("/")).body;
  const list = (await get("/insights")).body;

  for (const a of articles) {
    const r = await get(a.path);
    if (a.published) {
      const ok = r.status === 200 && !/noindex/.test(r.body) && !/awaiting the author|awaiting author/i.test(r.body);
      check(`published: ${a.path} is indexable, no draft label`, ok, String(r.status));
      check(`published: ${a.path} is listed, in the sitemap with its date`, list.includes(a.path) && sitemap.replace(/\s/g, "").includes(`${a.path}</loc><lastmod>${a.date}`));
    } else {
      const og = await get(`${a.path}/opengraph-image`);
      const ok = r.status === 404 && og.status === 404 && !urls.includes(a.path) && !home.includes(a.path) && !list.includes(a.path) && !home.includes(a.path.slice(10));
      check(`draft: ${a.path} is not public`, ok, `${r.status} ${og.status}`);
    }
  }
  const any = articles.some((a) => a.published);
  check("insights page indexable and in the menu only when it has articles", any === !/noindex/.test(list) && any === urls.includes("/insights") && any === home.includes('href="/insights"'));

  // Crawl every internal link.
  const seen = new Map();
  const queue = [...new Set(["/", ...urls])];
  const broken = [];
  while (queue.length) {
    const path = queue.shift();
    if (seen.has(path)) continue;
    const r = await get(path);
    seen.set(path, r.body);
    if (r.status !== 200) broken.push(`${path} ${r.status}`);
    for (const m of r.body.matchAll(/(?:href|src)="(\/[^"#]*)(?:#[^"]*)?"/g)) {
      const next = m[1].replaceAll("&amp;", "&");
      if (!seen.has(next) && !next.startsWith("//")) queue.push(next);
    }
  }
  check(`links: ${seen.size} internal addresses, none broken`, broken.length === 0, broken.join(", "));

  const titles = new Map();
  const descs = new Map();
  for (const path of urls) {
    const html = seen.get(path);
    const title = html.match(/<title>([^<]*)/)?.[1];
    const desc = html.match(/<meta name="description" content="([^"]*)"/)?.[1];
    check(`seo: ${path} has unique title and description`, title && desc && !titles.has(title) && !descs.has(desc), `${title} / ${desc}`);
    titles.set(title, path);
    descs.set(desc, path);
    check(`seo: ${path} canonical, one h1, indexable`, html.includes(`rel="canonical" href="${LIVE}${path === "/" ? "" : path}"`) && html.match(/<h1[ >]/g)?.length === 1 && !/content="noindex/.test(html));
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
    let valid = blocks.length > 0;
    for (const b of blocks) {
      try {
        JSON.parse(b[1]);
      } catch {
        valid = false;
      }
      if (/aggregateRating|"Review"/.test(b[1])) valid = false;
    }
    check(`seo: ${path} structured data is valid, no ratings`, valid);
    check(`analytics: ${path} loads the tag once`, (html.match(/gtag\('config'/g)?.length ?? 0) <= 1 && html.includes("G-VB2WTS2LCT"));
  }
}

const servers = [];
try {
  await new Promise((r) => smtp.listen(SMTP, "127.0.0.1", r));
  // Leftover from an earlier release: the site must remove it when it starts.
  fs.mkdirSync(PAGE_CACHE, { recursive: true });
  fs.writeFileSync(`${PAGE_CACHE}/old-release.html`, "old");
  servers.push(
    start(PORT, { GMAIL_APP_PASSWORD: "test", SMTP_HOST: "127.0.0.1", SMTP_PORT: String(SMTP), NEXT_PUBLIC_SITE_URL: "" }),
    start(PORT_OFF, { GMAIL_APP_PASSWORD: "", NEXT_PUBLIC_SITE_URL: "" }),
  );
  await Promise.all([ready(PORT), ready(PORT_OFF)]);
  await Promise.all([contactForm(), redirects(), pagesAndArticles()]);
  check("pages saved by an earlier release are removed, none saved since", !fs.existsSync(PAGE_CACHE));
} finally {
  servers.forEach((s) => s.kill());
  smtp.close();
}
console.log(failures ? `\n${failures} check(s) failed` : "\nAll checks passed");
process.exit(failures ? 1 : 0);
