#!/usr/bin/env node
/* Ruang Rasa — static site build (P7 v1)
 *
 * Dependency-free. Reads content/site.json, renders six HTML pages from the
 * approved P5 section order and the P6 design system, copies the stylesheet,
 * interaction script, tokens and licensed fonts into public/.
 *
 * Usage: node build.mjs
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const outDir = process.env.SITE_OUT
  ? path.resolve(root, process.env.SITE_OUT)
  : path.join(root, "public");
const srcDir = path.join(root, "src");
const contentFile = process.env.SITE_CONTENT
  ? path.resolve(root, process.env.SITE_CONTENT)
  : path.join(root, "content", "site.json");
const content = JSON.parse(fs.readFileSync(contentFile, "utf8"));
const localTokens = path.join(srcDir, "tokens.css");
const tokensPath = fs.existsSync(localTokens)
  ? localTokens
  : path.join(root, "..", "design-system", "tokens.css");

const esc = (value) =>
  String(value == null ? "" : value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const pages = content.pages;
const byId = Object.fromEntries(pages.map((page) => [page.id, page]));
const navPages = pages;

const buildDate = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Jakarta",
}).format(new Date());

/* ---------- shared fragments ---------- */

function directionsAction(extraClass = "") {
  if (content.business.mapsUrl) {
    return `<a class="action action--primary ${extraClass}" href="${esc(content.business.mapsUrl)}" target="_blank" rel="noopener">Petunjuk Arah</a>`;
  }
  return `<button class="action action--primary ${extraClass}" type="button" disabled>Petunjuk Arah</button>`;
}

const formatPrice = (value) =>
  typeof value === "number" ? `Rp ${new Intl.NumberFormat("id-ID").format(value)}` : null;

function addressBlock() {
  if (!content.business.address) {
    return notice("Belum dikonfirmasi", "Alamat lengkap belum tersedia.");
  }
  const area = content.business.area ? `<p class="muted">${esc(content.business.area)}</p>` : "";
  return `<address class="address">${esc(content.business.address)}</address>${area}`;
}

function hoursTable() {
  const hours = Array.isArray(content.business.hours) ? content.business.hours : [];
  if (hours.length === 0) {
    const days = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
    return `<table class="hours-table">
            <caption>Jam buka per hari belum diverifikasi.</caption>
            <tbody>
              ${days
                .map(
                  (day) =>
                    `<tr><th scope="row">${esc(day)}</th><td>Belum dikonfirmasi</td></tr>`,
                )
                .join("\n              ")}
            </tbody>
          </table>`;
  }
  return `<table class="hours-table">
            <caption>${content.business.hoursLastVerified ? `Terakhir diverifikasi ${esc(content.business.hoursLastVerified)}.` : "Tanggal verifikasi belum tersedia."}</caption>
            <tbody>
              ${hours
                .map(
                  (row) =>
                    `<tr><th scope="row">${esc(row.day)}</th><td>${row.closed ? "Tutup" : `${esc(row.open)}–${esc(row.close)}`}</td></tr>`,
                )
                .join("\n              ")}
            </tbody>
          </table>`;
}

function whatsappAction() {
  if (content.business.whatsapp) {
    return `<a class="action action--primary" href="https://wa.me/${esc(content.business.whatsapp.replace(/[^0-9]/g, ""))}" target="_blank" rel="noopener">Chat lewat WhatsApp</a>`;
  }
  return `<button class="action action--primary" type="button" disabled>Chat lewat WhatsApp</button>`;
}

function instagramLink() {
  if (content.business.instagramUrl) {
    return `<a class="action action--secondary" href="${esc(content.business.instagramUrl)}" target="_blank" rel="noopener">Buka Instagram</a>`;
  }
  return `<button class="action action--secondary" type="button" disabled>Buka Instagram</button>`;
}

function photoFigure(photo, extraClass = "") {
  const ratio = photo.ratio ? ` photo--${esc(photo.ratio)}` : "";
  return `<figure class="photo ${extraClass}${ratio}">
        <img src="${esc(photo.file)}" alt="${esc(photo.alt || photo.caption || "Foto contoh")}" loading="${content.demo ? "eager" : "lazy"}" width="800" height="600">
        <figcaption>
          <span>${esc(photo.caption || "")}</span>
          ${content.demo ? '<span class="photo__credit">Foto contoh · Unsplash</span>' : ""}
        </figcaption>
      </figure>`;
}

function notice(label, text) {
  return `<div class="notice"><span class="notice__label">${esc(label)}</span><p>${esc(text)}</p></div>`;
}

function siteHeader(currentId) {
  const nav = navPages
    .map(
      (page) =>
        `<li><a href="${esc(page.path)}"${page.id === currentId ? ' aria-current="page"' : ""}>${esc(page.navLabel)}</a></li>`,
    )
    .join("\n            ");

  const panelNav = navPages
    .map(
      (page) =>
        `<li><a href="${esc(page.path)}"${page.id === currentId ? ' aria-current="page"' : ""}>${esc(page.navLabel)}</a></li>`,
    )
    .join("\n          ");

  const statusBar = content.demo
    ? `<div class="preview-strip">
      <div class="container"><span class="preview-badge"><span class="preview-badge__dot" aria-hidden="true"></span>Mode Pratinjau — Data Contoh</span></div>
    </div>`
    : content.status === "blocked"
      ? `<div class="preview-bar">
      <div class="container">Pratinjau internal — konten belum lengkap dan belum disetujui untuk terbit.</div>
    </div>`
      : "";
  return `${statusBar}
    <a class="skip-link" href="#main">Lewati ke konten utama</a>
    <header class="site-header">
      <div class="container header-inner">
        <a class="wordmark" href="index.html">Ruang Rasa</a>
        <nav class="primary-nav" aria-label="Navigasi utama">
          <ul>
            ${nav}
          </ul>
        </nav>
        <div class="header-actions">
          ${directionsAction()}
          <button class="menu-toggle" type="button" data-menu-toggle aria-controls="menu-panel" aria-expanded="false">Menu</button>
        </div>
      </div>
    </header>
    <div class="menu-panel" id="menu-panel" hidden>
      <div class="menu-panel__top">
        <span class="wordmark">Ruang Rasa</span>
      </div>
      <nav aria-label="Navigasi seluler">
        <ul>
          ${panelNav}
        </ul>
      </nav>
      <div class="panel-extra">
        <button class="action action--primary" type="button" disabled>Petunjuk Arah</button>
        <p class="note">Tautan petunjuk arah, WhatsApp, dan Instagram aktif setelah alamat serta akun resmi dikonfirmasi.</p>
      </div>
      <button class="menu-toggle menu-panel__close" type="button" data-menu-close>Tutup</button>
    </div>`;
}

function siteFooter() {
  const nav = navPages
    .map((page) => `<li><a href="${esc(page.path)}">${esc(page.navLabel)}</a></li>`)
    .join("\n            ");

  return `<footer class="site-footer">
      <div class="container">
        <div class="footer-grid">
          <div>
            <h2>Ruang Rasa</h2>
            <p class="muted">Kafe dan casual dining di Bandung.</p>
          </div>
          <nav class="footer-nav" aria-label="Navigasi kaki halaman">
            <h2>Navigasi</h2>
            <ul>
            ${nav}
            </ul>
          </nav>
          <div>
            <h2>Kontak</h2>
            ${
              content.business.whatsapp || content.business.instagramUrl
                ? `<p class="muted">${content.business.whatsapp ? `WhatsApp: ${esc(content.business.whatsapp)}` : "WhatsApp belum dikonfirmasi."}</p>
            <p class="muted">${content.business.instagramUrl ? "Instagram tersedia." : "Instagram belum dikonfirmasi."}</p>`
                : '<p class="muted">WhatsApp dan Instagram belum dikonfirmasi.</p>'
            }
            <p class="muted">${content.business.address ? esc(content.business.address) : "Alamat dan jam buka belum dikonfirmasi."}</p>
          </div>
        </div>
        ${content.demo
          ? ""
          : `<p class="footer-status">Konten yang ditandai “belum dikonfirmasi” belum diverifikasi oleh pemilik dan tidak boleh dianggap resmi. Pratinjau dibangun ${esc(buildDate)}.</p>`}
      </div>
    </footer>`;
}

function layout(page, main) {
  return `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(page.title)}</title>
  <meta name="description" content="${esc(page.description)}">
  <meta name="robots" content="noindex, nofollow">
  <meta name="theme-color" content="#F6F1E7">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="id_ID">
  <meta property="og:title" content="${esc(page.title)}">
  <meta property="og:description" content="${esc(page.description)}">
  <link rel="icon" href="favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="tokens.css">
  <link rel="stylesheet" href="styles.css">
  <script src="app.js" defer></script>
</head>
<body data-page="${esc(page.id)}">
  ${siteHeader(page.id)}
  <main id="main">
${main}
  </main>
  ${siteFooter()}
</body>
</html>
`;
}

/* ---------- page builders ---------- */

function homePage() {
  const allGroups = content.menu.sections.flatMap((section) => section.groups);
  const countFor = (ids) =>
    ids.reduce((total, id) => {
      const group = allGroups.find((item) => item.id === id);
      return total + (group && Array.isArray(group.items) ? group.items.length : 0);
    }, 0);

  const categories = [
    ["Kopi", ["kopi"]],
    ["Non-Kopi", ["non-kopi"]],
    ["Makanan Utama", ["makanan-utama"]],
    ["Camilan dan Pembuka", ["camilan"]],
    ["Dessert", ["dessert"]],
  ];

  const categoryList = categories
    .map(([name, ids]) => {
      const count = countFor(ids);
      const status = count > 0 ? `${count} pilihan` : "Belum dikonfirmasi";
      return `<li><span class="category-name">${esc(name)}</span><span class="category-status">${esc(status)}</span></li>`;
    })
    .join("\n            ");

  const pairings = Array.isArray(content.pairings) ? content.pairings : [];
  const firstPairing = pairings[0];
  const hasMenuItems = allGroups.some((group) => Array.isArray(group.items) && group.items.length > 0);
  const heroPhoto = content.copy && content.copy.heroPhoto ? content.copy.heroPhoto : null;

  const photos = Array.isArray(content.photos) ? content.photos : [];
  const photoIndex = Object.fromEntries(photos.map((photo) => [photo.file, photo]));
  const homeGallery = (content.copy && Array.isArray(content.copy.homeGallery) ? content.copy.homeGallery : [])
    .map((file) => (typeof file === "string" ? photoIndex[file] : file))
    .filter(Boolean);

  const pairingSlots =
    pairings.length > 0
      ? pairings
          .map(
            (pair, index) => `<article class="pairing-row">
            <div class="pairing-row__media">${photoFigure(
              { file: pair.photo, alt: pair.alt, caption: pair.food, ratio: "landscape" },
            )}</div>
            <div class="pairing-row__body">
              <p class="eyebrow">Pasangan ${String(index + 1).padStart(2, "0")}</p>
              <div class="hero-pairing">
                <span class="pair-word">Makanan<span class="pair-name pair-name--filled">${esc(pair.food)}</span></span>
                <span class="pair-rule" aria-hidden="true"></span>
                <span class="pair-word">Minuman<span class="pair-name pair-name--filled">${esc(pair.drink)}</span></span>
              </div>
              ${pair.caption ? `<p class="note">${esc(pair.caption)}</p>` : ""}
            </div>
          </article>`,
          )
          .join("\n          ")
      : [1, 2]
          .map(
            () => `<div class="pairing-slot">
            <span class="notice__label">Pasangan</span>
            <div class="hero-pairing">
              <span class="pair-word">Makanan<span class="pair-name">Belum dikonfirmasi</span></span>
              <span class="pair-rule" aria-hidden="true"></span>
              <span class="pair-word">Minuman<span class="pair-name">Belum dikonfirmasi</span></span>
            </div>
            <p class="note">Nama pasangan dan foto akan diisi setelah menu dikonfirmasi.</p>
          </div>`,
          )
          .join("\n          ");

  const galleryStrip =
    homeGallery.length > 0
      ? `<div class="gallery-strip">
            ${homeGallery.map((photo) => photoFigure({ ...photo, ratio: "landscape" })).join("\n            ")}
          </div>`
      : "";

  return `<section class="hero">
        <div class="container hero-grid">
          <div class="hero-copy">
            <p class="eyebrow">Kafe dan casual dining</p>
            <h1>Makan dan ngopi, satu kunjungan</h1>
            ${content.copy && content.copy.homeLead ? `<p class="lead">${esc(content.copy.homeLead)}</p>` : ""}
            <div class="action-row hero-actions">
              ${directionsAction()}
              <a class="action action--secondary" href="menu.html">Lihat Menu</a>
            </div>
            <p class="note">${content.business.mapsUrl ? "Alamat lengkap dan jam buka ada di halaman Lokasi." : "Petunjuk arah aktif setelah alamat resmi dikonfirmasi."}</p>
          </div>
          ${
            heroPhoto
              ? photoFigure({ ...heroPhoto, ratio: "portrait" }, "hero-photo")
              : `<aside class="hero-aside">
            <p class="eyebrow">Pasangan pilihan</p>
            <div class="hero-pairing">
              <span class="pair-word">Makanan<span class="pair-name${firstPairing ? " pair-name--filled" : ""}">${firstPairing ? esc(firstPairing.food) : "Belum dikonfirmasi"}</span></span>
              <span class="pair-rule" aria-hidden="true"></span>
              <span class="pair-word">Minuman<span class="pair-name${firstPairing ? " pair-name--filled" : ""}">${firstPairing ? esc(firstPairing.drink) : "Belum dikonfirmasi"}</span></span>
            </div>
            <p class="note">${firstPairing && firstPairing.caption ? esc(firstPairing.caption) : "Satu hidangan dan satu minuman akan ditampilkan berpasangan setelah menu disetujui."}</p>
          </aside>`
          }
        </div>
      </section>

      <section class="band band--surface">
        <div class="container section-grid">
          <div class="section-head">
            <p class="eyebrow">Menu</p>
            <h2>Apa yang kami sajikan</h2>
            ${content.copy && content.copy.categoriesLead ? `<p class="lead measure">${esc(content.copy.categoriesLead)}</p>` : ""}
            <div class="action-row">
              <a class="action action--secondary" href="menu.html">Lihat Menu</a>
            </div>
          </div>
          <div>
            ${hasMenuItems ? "" : notice("Status konten", "Nama item dan harga belum dikonfirmasi. Kategori di bawah mengikuti menu yang dilaporkan pemilik.")}
            <ul class="category-list">
              ${categoryList}
            </ul>
          </div>
        </div>
      </section>

      <section class="band">
        <div class="container">
          <div class="section-head">
            <p class="eyebrow">Dari dapur</p>
            <h2>Pasangan pilihan</h2>
            ${content.copy && content.copy.pairingLead ? `<p class="lead measure">${esc(content.copy.pairingLead)}</p>` : ""}
          </div>
          <div class="pairing-list">
          ${pairingSlots}
          </div>
        </div>
      </section>

      <section class="band band--surface">
        <div class="container split-grid">
          <div>
            <p class="eyebrow">Kunjungan</p>
            <h2>Lokasi dan jam buka</h2>
            <h3>Alamat</h3>
            ${addressBlock()}
            <div class="action-row">
              ${directionsAction()}
              <a class="action action--tertiary" href="lokasi.html">Lokasi dan jam buka</a>
            </div>
          </div>
          <div>
            <h3>Jam buka</h3>
            ${hoursTable()}
          </div>
        </div>
      </section>

      <section class="band band--tight">
        <div class="container">
          <div class="section-head section-head--inline">
            <div>
              <p class="eyebrow">Suasana</p>
              <h2>Lihat lebih dekat</h2>
            </div>
            <div class="action-row">
              <a class="action action--tertiary" href="galeri.html">Buka Galeri</a>
              ${content.business.instagramUrl ? instagramLink() : ""}
            </div>
          </div>
          ${galleryStrip}
        </div>
      </section>`;
}

function menuItem(item, index, list) {
  const price = formatPrice(item.price);
  const flag = item.signature ? ' <span class="menu-item__flag">Pilihan</span>' : "";
  const total = Array.isArray(list) ? list.length : 1;
  const feature = total % 2 === 1 && index === 0 ? " menu-card--feature" : "";
  return `<li class="menu-card${feature}">
                ${item.image ? `<figure class="menu-card__media"><img src="${esc(item.image)}" alt="${esc(item.imageAlt || item.name)}" loading="${content.demo ? "eager" : "lazy"}" width="640" height="480"></figure>` : ""}
                <div class="menu-card__body">
                  <div class="menu-card__head">
                    <h3 class="menu-card__name">${esc(item.name)}${flag}</h3>
                    <span class="menu-card__price">${price ? price : "Harga belum tersedia"}</span>
                  </div>
                  ${item.description ? `<p class="menu-card__desc">${esc(item.description)}</p>` : ""}
                  ${item.priceNote ? `<p class="menu-card__note">${esc(item.priceNote)}</p>` : ""}
                </div>
              </li>`;
}

function menuPage() {
  const sectionMeta = [
    { id: "S-07", heading: "Kopi dan non-kopi", groups: ["kopi", "non-kopi"] },
    { id: "S-08", heading: "Makanan utama", groups: ["makanan-utama"] },
    { id: "S-09", heading: "Camilan dan pembuka", groups: ["camilan"] },
    { id: "S-10", heading: "Dessert", groups: ["dessert"] },
  ];

  const allGroups = content.menu.sections.flatMap((section) => section.groups);
  const hasMenu = allGroups.some((group) => Array.isArray(group.items) && group.items.length > 0);

  const intro =
    content.menu.intro || content.menu.priceNote || content.menu.lastUpdated
      ? `<div class="measure">
            ${content.menu.intro ? `<p class="lead">${esc(content.menu.intro)}</p>` : ""}
            ${content.menu.priceNote ? `<p class="note">${esc(content.menu.priceNote)}</p>` : ""}
            ${content.menu.lastUpdated ? `<p class="note">${content.demo ? "Tanggal contoh: " : "Diperbarui "}${esc(content.menu.lastUpdated)}.</p>` : ""}
          </div>`
      : notice(
          "Belum dikonfirmasi",
          "Daftar menu, deskripsi, dan harga belum diberikan oleh pemilik. Halaman ini tidak menampilkan harga atau item yang belum diverifikasi.",
        );

  const sections = sectionMeta
    .map((meta, index) => {
      const groups = meta.groups
        .map((groupId) => {
          const group = allGroups.find((item) => item.id === groupId);
          const label = group && group.name ? group.name : null;
          const heading =
            label && label.toLowerCase() !== meta.heading.toLowerCase()
              ? `<h3 class="menu-group__title">${esc(label)}</h3>`
              : "";
          const items = group && Array.isArray(group.items) ? group.items : [];
          const body =
            items.length > 0
              ? `<ul class="menu-grid">
                ${items.map(menuItem).join("\n                ")}
              </ul>`
              : `<div class="menu-empty"><p>Item, deskripsi, dan harga belum dikonfirmasi.</p></div>`;
          return `<div class="menu-group" id="${esc(groupId)}">
              ${heading}
              ${body}
            </div>`;
        })
        .join("\n            ");

      return `<section class="menu-section" id="${esc(meta.id.toLowerCase())}">
          <div class="container">
            <div class="section-head section-head--inline">
              <div>
                <p class="eyebrow">${String(index + 1).padStart(2, "0")}</p>
                <h2>${esc(meta.heading)}</h2>
              </div>
            </div>
            ${groups}
          </div>
        </section>`;
    })
    .join("\n");

  return `<section class="band band--tight">
        <div class="container">
          <h1>Menu Ruang Rasa</h1>
          ${intro}
          ${hasMenu ? "" : '<p class="note">Harga dalam Rupiah dan tanggal pembaruan terakhir akan dicantumkan setelah menu resmi diterima.</p>'}
        </div>
      </section>

      ${sections}

      <section class="band band--surface">
        <div class="container">
          <h2>Masih ada pertanyaan?</h2>
          ${content.business.whatsapp ? `<p class="lead">${content.demo ? "Punya pertanyaan tentang menu atau ketersediaan? Hubungi kami lewat WhatsApp." : "Hubungi kami lewat WhatsApp."}</p>` : notice("Belum dikonfirmasi", "Nomor WhatsApp dan tautan petunjuk arah belum tersedia.")}
          <div class="action-row">
            ${whatsappAction()}
            ${directionsAction()}
          </div>
        </div>
      </section>`;
}

function aboutPage() {
  const about = (content.copy && content.copy.about) || null;
  const occasions = about && Array.isArray(about.occasions) ? about.occasions : [];
  const introPhoto = about && about.introPhoto ? about.introPhoto : null;
  const servingPhoto = about && about.servingPhoto ? about.servingPhoto : null;

  return `<section class="hero">
        <div class="container split-grid split-grid--hero">
          <div>
            <p class="eyebrow">Tentang kami</p>
            <h1>Tentang Ruang Rasa</h1>
            ${about && about.intro ? `<p class="lead measure">${esc(about.intro)}</p>` : notice("Belum dikonfirmasi", "Teks perkenalan belum disetujui. Halaman ini tidak memuat sejarah, penghargaan, atau klaim yang belum terverifikasi.")}
          </div>
          ${introPhoto ? photoFigure({ ...introPhoto, ratio: "portrait" }, "split-media__photo") : ""}
        </div>
      </section>

      <section class="band band--surface">
        <div class="container split-grid split-grid--reverse">
          <div>
            <p class="eyebrow">Dapur</p>
            <h2>Cara kami menyajikan</h2>
            ${about && about.serving ? `<p class="measure">${esc(about.serving)}</p>` : notice("Belum dikonfirmasi", "Penjelasan tentang kombinasi makanan dan kopi belum disetujui.")}
            <p class="note">${about && about.serving ? "Kategori menu: kopi, non-kopi, makanan utama, camilan, dan dessert." : "Struktur ini akan merujuk pada kategori menu: kopi, non-kopi, makanan utama, camilan, dan dessert."}</p>
          </div>
          ${servingPhoto ? photoFigure({ ...servingPhoto, ratio: "landscape" }, "split-media__photo") : ""}
        </div>
      </section>

      <section class="band">
        <div class="container split-grid">
          <div class="section-head">
            <p class="eyebrow">Suasana</p>
            <h2>Untuk siapa</h2>
          </div>
          <div>
            <ul class="plain-list">
              ${occasions.length > 0
                ? occasions
                    .map(
                      (item) =>
                        `<li><span>${esc(item.label)}</span><span class="value">${esc(item.text)}</span></li>`,
                    )
                    .join("\n            ")
                : `<li><span>Teman</span><span class="value">Belum dikonfirmasi</span></li>
            <li><span>Jeda kerja</span><span class="value">Belum dikonfirmasi</span></li>
            <li><span>Akhir pekan keluarga</span><span class="value">Belum dikonfirmasi</span></li>`}
            </ul>
            ${occasions.length > 0 ? "" : `<p class="note">Pernyataan suasana dan kecocokan kunjungan menunggu konfirmasi pemilik.</p>`}
          </div>
        </div>
      </section>

      <section class="band band--surface">
        <div class="container split-grid">
          <div class="section-head">
            <p class="eyebrow">Kunjungan</p>
            <h2>Rencanakan kunjungan</h2>
            ${content.business.mapsUrl ? `<p class="lead measure">${esc(content.business.address || "")}</p>` : notice("Belum dikonfirmasi", "Alamat dan jam buka belum tersedia, sehingga petunjuk arah belum dapat diaktifkan.")}
          </div>
          <div class="action-row split-actions">
            ${directionsAction()}
            <a class="action action--tertiary" href="lokasi.html">Lokasi dan jam buka</a>
          </div>
        </div>
      </section>`;
}

function galleryPage() {
  const photos = Array.isArray(content.photos) ? content.photos : [];

  return `<section class="band band--tight">
        <div class="container">
          <p class="eyebrow">Galeri</p>
          <h1>Galeri</h1>
          ${content.copy && content.copy.galleryLead ? `<p class="lead measure">${esc(content.copy.galleryLead)}</p>` : ""}
          ${photos.length > 0
            ? `<div class="gallery-columns">
            ${photos.map((photo) => photoFigure(photo)).join("\n            ")}
          </div>`
            : `${notice("Belum dikonfirmasi", "Belum ada foto resmi. Galeri hanya akan menampilkan foto milik Ruang Rasa dengan hak penggunaan yang dikonfirmasi.")}
          <div class="gallery-empty">
            <p>Foto hidangan, minuman, dan ruang akan ditampilkan di sini setelah diterima.</p>
          </div>`}
        </div>
      </section>

      <section class="band band--surface">
        <div class="container split-grid">
          <div class="section-head">
            <p class="eyebrow">Media sosial</p>
            <h2>Instagram</h2>
          </div>
          <div>
            ${content.business.instagramUrl ? `<p class="lead">${content.demo ? "Ikuti keseharian Ruang Rasa di Instagram." : ""}</p>` : notice("Belum dikonfirmasi", "Alamat profil Instagram belum diverifikasi.")}
            <div class="action-row">
              ${instagramLink()}
            </div>
          </div>
        </div>
      </section>`;
}

function locationPage() {
  const hasAddress = Boolean(content.business.address);
  const hasHours = Array.isArray(content.business.hours) && content.business.hours.length > 0;
  const locationPhoto = content.copy && content.copy.locationPhoto ? content.copy.locationPhoto : null;

  return `<section class="band band--tight">
        <div class="container">
          <p class="eyebrow">Kunjungan</p>
          <h1>Lokasi dan Jam Buka</h1>
          ${content.copy && content.copy.locationLead ? `<p class="lead measure">${esc(content.copy.locationLead)}</p>` : ""}
          ${hasAddress && hasHours ? "" : notice("Belum dikonfirmasi", "Alamat lengkap, titik peta, dan tautan Google Maps belum lengkap.")}
        </div>
      </section>

      <section class="band band--surface">
        <div class="container split-grid">
          <div>
            <p class="eyebrow">Alamat</p>
            <h2>Alamat lengkap</h2>
            ${hasAddress ? addressBlock() : notice("Belum dikonfirmasi", "Alamat jalan, nomor, dan kecamatan belum diberikan.")}
            <div class="action-row">
              ${directionsAction()}
              ${
                content.business.mapsUrl
                  ? `<a class="action action--secondary" href="${esc(content.business.mapsUrl)}" target="_blank" rel="noopener">Buka di Google Maps</a>`
                  : ""
              }
            </div>
          </div>
          <div>
            ${
              locationPhoto
                ? photoFigure({ ...locationPhoto, ratio: "landscape" })
                : content.business.mapsUrl
                  ? `<p><a class="action action--secondary" href="${esc(content.business.mapsUrl)}" target="_blank" rel="noopener">Buka di Google Maps</a></p>`
                  : notice("Belum dikonfirmasi", "Tautan atau peta lokasi belum tersedia.")
            }
          </div>
        </div>
      </section>

      <section class="band">
        <div class="container split-grid">
          <div>
            <p class="eyebrow">Jam</p>
            <h2>Jam buka</h2>
            ${hasHours ? "" : notice("Belum dikonfirmasi", "Tanggal verifikasi terakhir belum tersedia. Jam buka harus sama dengan profil Google Business.")}
          </div>
          <div>
            ${hoursTable()}
          </div>
        </div>
      </section>

      <section class="band band--surface">
        <div class="container split-grid">
          <div>
            <p class="eyebrow">Rute</p>
            <h2>Petunjuk arah</h2>
            ${content.business.mapsUrl ? `<p class="measure">Buka aplikasi peta untuk melihat rute menuju Ruang Rasa.</p>` : notice("Belum dikonfirmasi", "Tautan petunjuk arah aktif setelah alamat resmi dikonfirmasi.")}
          </div>
          <div class="action-row split-actions">
            ${directionsAction()}
          </div>
        </div>
      </section>

      <section class="band band--tight">
        <div class="container split-grid">
          <div class="section-head">
            <p class="eyebrow">Layanan</p>
            <h2>Bawa pulang dan pesan antar</h2>
          </div>
          <div>
            ${
              content.business.takeaway != null || content.business.delivery
                ? `<ul class="plain-list">
            <li><span>Bawa pulang</span><span class="value">${content.business.takeaway == null ? "Belum dikonfirmasi" : content.business.takeaway ? "Tersedia" : "Tidak tersedia"}</span></li>
            <li><span>Pesan antar</span><span class="value">${content.business.delivery ? esc(content.business.delivery) : "Belum dikonfirmasi"}</span></li>
          </ul>`
                : notice("Belum dikonfirmasi", "Status bawa pulang dan jangkauan pesan antar belum tersedia.")
            }
          </div>
        </div>
      </section>`;
}

function contactPage() {
  const contactPhoto = content.copy && content.copy.contactPhoto ? content.copy.contactPhoto : null;

  return `<section class="band band--tight">
        <div class="container split-grid split-grid--hero">
          <div>
            <p class="eyebrow">Kontak</p>
            <h1>Kontak</h1>
            ${content.copy && content.copy.contactLead ? `<p class="lead measure">${esc(content.copy.contactLead)}</p>` : ""}
            ${content.business.whatsapp && content.business.instagramUrl && content.business.address ? "" : notice("Belum dikonfirmasi", "Nomor WhatsApp, akun Instagram, alamat, dan jam buka belum diverifikasi.")}
          </div>
          ${contactPhoto ? photoFigure({ ...contactPhoto, ratio: "landscape" }) : ""}
        </div>
      </section>

      <section class="band band--surface">
        <div class="container">
          <div class="contact-row">
            <div class="contact-row__grid">
              <h2>WhatsApp</h2>
              <div>
                ${
                  content.business.whatsapp
                    ? `<p class="contact-value">${esc(content.business.whatsapp)}</p>`
                    : '<p class="muted">Nomor WhatsApp resmi belum tersedia.</p>'
                }
                <div class="action-row">
                  ${whatsappAction()}
                </div>
              </div>
            </div>
          </div>

          <div class="contact-row">
            <div class="contact-row__grid">
              <h2>Instagram</h2>
              <div>
                ${
                  content.business.instagramUrl
                    ? `<p><a href="${esc(content.business.instagramUrl)}" target="_blank" rel="noopener">${esc(content.business.instagramUrl.replace(/^https?:\/\//, ""))}</a></p>`
                    : '<p class="muted">Alamat profil Instagram belum tersedia.</p>'
                }
                <div class="action-row">
                  ${instagramLink()}
                </div>
              </div>
            </div>
          </div>

          <div class="contact-row">
            <div class="contact-row__grid">
              <h2>Alamat dan jam buka</h2>
              <div>
                ${content.business.address && content.business.hours ? `${addressBlock()}${hoursTable()}` : notice("Belum dikonfirmasi", "Alamat lengkap dan jam buka per hari belum tersedia.")}
                <div class="action-row">
                  ${directionsAction()}
                  <a class="action action--tertiary" href="lokasi.html">Lokasi dan jam buka</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>`;
}

const builders = {
  "P-01": homePage,
  "P-02": menuPage,
  "P-03": aboutPage,
  "P-04": galleryPage,
  "P-05": locationPage,
  "P-06": contactPage,
};

/* ---------- build ---------- */

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(path.join(outDir, "fonts"), { recursive: true });

for (const page of pages) {
  const builder = builders[page.id];
  if (!builder) throw new Error(`No builder for page ${page.id}`);
  fs.writeFileSync(path.join(outDir, page.path), layout(page, builder()), "utf8");
}

fs.copyFileSync(path.join(srcDir, "styles.css"), path.join(outDir, "styles.css"));
fs.copyFileSync(path.join(srcDir, "app.js"), path.join(outDir, "app.js"));

if (fs.existsSync(tokensPath)) {
  fs.copyFileSync(tokensPath, path.join(outDir, "tokens.css"));
} else {
  throw new Error(`Missing design tokens at ${tokensPath}`);
}

for (const file of fs.readdirSync(path.join(srcDir, "fonts"))) {
  fs.copyFileSync(path.join(srcDir, "fonts", file), path.join(outDir, "fonts", file));
}

const assetsDir = process.env.SITE_ASSETS
  ? path.resolve(process.cwd(), process.env.SITE_ASSETS)
  : null;
if (assetsDir && fs.existsSync(assetsDir)) {
  fs.cpSync(assetsDir, path.join(outDir, "assets"), { recursive: true });
}

const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Ruang Rasa">
  <rect width="64" height="64" fill="#F6F1E7"/>
  <rect x="8" y="44" width="48" height="4" fill="#A6401F"/>
  <text x="10" y="38" font-family="Georgia, serif" font-size="30" fill="#2E231A">RR</text>
</svg>
`;
fs.writeFileSync(path.join(outDir, "favicon.svg"), favicon, "utf8");

fs.writeFileSync(
  path.join(outDir, "robots.txt"),
  "User-agent: *\nDisallow: /\n\n# Pratinjau internal: situs belum disetujui untuk diindeks.\n",
  "utf8",
);

const count = pages.length;
console.log(
  `Built ${count} pages into ${path.relative(process.cwd(), outDir)} from ${path.relative(process.cwd(), contentFile)}`,
);
