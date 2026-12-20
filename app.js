/* ============================================================================
 * AMK Land Field Report (জমির ফিল্ড রিপোর্ট)
 * - Required (*) field not filled / ticked -> PDF blocked
 * - Missing list stays live: fills -> item auto removed
 * - PDF = Bangla A4 pages rendered from HTML (correct Bangla letters), works offline
 * ============================================================================ */

const SESSION_DRAFT_KEY = "amk_land_session_draft";
const OTHER = "__other";
const OTHER_LABEL = "অন্যান্য";

const YES_NO = ["হ্যাঁ", "না"];
const DIRS4 = ["উত্তর", "দক্ষিণ", "পূর্ব", "পশ্চিম"];
const DIRS8 = ["উত্তর", "দক্ষিণ", "পূর্ব", "পশ্চিম", "উত্তর-পূর্ব", "উত্তর-পশ্চিম", "দক্ষিণ-পূর্ব", "দক্ষিণ-পশ্চিম"];
const BOUNDARY_COLS = [
  { k: "chow", label: "বর্তমান চৌহোদ্দি", req: true },
  { k: "struct", label: "বর্তমান স্থাপনা" },
  { k: "border", label: "সীমানা" },
  { k: "road", label: "প্রবেশ পথ (রাস্তা)" },
];
const COMP_ROWS = 7;
const COMP_MIN = 0; // price sources optional

const CHECKLIST_ITEMS = [
  "গুগল ম্যাপ শেয়ার",
  "হ্যান্ড ম্যাপ",
  "ফিল্ড-রিপোর্ট (সাধারণ তথ্যাদি)",
  "জমির সামনে নাম্বারের ছবিসহ (মালিক, সারভেয়র/RM) সেলফি",
  "জমির চারদিকের সীমানাসহ ছবি",
  "রাস্তা থেকে জমির ভিডিও",
  "জমির চৌহোদ্দি",
  "জমির মাপ",
  "মূল্যের তথ্য সংগ্রহ",
  "ফিল্ড রিপোর্ট সম্পূর্ণ পূরণ ও প্রেরণ",
];

/* type: text | tel | date | textarea | radio | checkbox | checklist | boundary | distance | income | unit | comparables | sketch
 * other: true -> adds "অন্যান্য" + text box
 * detailWhen: value -> extra required text box when that option is picked
 * requiredIf(vals) -> only required when true */
const FORM_SCHEMA = [
  {
    id: "s1", title: "১. চেক লিস্ট (জমির জন্য)", badge: "সব টিক দিন",
    fields: [{ id: "checklist", label: "চেক লিস্ট", type: "checklist", required: true, items: CHECKLIST_ITEMS }],
  },
  {
    id: "s2", title: "২. গ্রাহকের তথ্য", badge: "৪ টি",
    fields: [
      { id: "account_name", label: "অ্যাকাউন্ট এর নাম", type: "text", required: true, placeholder: "যেমন: মোঃ করিম উদ্দিন" },
      { id: "contact_name", label: "যোগাযোগকারী ব্যক্তির নাম", type: "text", required: true },
      { id: "contact_mobile", label: "যোগাযোগ ব্যক্তির মোবাইল নাম্বার", type: "tel", required: true, placeholder: "01XXXXXXXXX" },
      { id: "relation", label: "ঋণগ্রহীতার সাথে সম্পর্ক", type: "radio", required: true, other: true, options: ["ভাই", "স্বামী", "স্ত্রী", "গ্রহীতা নিজে"] },
    ],
  },
  {
    id: "s3", title: "৩. সম্পত্তির বিবরণ", badge: "জমি/বিল্ডিং/ফ্ল্যাট",
    fields: [
      { id: "prop_address", label: "সম্পত্তির ঠিকানা", type: "textarea", required: true, placeholder: "দাগ/মৌজা/গ্রাম/থানা/জেলা ..." },
      { id: "land_area", label: "জমির মোট ক্ষেত্রফল (শতাংশ)", type: "text", required: false, inputMode: "decimal", placeholder: "যেমন: 5.25" },
      { id: "undivided_share", label: "অচিহ্নিত অবিভক্ত অংশ (শতাংশ)", type: "text", required: false, inputMode: "decimal", placeholder: "প্রযোজ্য হলে" },
      { id: "how_to_reach", label: "সম্পত্তির ঠিকানায় যাব কীভাবে", type: "textarea", required: true, placeholder: "যেমন: ... বাসস্ট্যান্ড থেকে রিকশায় ১০ মিনিট ..." },
    ],
  },
  {
    id: "s4", title: "৪. সম্পত্তির চৌহোদ্দি", badge: "৪ দিক",
    fields: [{ id: "boundary", label: "চৌহোদ্দি (প্রতিটি দিকের বর্তমান চৌহোদ্দি)", type: "boundary", required: true }],
  },
  {
    id: "s5", title: "৫. সম্পত্তির অন্যান্য বৈশিষ্ট্য", badge: "১৮ টি জরুরি",
    fields: [
      { id: "electricity", label: "বিদ্যুৎ", type: "checkbox", required: true, other: true, options: ["DPDC", "DESCO", "WAPDA", "WZPDCL", "পল্লী বিদ্যুৎ", "কোন বিদ্যুৎ নাই"] },
      { id: "gas", label: "গ্যাস", type: "checkbox", required: true, other: true, options: ["তিতাস", "জালালাবাদ", "এলপিজি", "কোন গ্যাস নাই"] },
      { id: "water", label: "পানি সরবরাহ", type: "checkbox", required: true, other: true, options: ["ওয়াসা", "অগভীর নলকূপ", "গভীর নলকূপ", "কোন পানি নাই"] },
      { id: "sewerage", label: "পয়ঃনিষ্কাশন ব্যবস্থা", type: "radio", required: true, options: YES_NO },
      { id: "internet", label: "ইন্টারনেট", type: "radio", required: false, options: YES_NO },
      { id: "satellite", label: "স্যাটেলাইট / গুগল অবস্থান", type: "radio", required: true, options: YES_NO },
      { id: "transport", label: "পরিবহন সুবিধা", type: "checkbox", required: true, other: true, options: ["বাস", "ট্রাক", "পিকআপ ভ্যান", "গাড়ি", "রিকশা", "অ্যাম্বুলেন্স", "ফায়ার সার্ভিস যানবাহন", "সিএনজি", "মোটরসাইকেল"] },
      { id: "land_nature", label: "জমির প্রকৃতি", type: "radio", required: true, other: true, options: ["উঁচু", "নিচু", "সমতল"] },
      { id: "prop_type", label: "সম্পত্তির বিবরণ", type: "radio", required: true, options: ["জমি", "জমি ও ভবন", "অ্যাপার্টমেন্ট (ফ্ল্যাট)"] },
      { id: "plot_position", label: "প্লটের অবস্থান", type: "radio", required: true, options: ["ভিতরের প্লট", "কর্নার প্লট"] },
      { id: "land_use_type", label: "জমির ধরণ", type: "radio", required: true, other: true, options: ["আবাসিক", "বাণিজ্যিক", "আবাসিক কাম বাণিজ্যিক"] },
      { id: "use_restriction", label: "ব্যবহারের সীমাবদ্ধতা", type: "radio", required: true, options: YES_NO, detailWhen: "হ্যাঁ",
        hint: "চলাচলের রাস্তা আছে কিনা / কোন মামলা আছে কিনা / জমি দখলে আছে কিনা ইত্যাদি", detailPlaceholder: "কী সীমাবদ্ধতা? বিস্তারিত লিখুন" },
      { id: "waterlogging", label: "বৃষ্টি/বন্যায় জলাবদ্ধতা হবার সম্ভাবনা", type: "radio", required: true, options: YES_NO },
      { id: "dap", label: "ড্যাপ এর আওতাভুক্ত কি না?", type: "radio", required: true, options: YES_NO },
      { id: "possession", label: "বর্তমান দখল", type: "radio", required: true, other: true, options: ["মালিক"] },
      { id: "dist_govt", label: "নিকটবর্তী সরকারি প্রতিষ্ঠানের দূরত্ব", type: "distance", required: false },
      { id: "dist_landmark", label: "নিকটবর্তী বিশিষ্ট স্থান থেকে দূরত্ব", type: "distance", required: true },
      { id: "dist_road", label: "নিকটবর্তী প্রধান সড়ক থেকে দূরত্ব", type: "distance", required: true },
      { id: "dist_bank", label: "নিকটবর্তী ব্যাংক শাখা / অফিস থেকে দূরত্ব", type: "distance", required: false },
      { id: "income", label: "সম্পত্তি থেকে বার্ষিক আয় (আনুমানিক, টাকা)", type: "income", required: false },
      { id: "current_use", label: "সম্পত্তির বর্তমান ব্যবহার", type: "radio", required: true, other: true, options: ["ভবন", "খালি", "কৃষি", "কারখানা"] },
      { id: "future", label: "ভবিষ্যত সম্ভাবনা", type: "checkbox", required: false, other: true, options: ["আবাসিক", "বাণিজ্যিক", "ব্যবসায়িক", "রাস্তা বড় হবে", "কোন ভবিষ্যৎ সম্ভাবনা নাই"] },
    ],
  },
  {
    id: "s6", title: "৬. মূল্যের তথ্য (জমির জন্য)", badge: "একক জরুরি",
    fields: [
      { id: "unit", label: "জমির একক", type: "unit", required: true },
      { id: "comparables", label: "মূল্যের তথ্য সংগ্রহ (স্থানীয় সূত্র)", type: "comparables", required: false },
      { id: "remarks", label: "মন্তব্য", type: "textarea", required: false, placeholder: "যেকোনো অতিরিক্ত তথ্য..." },
    ],
  },
  {
    id: "s7", title: "৭. জরিপকারী ও মূল্য", badge: "৬ টি",
    fields: [
      { id: "surveyor", label: "জরিপকারীর নাম", type: "text", required: true },
      { id: "signature", label: "স্বাক্ষর (নাম) — PDF এর ৫ পেজেই বসবে", type: "text", required: true, placeholder: "যে নাম স্বাক্ষর হিসেবে বসবে" },
      { id: "survey_date", label: "তারিখ", type: "date", required: true },
      { id: "amk_ref", label: "AMK রেফারেন্স", type: "text", required: true, placeholder: "যেমন: AMK/CBPLC/2026/123" },
      { id: "price_per_decimal", label: "প্রতি শতাংশ জমির বর্তমান মূল্য (টাকা)", type: "text", required: true, inputMode: "numeric", placeholder: "যেমন: 8,00,000" },
      { id: "price_per_sqft", label: "প্রতি বর্গফুট ফ্ল্যাট/বিল্ডিং মূল্য (টাকা)", type: "text", inputMode: "numeric",
        requiredIf: (v) => v.prop_type && v.prop_type.selected && v.prop_type.selected !== "জমি",
        condNote: "শুধু ভবন / ফ্ল্যাট হলে বাধ্যতামূলক" },
    ],
  },
  {
    id: "s8", title: "৮. সম্পত্তিতে যাওয়ার নকশা", badge: "ঐচ্ছিক",
    fields: [
      { id: "sketch", label: "নকশা (আঙুল দিয়ে আঁকুন অথবা হাতে আঁকা ম্যাপের ছবি দিন)", type: "sketch", required: false },
      { id: "dist_sketch", label: "নির্দিষ্ট কোনো স্থান থেকে দূরত্ব যা নকশার মধ্যে উল্লেখ রয়েছে", type: "distance", required: false },
    ],
  },
];

/* ---------------------------------------------------------------- helpers */
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const allFields = () => FORM_SCHEMA.flatMap((s) => s.fields);
const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
const toLatinDigits = (s) => String(s || "").replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)));

function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function fmtDate(iso) {
  const p = (iso || "").split("-");
  return p.length === 3 && p[0].length === 4 ? `${p[2]}-${p[1]}-${p[0]}` : iso || "";
}
const todayDMY = () => fmtDate(todayISO());
const DMY_RE = /^(\d{2})[\/\-.](\d{2})[\/\-.](\d{4})$/;
/* any old / typed format -> dd-mm-yyyy */
function normalizeDate(s) {
  s = toLatinDigits(s || "").trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return fmtDate(s);
  const m = DMY_RE.exec(s);
  return m ? `${m[1]}-${m[2]}-${m[3]}` : s;
}
function isValidDMY(s) {
  const m = DMY_RE.exec(toLatinDigits(s));
  if (!m) return false;
  const d = new Date(+m[3], +m[2] - 1, +m[1]);
  return d.getFullYear() === +m[3] && d.getMonth() === +m[2] - 1 && d.getDate() === +m[1];
}
function dmyToISO(s) {
  const m = DMY_RE.exec(toLatinDigits(s));
  return m ? `${m[3]}-${m[2]}-${m[1]}` : "";
}
function isValidMobile(v) {
  let d = toLatinDigits(v).replace(/\D/g, "");
  if (d.startsWith("880")) d = d.slice(2);
  return /^01[3-9]\d{8}$/.test(d);
}

const NOFILL = 'autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"';
const NONCE = Math.random().toString(36).slice(2, 8);

function textInput(id, { placeholder = "", inputMode = "", type = "text", value = "" } = {}) {
  const im = inputMode ? `inputmode="${inputMode}"` : "";
  return `<input type="${type}" id="${id}" name="nf_${id}_${NONCE}" class="text-input" placeholder="${esc(placeholder)}" value="${esc(value)}" ${im} ${NOFILL} />`;
}

function optionPills(name, options, multi, withOther, extraClass = "") {
  const all = withOther ? [...options, OTHER] : options;
  return `<div class="options-grid ${extraClass}" role="${multi ? "group" : "radiogroup"}">${all
    .map((opt, i) => {
      const label = opt === OTHER ? OTHER_LABEL : opt;
      return `<label class="opt-btn ${multi ? "checkbox-pill" : ""}" data-name="${name}">
        <input type="${multi ? "checkbox" : "radio"}" id="${name}__${i}" name="${name}" value="${esc(opt)}" />
        <span class="opt-dot"></span><span>${esc(label)}</span></label>`;
    })
    .join("")}</div>${withOther ? `<div class="other-input-wrap" id="other_wrap_${name}">${textInput(`other_${name}`, { placeholder: "অন্যান্য হলে লিখুন..." })}</div>` : ""}`;
}

function distanceControl(id) {
  return `
    <span class="sub-label">দূরত্ব</span>
    ${textInput(`${id}_num`, { placeholder: "যেমন: 500", inputMode: "decimal" })}
    <span class="sub-label">একক</span>
    ${optionPills(`${id}_unit`, ["মিটার", "কিলোমিটার"], false, false)}
    <span class="sub-label">দিক</span>
    ${optionPills(`${id}_dir`, DIRS8, false, false)}
    <span class="sub-label">কোন স্থান থেকে</span>
    ${textInput(`${id}_place`, { placeholder: "যেমন: উপজেলা পরিষদ / ... বাজার" })}`;
}

/* ---------------------------------------------------------------- render */
function renderForm() {
  const container = $("formSections");
  container.innerHTML = "";

  FORM_SCHEMA.forEach((sec) => {
    const card = document.createElement("section");
    card.className = "card";
    card.innerHTML = `<div class="card-header"><h2>${sec.title}</h2><span class="card-badge">${sec.badge}</span></div><div class="card-body"></div>`;
    const body = card.querySelector(".card-body");

    sec.fields.forEach((f) => {
      const row = document.createElement("div");
      row.className = "field-row";
      row.id = `row_${f.id}`;
      row.dataset.fieldId = f.id;
      const mark = f.required ? `<span class="req-star">*</span>` : f.requiredIf ? `<span class="opt-tag">(${f.condNote})</span>` : `<span class="opt-tag">(ঐচ্ছিক)</span>`;
      let c = "";

      switch (f.type) {
        case "text":
        case "tel":
          c = textInput(`inp_${f.id}`, { placeholder: f.placeholder, inputMode: f.type === "tel" ? "tel" : f.inputMode, type: f.type === "tel" ? "tel" : "text" });
          break;
        case "date":
          c = `<div class="date-wrap">
                 <input type="text" id="inp_${f.id}" class="text-input date-text" value="${todayDMY()}" inputmode="numeric" maxlength="10" placeholder="dd-mm-yyyy" data-auto="1" ${NOFILL} />
                 <button type="button" class="date-btn" data-for="${f.id}" aria-label="ক্যালেন্ডার">📅</button>
                 <input type="date" id="dp_${f.id}" class="date-native" tabindex="-1" aria-hidden="true" />
               </div>`;
          break;
        case "textarea":
          c = `<textarea id="inp_${f.id}" name="nf_${f.id}_${NONCE}" class="textarea-input" placeholder="${esc(f.placeholder || "")}" ${NOFILL}></textarea>`;
          break;
        case "radio":
        case "checkbox":
          c = optionPills(f.id, f.options, f.type === "checkbox", !!f.other);
          if (f.hint) c += `<p class="hint">${esc(f.hint)}</p>`;
          if (f.detailWhen) c += `<div class="other-input-wrap" id="detail_wrap_${f.id}">${textInput(`detail_${f.id}`, { placeholder: f.detailPlaceholder })}</div>`;
          break;
        case "checklist":
          c = `<div class="check-list">${f.items
            .map((it, i) => `<label class="opt-btn checkbox-pill" id="cl_lbl_${i}"><input type="checkbox" id="cl_${i}" name="checklist" value="${i}" /><span class="opt-dot"></span><span>${i + 1}. ${esc(it)}</span></label>`)
            .join("")}</div>`;
          break;
        case "boundary":
          c = DIRS4.map((d, di) => `<div class="dir-block" id="dir_${di}"><div class="dir-title">${d}</div><div class="dir-grid">${BOUNDARY_COLS.map(
            (col) => `<div><label for="bd_${di}_${col.k}">${col.label}${col.req ? ' <span class="req-star">*</span>' : ""}</label>${textInput(`bd_${di}_${col.k}`, { placeholder: col.k === "road" ? "যেমন: ১২ ফুট পাকা" : col.req ? "যেমন: আব্দুল মালেকের জমি" : "ঐচ্ছিক" })}</div>`
          ).join("")}</div></div>`).join("") + `<p class="hint">"বর্তমান চৌহোদ্দি" ৪ দিকেই লাগবে। বাকি ঘর ঐচ্ছিক।</p>`;
          break;
        case "distance":
          c = distanceControl(f.id);
          break;
        case "income":
          c = `<div class="two-col"><div><span class="sub-label">মাসিক (টাকা)</span>${textInput("inc_month", { inputMode: "numeric", placeholder: "আয় না থাকলে 0" })}</div>
               <div><span class="sub-label">বার্ষিক (টাকা)</span>${textInput("inc_year", { inputMode: "numeric", placeholder: "মাসিক × ১২" })}</div></div>
               <span class="sub-label">তথ্য প্রদানকারী</span>${optionPills("inc_src", ["মালিকের প্রতিনিধি", "মালিক"], false, true)}`;
          break;
        case "unit":
          c = `${optionPills("unit", ["শতাংশ", "কাঠা", "গন্ডা", "বিঘা"], false, true)}
               <div class="other-input-wrap" id="unit_pct_wrap"><span class="sub-label" id="unit_pct_label">১ একক = কত শতাংশ?</span>${textInput("unit_pct", { inputMode: "decimal", placeholder: "যেমন: 1.65" })}</div>`;
          break;
        case "comparables": {
          let rows = "";
          for (let r = 0; r < COMP_ROWS; r++) {
            rows += `<div class="comp-row ${r < COMP_MIN ? "row-required" : ""}" id="comp_${r}">
              <div class="comp-head">সূত্র ${r + 1} ${r < COMP_MIN ? '<span class="req-star">*</span>' : "<small>(ঐচ্ছিক)</small>"}</div>
              <div class="comp-grid">
                <div><span class="sub-label">নাম</span>${textInput(`comp_${r}_name`)}</div>
                <div><span class="sub-label">পেশা</span>${textInput(`comp_${r}_job`)}</div>
                <div><span class="sub-label">মূল্য (টাকা)</span>${textInput(`comp_${r}_price`, { inputMode: "numeric" })}</div>
                <div><span class="sub-label">নাম্বার</span>${textInput(`comp_${r}_phone`, { inputMode: "tel", type: "tel", placeholder: "01XXXXXXXXX" })}</div>
              </div></div>`;
          }
          c = `<span class="sub-label">মূল্য কিসের?</span>${optionPills("comp_kind", ["জমি", "ফ্লাট"], false, false)}
               <p class="hint">ঐচ্ছিক — যতজনের তথ্য পান লিখুন।</p>${rows}`;
          break;
        }
        case "sketch":
          c = `<div class="sketch-tools">
                 <span id="sketchDrawTools" style="display:contents">
                   <button type="button" class="btn-mini active" data-tool="pen">✏️ কলম</button>
                   <button type="button" class="btn-mini" data-tool="eraser">🧽 ইরেজার</button>
                   <button type="button" class="btn-mini" id="sketchUndo">↩️ আগের</button>
                   <button type="button" class="btn-mini" id="sketchClear">🗑️ মুছুন</button>
                 </span>
                 <label class="btn-mini" for="sketchPhoto" id="sketchPhotoBtn">📷 ছবি দিন</label>
                 <button type="button" class="btn-mini hidden" id="sketchPhotoRemove">✕ ছবি সরান (আঁকতে চাইলে)</button>
                 <input type="file" id="sketchPhoto" accept="image/*" hidden />
               </div>
               <div class="map-frame">
                 <canvas id="sketchCanvas" class="sketch-canvas"></canvas>
                 <img id="sketchPhotoPreview" class="sketch-photo hidden" alt="নকশার ছবি" />
               </div>
               <p class="hint">ঐচ্ছিক। আঙুল দিয়ে আঁকুন, অথবা হাতে আঁকা ম্যাপের ছবি দিন। ছবি দিলে PDF এ শুধু ছবিটাই যাবে, নকশার বক্সের মাঝখানে।</p>`;
          break;
      }

      row.innerHTML = `<div class="field-label-line"><label class="field-label">${f.label}${mark}</label><span class="err-pill" id="err_${f.id}">বাকি</span></div>${c}`;
      body.appendChild(row);
    });
    container.appendChild(card);
  });

  try { localStorage.clear(); } catch (_) {}
  bindEvents();
  initSketch();
  restoreSession();
  refreshLive();
}

/* ---------------------------------------------------------------- visuals */
function syncOptionVisuals(name) {
  const inputs = document.querySelectorAll(`input[name="${name}"]`);
  let otherOn = false;
  let picked = null;
  inputs.forEach((inp) => {
    const lbl = inp.closest(".opt-btn");
    if (lbl) lbl.classList.toggle("selected", inp.checked);
    if (inp.checked) picked = inp.value;
    if (inp.value === OTHER && inp.checked) otherOn = true;
  });
  const ow = $(`other_wrap_${name}`);
  if (ow) ow.classList.toggle("visible", otherOn);

  const f = allFields().find((x) => x.id === name);
  if (f && f.detailWhen) $(`detail_wrap_${name}`).classList.toggle("visible", picked === f.detailWhen);

  if (name === "unit") {
    $("unit_pct_wrap").classList.toggle("visible", !!picked && picked !== "শতাংশ");
    const unitName = picked === OTHER ? ($("other_unit").value.trim() || "একক") : picked;
    $("unit_pct_label").textContent = `১ ${unitName || "একক"} = কত শতাংশ?`;
  }
}
function syncAllVisuals() {
  const names = new Set();
  document.querySelectorAll("#fieldReportForm input[type=radio], #fieldReportForm input[type=checkbox]").forEach((i) => names.add(i.name));
  names.forEach(syncOptionVisuals);
}

/* ---------------------------------------------------------------- session */
function saveSession() {
  const data = { inputs: {}, sketch: sketchState.strokes, photo: sketchState.photo, dateAuto: {} };
  document.querySelectorAll(".date-text").forEach((el) => (data.dateAuto[el.id] = el.dataset.auto));
  document.querySelectorAll("#fieldReportForm input, #fieldReportForm textarea").forEach((el) => {
    if (!el.id || el.type === "file") return;
    data.inputs[el.id] = el.type === "radio" || el.type === "checkbox" ? el.checked : el.value;
  });
  try { sessionStorage.setItem(SESSION_DRAFT_KEY, JSON.stringify(data)); } catch (_) {
    try { data.photo = null; sessionStorage.setItem(SESSION_DRAFT_KEY, JSON.stringify(data)); } catch (__) {}
  }
}
function restoreSession() {
  let data = null;
  try { data = JSON.parse(sessionStorage.getItem(SESSION_DRAFT_KEY) || "null"); } catch (_) {}
  if (!data || !data.inputs) return;
  Object.entries(data.inputs).forEach(([id, v]) => {
    const el = $(id);
    if (!el) return;
    if (el.type === "radio" || el.type === "checkbox") el.checked = !!v;
    else el.value = v;
  });
  // dates: fix old format (2026-12-20 -> 20-12-2026); auto date always = today
  document.querySelectorAll(".date-text").forEach((el) => {
    el.value = normalizeDate(el.value);
    const auto = !data.dateAuto || data.dateAuto[el.id] !== "0";
    if (auto || !isValidDMY(el.value)) {
      el.value = todayDMY();
      el.dataset.auto = "1";
    } else el.dataset.auto = "0";
  });
  if (Array.isArray(data.sketch)) sketchState.strokes = data.sketch;
  if (data.photo) setSketchPhoto(data.photo);
  redrawSketch();
  syncAllVisuals();
}
function clearAll() {
  try { sessionStorage.removeItem(SESSION_DRAFT_KEY); } catch (_) {}
  document.querySelectorAll("#fieldReportForm input, #fieldReportForm textarea").forEach((el) => {
    if (el.type === "radio" || el.type === "checkbox") el.checked = false;
    else if (el.type !== "file") el.value = "";
  });
  allFields().filter((f) => f.type === "date").forEach((f) => {
    $(`inp_${f.id}`).value = todayDMY();
    $(`inp_${f.id}`).dataset.auto = "1";
  });
  if ($("inp_signature")) $("inp_signature").dataset.touched = "";
  sketchState.strokes = [];
  setSketchPhoto(null);
  redrawSketch();
  syncAllVisuals();
  document.querySelectorAll(".invalid, .inp-invalid").forEach((el) => el.classList.remove("invalid", "inp-invalid"));
  $("errorBanner").classList.add("hidden");
  refreshLive();
}

/* ---------------------------------------------------------------- read values */
const val = (id) => ($(id) ? $(id).value.trim() : "");
function readChoice(name) {
  const picked = Array.from(document.querySelectorAll(`input[name="${name}"]:checked`)).map((i) => i.value);
  return { picked, selected: picked[0] || null, otherText: val(`other_${name}`) };
}
function readAll() {
  const v = {};
  allFields().forEach((f) => {
    switch (f.type) {
      case "date":
        v[f.id] = normalizeDate(val(`inp_${f.id}`)); break;
      case "text": case "tel": case "textarea":
        v[f.id] = val(`inp_${f.id}`); break;
      case "radio": case "checkbox":
        v[f.id] = readChoice(f.id);
        if (f.detailWhen) v[f.id].detail = val(`detail_${f.id}`);
        break;
      case "checklist":
        v[f.id] = f.items.map((_, i) => $(`cl_${i}`).checked); break;
      case "boundary":
        v[f.id] = DIRS4.map((_, di) => Object.fromEntries(BOUNDARY_COLS.map((c) => [c.k, val(`bd_${di}_${c.k}`)]))); break;
      case "distance":
        v[f.id] = { num: val(`${f.id}_num`), unit: readChoice(`${f.id}_unit`).selected, dir: readChoice(`${f.id}_dir`).selected, place: val(`${f.id}_place`) }; break;
      case "income":
        v[f.id] = { month: val("inc_month"), year: val("inc_year"), src: readChoice("inc_src") }; break;
      case "unit":
        v[f.id] = { ...readChoice("unit"), pct: val("unit_pct") }; break;
      case "comparables":
        v[f.id] = { kind: readChoice("comp_kind").selected, rows: Array.from({ length: COMP_ROWS }, (_, r) => ({ name: val(`comp_${r}_name`), job: val(`comp_${r}_job`), price: val(`comp_${r}_price`), phone: val(`comp_${r}_phone`) })) };
        break;
      case "sketch":
        v[f.id] = { strokes: sketchState.strokes.length, photo: sketchState.photo }; break;
    }
  });
  return v;
}

/* ---------------------------------------------------------------- validation
 * returns { total, missing:[{rowId, label, reason, mark:[ids]}] } */
function validate() {
  const v = readAll();
  const res = { total: 0, missing: [] };
  const check = (ok, f, reason, mark = [], subLabel = "") => {
    res.total++;
    if (!ok) res.missing.push({ fid: f.id, label: subLabel ? `${f.label} — ${subLabel}` : f.label, reason, mark });
  };
  const choiceCheck = (f, ch, name, multi) => {
    check(ch.picked.length > 0, f, multi ? "অন্তত ১টি টিক দিন" : "একটি বাছাই করুন", [], "");
    if (ch.picked.includes(OTHER)) check(!!ch.otherText, f, "অন্যান্য ঘরে লিখুন", [`other_${name}`]);
  };

  allFields().forEach((f) => {
    const req = f.required || (f.requiredIf && f.requiredIf(v));
    const x = v[f.id];
    // format checks even when optional-but-filled
    if (f.type === "tel" && x && !isValidMobile(x)) { res.missing.push({ fid: f.id, label: f.label, reason: "সঠিক ১১ ডিজিট মোবাইল নাম্বার দিন", mark: [`inp_${f.id}`] }); }
    if (!req) return;

    switch (f.type) {
      case "date":
        check(isValidDMY(x), f, x ? "সঠিক তারিখ দিন (দিন-মাস-বছর)" : "লিখুন", [`inp_${f.id}`]); break;
      case "text": case "tel": case "textarea":
        check(!!x, f, "লিখুন", [`inp_${f.id}`]); break;
      case "radio": case "checkbox":
        choiceCheck(f, x, f.id, f.type === "checkbox");
        if (f.detailWhen && x.selected === f.detailWhen) check(!!x.detail, f, "বিস্তারিত লিখুন", [`detail_${f.id}`]);
        break;
      case "checklist":
        x.forEach((ok, i) => check(ok, f, "টিক দিন", [`cl_lbl_${i}`], `${i + 1}. ${f.items[i]}`)); break;
      case "boundary":
        x.forEach((rowV, di) => {
          const empty = BOUNDARY_COLS.filter((c) => c.req && !rowV[c.k]);
          check(empty.length === 0, f, `${empty.map((c) => c.label).join(", ")} বাকি`, empty.map((c) => `bd_${di}_${c.k}`), DIRS4[di]);
        });
        break;
      case "distance": {
        const miss = [];
        const marks = [];
        if (!x.num) { miss.push("দূরত্ব"); marks.push(`${f.id}_num`); }
        if (!x.unit) miss.push("একক");
        if (!x.dir) miss.push("দিক");
        if (!x.place) { miss.push("স্থান"); marks.push(`${f.id}_place`); }
        check(miss.length === 0, f, `${miss.join(", ")} বাকি`, marks);
        break;
      }
      case "income": {
        const miss = [];
        const marks = [];
        if (!x.month) { miss.push("মাসিক"); marks.push("inc_month"); }
        if (!x.year) { miss.push("বার্ষিক"); marks.push("inc_year"); }
        if (!x.src.selected) miss.push("তথ্য প্রদানকারী");
        if (x.src.selected === OTHER && !x.src.otherText) { miss.push("অন্যান্য"); marks.push("other_inc_src"); }
        check(miss.length === 0, f, `${miss.join(", ")} বাকি`, marks);
        break;
      }
      case "unit":
        check(!!x.selected, f, "একক বাছাই করুন");
        if (x.selected === OTHER) check(!!x.otherText, f, "অন্যান্য ঘরে লিখুন", ["other_unit"]);
        if (x.selected && x.selected !== "শতাংশ") check(!!x.pct, f, "কত শতাংশ লিখুন", ["unit_pct"]);
        break;
      case "comparables": {
        check(!!x.kind, f, "জমি / ফ্লাট বাছাই করুন", [], "মূল্য কিসের");
        let complete = 0;
        x.rows.forEach((r, i) => {
          const keys = ["name", "job", "price", "phone"];
          const filled = keys.filter((k) => r[k]);
          if (filled.length === keys.length) complete++;
          const mustFill = i < COMP_MIN || filled.length > 0;
          if (mustFill) {
            const empty = keys.filter((k) => !r[k]);
            const names = { name: "নাম", job: "পেশা", price: "মূল্য", phone: "নাম্বার" };
            check(empty.length === 0, f, `${empty.map((k) => names[k]).join(", ")} বাকি`, empty.map((k) => `comp_${i}_${k}`), `সূত্র ${i + 1}`);
          }
        });
        break;
      }
      case "sketch":
        check(x.strokes > 0 || !!x.photo, f, "নকশা আঁকুন বা ছবি দিন", ["sketchCanvas"]); break;
    }
  });
  return res;
}

/* ---------------------------------------------------------------- live UI */
let bannerOpen = false;
function refreshLive() {
  const { total, missing } = validate();
  const done = Math.max(0, total - missing.length);
  const pct = total ? Math.round((done / total) * 100) : 100;
  $("progressLabel").textContent = `${done} / ${total} পূরণ হয়েছে`;
  $("progressPct").textContent = `${pct}%`;
  $("progressBar").style.width = `${pct}%`;
  $("progressBar").style.background = missing.length === 0 ? "#111827" : "#111827";
  const chip = $("remainChip");
  chip.textContent = missing.length ? `⚠️ বাকি আছে: ${missing.length} টি — দেখুন` : "✅ সব পূরণ হয়েছে — Submit করুন";
  chip.classList.toggle("all-done", missing.length === 0);
  if (bannerOpen) paintMissing(missing, false);
  return missing;
}

function paintMissing(missing, scroll) {
  document.querySelectorAll(".field-row.invalid").forEach((r) => r.classList.remove("invalid"));
  document.querySelectorAll(".inp-invalid, .opt-invalid").forEach((r) => r.classList.remove("inp-invalid", "opt-invalid"));
  const banner = $("errorBanner");
  if (!missing.length) {
    banner.classList.add("hidden");
    bannerOpen = false;
    return;
  }
  $("missingCount").textContent = String(missing.length);
  const list = $("missingList");
  list.innerHTML = "";
  missing.forEach((m) => {
    const row = $(`row_${m.fid}`);
    if (row) row.classList.add("invalid");
    const pill = $(`err_${m.fid}`);
    if (pill) pill.textContent = "বাকি";
    m.mark.forEach((id) => {
      const el = $(id);
      if (!el) return;
      el.classList.add(el.classList.contains("opt-btn") ? "opt-invalid" : "inp-invalid");
    });
    const li = document.createElement("li");
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = `${m.label} → ${m.reason}`;
    b.addEventListener("click", () => {
      const target = (m.mark[0] && $(m.mark[0])) || row;
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "center" });
        if (target.tagName === "INPUT" || target.tagName === "TEXTAREA") setTimeout(() => target.focus({ preventScroll: true }), 350);
      }
    });
    li.appendChild(b);
    list.appendChild(li);
  });
  banner.classList.remove("hidden");
  bannerOpen = true;
  if (scroll) banner.scrollIntoView({ behavior: "smooth", block: "start" });
}

/* ---------------------------------------------------------------- events */
let _bound = false;
function bindEvents() {
  if (_bound) return;
  _bound = true;
  const form = $("fieldReportForm");
  const onChange = (e) => {
    const t = e.target;
    if (t.type === "radio" || t.type === "checkbox") {
      syncOptionVisuals(t.name);
      if (t.value === OTHER && t.checked) setTimeout(() => $(`other_${t.name}`)?.focus(), 40);
      const f = allFields().find((x) => x.id === t.name);
      if (f && f.detailWhen && t.value === f.detailWhen) setTimeout(() => $(`detail_${t.name}`)?.focus(), 40);
    }
    if (t.id === "other_unit") syncOptionVisuals("unit");
    if (t.id === "inp_signature" && e.isTrusted) t.dataset.touched = t.value ? "1" : "";
    if (t.id === "inp_surveyor") {
      const sg = $("inp_signature");
      if (sg && !sg.dataset.touched) sg.value = t.value;
    }
    if (t.classList && t.classList.contains("date-text") && e.type === "input" && !(e.inputType || "").startsWith("delete")) {
      let d = toLatinDigits(t.value).replace(/\D/g, "").slice(0, 8);
      if (d.length > 4) d = `${d.slice(0, 2)}-${d.slice(2, 4)}-${d.slice(4)}`;
      else if (d.length > 2) d = `${d.slice(0, 2)}-${d.slice(2)}`;
      t.value = d;
    }
    if (t.classList && t.classList.contains("date-text") && e.isTrusted) {
      t.dataset.auto = "0"; // user changed it -> keep his date
    }
    if (t.classList && t.classList.contains("date-native") && t.value) {
      const txt = $(t.id.replace(/^dp_/, "inp_"));
      txt.value = fmtDate(t.value);
      txt.dataset.auto = "0";
    }
    if (t.id === "inc_month") {
      const m = parseFloat(toLatinDigits(t.value).replace(/,/g, ""));
      const y = $("inc_year");
      if (!y.dataset.touched) y.value = Number.isFinite(m) ? String(Math.round(m * 12)) : "";
    }
    if (t.id === "inc_year") t.dataset.touched = t.value ? "1" : "";
    saveSession();
    refreshLive();
  };
  form.addEventListener("change", onChange);
  form.addEventListener("input", onChange);
  form.addEventListener("submit", handleSubmit);
  form.addEventListener("click", (e) => {
    const b = e.target.closest(".date-btn");
    if (!b) return;
    const dp = $(`dp_${b.dataset.for}`);
    dp.value = dmyToISO($(`inp_${b.dataset.for}`).value) || todayISO();
    try { dp.showPicker(); } catch (_) { dp.focus(); dp.click(); }
  });

  $("resetBtn").addEventListener("click", () => {
    if (!confirm("সব তথ্য মুছে ফেলবেন?")) return;
    $("successBanner").classList.add("hidden");
    clearAll();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  $("closeErrorBtn").addEventListener("click", () => {
    $("errorBanner").classList.add("hidden");
    bannerOpen = false;
  });
  $("closeSuccessBtn").addEventListener("click", () => $("successBanner").classList.add("hidden"));
  $("remainChip").addEventListener("click", () => {
    const missing = validate().missing;
    if (!missing.length) { $("submitBtn").scrollIntoView({ behavior: "smooth", block: "center" }); return; }
    paintMissing(missing, true);
  });
}

/* ---------------------------------------------------------------- sketch pad */
const sketchState = { strokes: [], tool: "pen", photo: null, canvas: null, ctx: null, cur: null };
const SKETCH_W = 800, SKETCH_H = 600;

function initSketch() {
  const cv = $("sketchCanvas");
  if (!cv) return;
  cv.width = SKETCH_W;
  cv.height = SKETCH_H;
  sketchState.canvas = cv;
  sketchState.ctx = cv.getContext("2d");
  redrawSketch();

  const pos = (e) => {
    const r = cv.getBoundingClientRect();
    return [Math.round(((e.clientX - r.left) / r.width) * SKETCH_W), Math.round(((e.clientY - r.top) / r.height) * SKETCH_H)];
  };
  cv.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    cv.setPointerCapture(e.pointerId);
    sketchState.cur = { t: sketchState.tool, p: [pos(e)] };
    sketchState.strokes.push(sketchState.cur);
    redrawSketch();
  });
  cv.addEventListener("pointermove", (e) => {
    if (!sketchState.cur) return;
    e.preventDefault();
    sketchState.cur.p.push(pos(e));
    redrawSketch();
  });
  const end = () => {
    if (!sketchState.cur) return;
    sketchState.cur = null;
    saveSession();
    refreshLive();
  };
  cv.addEventListener("pointerup", end);
  cv.addEventListener("pointercancel", end);

  document.querySelectorAll(".sketch-tools [data-tool]").forEach((b) =>
    b.addEventListener("click", () => {
      sketchState.tool = b.dataset.tool;
      document.querySelectorAll(".sketch-tools [data-tool]").forEach((x) => x.classList.toggle("active", x === b));
    })
  );
  $("sketchUndo").addEventListener("click", () => { sketchState.strokes.pop(); redrawSketch(); saveSession(); refreshLive(); });
  $("sketchClear").addEventListener("click", () => { sketchState.strokes = []; redrawSketch(); saveSession(); refreshLive(); });
  $("sketchPhoto").addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try {
      setSketchPhoto(await shrinkImage(file, 1400));
      saveSession();
      refreshLive();
    } catch (err) {
      alert("ছবি লোড হয়নি: " + err.message);
    }
  });
  $("sketchPhotoRemove").addEventListener("click", () => { setSketchPhoto(null); saveSession(); refreshLive(); });
}

function redrawSketch() {
  const { ctx } = sketchState;
  if (!ctx) return;
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, SKETCH_W, SKETCH_H);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  sketchState.strokes.forEach((s) => {
    ctx.strokeStyle = s.t === "eraser" ? "#fff" : "#111827";
    ctx.lineWidth = s.t === "eraser" ? 28 : 4;
    ctx.beginPath();
    s.p.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    if (s.p.length === 1) ctx.lineTo(s.p[0][0] + 0.1, s.p[0][1]);
    ctx.stroke();
  });
}

function setSketchPhoto(dataUrl) {
  sketchState.photo = dataUrl || null;
  const img = $("sketchPhotoPreview");
  if (!img) return;
  img.src = dataUrl || "";
  img.classList.toggle("hidden", !dataUrl);
  $("sketchPhotoRemove").classList.toggle("hidden", !dataUrl);
  $("sketchCanvas").classList.toggle("hidden", !!dataUrl);
  $("sketchDrawTools").style.display = dataUrl ? "none" : "contents";
  $("sketchPhotoBtn").textContent = dataUrl ? "📷 ছবি বদলান" : "📷 ছবি দিন";
}

function shrinkImage(file, maxSide) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, maxSide / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      const x = c.getContext("2d");
      x.fillStyle = "#fff";
      x.fillRect(0, 0, c.width, c.height);
      x.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL("image/jpeg", 0.82));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("invalid image")); };
    img.src = url;
  });
}

/* ---------------------------------------------------------------- submit */
async function handleSubmit(e) {
  e.preventDefault();
  const missing = validate().missing;
  if (missing.length) {
    $("successBanner").classList.add("hidden");
    paintMissing(missing, true);
    return;
  }
  paintMissing([], false);
  const btn = $("submitBtn");
  btn.disabled = true;
  $("submitLabel").textContent = "⏳ PDF তৈরি হচ্ছে...";
  try {
    const filename = await generatePDF(readAll());
    clearAll();
    $("successMsg").textContent = `"${filename}" সেভ হয়েছে। ফর্ম খালি করা হয়েছে — পরের জমির জন্য প্রস্তুত।`;
    $("successBanner").classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
  } catch (err) {
    console.error(err);
    alert("PDF তৈরি হয়নি: " + (err && err.message ? err.message : err));
  } finally {
    btn.disabled = false;
    $("submitLabel").textContent = "📄 Submit & PDF";
  }
}

/* ---------------------------------------------------------------- PDF — same 5-page layout as the Word form */
const PAGE_W = 794, PAGE_H = 1123;
const PAD_T = 56, PAD_X = 72, FOOT_H = 70;
const BODY_H = PAGE_H - PAD_T - FOOT_H;

const RPT_CSS = `
.rpt-page{width:${PAGE_W}px;height:${PAGE_H}px;background:#fff;color:#000;font-family:"AMK Bangla","Noto Sans Bengali",sans-serif;font-size:12.5px;line-height:1.5;position:relative;box-sizing:border-box;padding:${PAD_T}px ${PAD_X}px 0;overflow:hidden}
.rpt-page *{box-sizing:border-box}
.rpt-body{width:${PAGE_W - PAD_X * 2}px;transform-origin:top left}
.rpt-foot{position:absolute;left:${PAD_X}px;right:${PAD_X}px;bottom:26px;display:flex;justify-content:space-between;align-items:flex-end;font-size:12px}
.rpt-foot .sgw{min-width:200px;max-width:320px}
.rpt-foot .sn{font-size:15px;font-weight:700;text-align:center;padding:0 6px 2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rpt-foot .sg{border-top:1px solid #000;padding-top:3px}
.rpt-foot .pn{font-family:"Times New Roman",serif;font-size:13px}
.top-meta{margin-left:52%;font-size:12px;line-height:1.6;margin-bottom:6px}
.sec{font-weight:700;font-size:13.5px;margin:14px 0 8px}
.sec.first{margin-top:0}
.sub{font-weight:700;font-size:12px;margin:4px 0 8px}
table{width:100%;border-collapse:collapse}
td,th{border:1px solid #777;padding:4px 7px;vertical-align:middle;text-align:left}
th{font-weight:400;text-align:center}
td.lb{width:34%}
td.co{width:18px;text-align:center;padding:0}
td.bx{width:34px;text-align:center}
.tall td{height:44px}
.mid td{height:34px}
.cb{display:inline-flex;align-items:center;margin:1px 9px 1px 0;white-space:nowrap}
.cb i{display:inline-block;width:11px;height:11px;border:1.1px solid #000;margin-right:4px;position:relative;flex-shrink:0}
.cb.on{font-weight:700}
.cb.on i:after{content:"";position:absolute;left:3px;top:-1px;width:3.5px;height:8px;border:solid #000;border-width:0 2px 2px 0;transform:rotate(45deg)}
.box-only{display:inline-block;width:12px;height:12px;border:1.1px solid #000;position:relative;vertical-align:middle}
.box-only.on:after{content:"";position:absolute;left:3.5px;top:-1px;width:3.5px;height:8px;border:solid #000;border-width:0 2px 2px 0;transform:rotate(45deg)}
.fl{display:inline-block;min-width:70px;border-bottom:1px dotted #000;padding:0 4px;font-weight:700}
.wrap{white-space:pre-wrap;word-break:break-word}
.note{text-align:center;font-weight:700;font-size:12px;margin:12px 0 4px}
.hint{font-size:11px}
.remark{border:1px solid #777;height:190px;padding:5px 8px;margin-top:16px}
.sketch-wrap{position:relative;margin-top:128px}
.compass{position:absolute;right:12px;top:-126px;width:150px;height:120px;font-size:12px}
.compass span{position:absolute}
.sketch-box{border:1px solid #777;height:660px}
.sketch-box .t{border-bottom:1px solid #777;padding:3px 8px;font-size:13px;height:28px;overflow:hidden}
.sketch-box .in{height:630px;display:flex;padding:10px;align-items:center;justify-content:center;overflow:hidden}
.sketch-box .in img{display:block;max-width:${PAGE_W - PAD_X * 2 - 22}px;max-height:608px;width:auto;height:auto}
`;

const H = esc;
function cbList(options, picked, otherText, withOther) {
  const all = withOther ? [...options, OTHER] : options;
  return all
    .map((o) => {
      const on = picked.includes(o);
      const label = o === OTHER ? `${OTHER_LABEL}${on && otherText ? `: ${otherText}` : ""}` : o;
      return `<span class="cb ${on ? "on" : ""}"><i></i>${H(label)}</span>`;
    })
    .join("");
}
const fl = (t, w) => `<span class="fl" ${w ? `style="min-width:${w}px"` : ""}>${H(t) || "&nbsp;"}</span>`;
const distHtml = (d) =>
  `${fl(d.num)} ${cbList(["মিটার", "কিলোমিটার"], [d.unit], "", false)} দূরত্ব<br>${cbList(DIRS8, [d.dir], "", false)} দিক<br>${fl(d.place, 220)} থেকে`;
const tr = (label, valueHtml, cls = "") => `<tr class="${cls}"><td class="lb">${label}</td><td class="co">:</td><td>${valueHtml}</td></tr>`;

function compassSvg() {
  return `<div class="compass">
    <span style="left:66px;top:0">উত্তর</span><span style="left:0;top:46px">পশ্চিম</span>
    <span style="right:0;top:46px">পূর্ব</span><span style="left:62px;top:100px">দক্ষিণ</span>
    <svg width="70" height="70" viewBox="0 0 70 70" style="position:absolute;left:44px;top:20px">
      <g fill="#000"><path d="M35 2 L42 16 L37 16 L37 33 L53 33 L53 28 L68 35 L53 42 L53 37 L37 37 L37 54 L42 54 L35 68 L28 54 L33 54 L33 37 L17 37 L17 42 L2 35 L17 28 L17 33 L33 33 L33 16 L28 16 Z"/></g>
    </svg></div>`;
}

function buildPages(v) {
  const F = Object.fromEntries(allFields().map((f) => [f.id, f]));
  const ch = (id) => cbList(F[id].options, v[id].picked, v[id].otherText, !!F[id].other);
  const feat = (id) => {
    const f = F[id];
    const x = v[id];
    if (f.type === "distance") return tr(f.label, distHtml(x));
    if (f.type === "income")
      return tr(f.label, `<table style="border:none"><tr><td style="border:none;padding:0;width:58%">মাসিক: ${fl(x.month, 90)} টাকা<br>বার্ষিক: ${fl(x.year, 90)} টাকা</td>
        <td style="border:none;padding:0">তথ্য প্রদানকারী<br>${cbList(["মালিকের প্রতিনিধি", "মালিক"], x.src.picked, x.src.otherText, true).replace(/<\/span><span/g, "</span><br><span")}</td></tr></table>`);
    let h = ch(id);
    if (f.detailWhen) h += `<br><span class="hint">(${H(f.hint)})</span>${x.selected === f.detailWhen && x.detail ? `<br>বিস্তারিত: ${fl(x.detail)}` : ""}`;
    return tr(f.label, h);
  };
  const p = [];

  // ---- Page 1
  let cl = "";
  for (let i = 0; i < 5; i++) {
    cl += `<tr class="mid"><td>${BN_DIGITS[i + 1]}. ${H(CHECKLIST_ITEMS[i])}</td><td class="bx"><span class="box-only ${v.checklist[i] ? "on" : ""}"></span></td>
      <td>${i + 6 === 10 ? "১০" : BN_DIGITS[i + 6]}. ${H(CHECKLIST_ITEMS[i + 5])}</td><td class="bx"><span class="box-only ${v.checklist[i + 5] ? "on" : ""}"></span></td></tr>`;
  }
  p.push(`
    <div class="top-meta">একাউন্টের নামঃ ${fl(v.account_name, 160)}<br>AMK রেফারেন্সঃ ${fl(v.amk_ref, 160)}<br>তারিখঃ ${fl(v.survey_date, 100)}</div>
    <div class="sec first">১. চেক লিস্ট:</div>
    <div class="sub" style="margin-top:20px">জমির জন্যঃ</div>
    <table>${cl}</table>
    <div class="note">দ্রষ্টব্যঃ এই ফিল্ড রিপোর্ট টি সম্পূর্ণ পূরণ করিতে হবে, না হয় এটি গ্রহণ যোগ্য নয়।</div>
    <div class="sec">২. গ্রাহকের তথ্যঃ</div>
    <table class="tall">
      ${tr(F.account_name.label, H(v.account_name))}
      ${tr(F.contact_name.label, H(v.contact_name))}
      ${tr(F.contact_mobile.label, H(v.contact_mobile))}
      ${tr(F.relation.label, ch("relation"))}
    </table>
    <div class="sec" style="margin-top:22px">৩. সম্পত্তির বিবরণ: (সম্পত্তি= জমি/বিল্ডিং/ফ্লাট)</div>
    <table class="tall">
      ${tr(F.prop_address.label, `<span class="wrap">${H(v.prop_address)}</span>`)}
      ${tr("জমির মোট ক্ষেত্রফল (শতাংশ) /<br>অচিহ্নিত অবিভক্ত অংশ (শতাংশ)", `${v.land_area ? H(v.land_area) + " শতাংশ" : "—"} / ${v.undivided_share ? H(v.undivided_share) + " শতাংশ" : "—"}`)}
      ${tr(F.how_to_reach.label, `<span class="wrap">${H(v.how_to_reach)}</span>`, "")}
    </table>`);

  // ---- Page 2
  const bd = DIRS4.map((d, di) => `<tr class="mid"><td>${d}</td>${BOUNDARY_COLS.map((c) => `<td>${H(v.boundary[di][c.k])}</td>`).join("")}</tr>`).join("");
  const s5 = FORM_SCHEMA[4].fields.map((f) => f.id);
  const split = s5.indexOf("dist_govt") + 1;
  p.push(`
    <div class="sec first">৪. সম্পত্তির চৌহোদ্দি:</div>
    <table><tr><th style="width:12%">দিক</th>${BOUNDARY_COLS.map((c) => `<th>${c.label}</th>`).join("")}</tr>${bd}</table>
    <div class="sec" style="margin-top:20px">৫. সম্পত্তির অন্যান্য বৈশিষ্ট্য:</div>
    <table>${s5.slice(0, split).map(feat).join("")}</table>`);

  // ---- Page 3
  p.push(`<table>${s5.slice(split).map(feat).join("")}</table>`);

  // ---- Page 4
  const u = v.unit;
  const pctOf = (k) => (u.selected === k ? fl(u.pct, 40) : fl("", 40));
  const unitRow = ["শতাংশ", "কাঠা", "গন্ডা", "বিঘা"]
    .map((k) => `<span class="cb ${u.selected === k ? "on" : ""}"><i></i>${k}${k === "শতাংশ" ? "" : ` (${pctOf(k)}শতাংশ)`}</span>`)
    .join("") + `<span class="cb ${u.selected === OTHER ? "on" : ""}"><i></i>অন্যান্য${u.selected === OTHER ? `: ${H(u.otherText)} (${fl(u.pct, 40)}শতাংশ)` : ""}</span>`;
  const comp = v.comparables.rows.map((r) => `<tr style="height:30px"><td>${H(r.name)}</td><td>${H(r.job)}</td><td>${H(r.price)}</td><td>${H(r.phone)}</td></tr>`).join("");
  p.push(`
    <div class="sec first" style="margin-top:28px">৬. মূল্যের তথ্যঃ</div>
    <div class="sub">জমির জন্যঃ</div>
    <table><tr><td style="font-size:11.5px">${unitRow}</td></tr></table>
    <table style="margin-top:18px">
      <tr><th style="width:28%">নাম</th><th style="width:18%">পেশা</th><th style="width:24%">মূল্য (${cbList(["জমি", "ফ্লাট"], [v.comparables.kind], "", false)})</th><th>নাম্বার</th></tr>${comp}
    </table>
    <div class="remark">মন্তব্যঃ <span class="wrap">${H(v.remarks)}</span></div>
    <table class="mid" style="margin-top:24px">
      ${tr(F.surveyor.label, H(v.surveyor))}
      ${tr(F.survey_date.label, H(v.survey_date))}
      ${tr(F.amk_ref.label, H(v.amk_ref))}
      ${tr("প্রতি শতাংশে জমির বর্তমান মূল্য (টাকা)", H(v.price_per_decimal))}
      ${tr("প্রতি বর্গফুট ফ্ল্যাটের/বিল্ডিং মূল্য (টাকা)", H(v.price_per_sqft) || "প্রযোজ্য নয়")}
    </table>`);

  // ---- Page 5
  const imgs = [];
  if (v.sketch.photo) imgs.push(v.sketch.photo);
  else if (sketchState.strokes.length) imgs.push(sketchState.canvas.toDataURL("image/png"));
  p.push(`
    <div class="sketch-wrap">${compassSvg()}
      <div class="sketch-box"><div class="t">সম্পত্তি তে যাওয়ার নকশাঃ</div>
        <div class="in">${imgs.map((s) => `<img src="${s}">`).join("")}</div></div>
    </div>
    <div style="margin-top:14px;font-size:12px">নির্দিষ্ট কোনো স্থান থেকে দূরত্ব যা নকশা মধ্যে উল্লেখ রয়েছে:</div>
    <table><tr><td style="font-size:12px;padding:6px 8px">${distHtml(v.dist_sketch)}</td></tr></table>`);
  return p;
}

function pageShell(n, total, inner, sign) {
  return `<div class="rpt-page"><div class="rpt-body">${inner}</div>
    <div class="rpt-foot"><div class="sgw"><div class="sn">${H(sign)}</div><div class="sg">স্বাক্ষর</div></div><div class="pn">Page <b>${n}</b> of <b>${total}</b></div></div></div>`;
}

async function waitImages(el) {
  await Promise.all(Array.from(el.querySelectorAll("img")).map((im) => (im.complete ? Promise.resolve() : new Promise((r) => { im.onload = im.onerror = r; }))));
}

async function generatePDF(v) {
  if (!window.jspdf || !window.htmlToImage) throw new Error("PDF library লোড হয়নি — পেজ রিলোড করুন।");
  try {
    await Promise.all([document.fonts.load('400 12px "AMK Bangla"', "অআ abc"), document.fonts.load('700 12px "AMK Bangla"', "অআ abc")]);
  } catch (_) {}

  const host = $("pdfHost");
  const pages = buildPages(v);
  host.innerHTML = `<style>${RPT_CSS}</style>` + pages.map((p, i) => pageShell(i + 1, pages.length, p, v.signature)).join("");
  await waitImages(host);

  // long text? shrink that page a little so nothing is cut
  host.querySelectorAll(".rpt-body").forEach((b) => {
    const h = b.scrollHeight;
    if (h > BODY_H) {
      const s = BODY_H / h;
      b.style.transform = `scale(${s})`;
      b.style.width = `${(PAGE_W - PAD_X * 2) / s}px`;
    }
  });

  const pageEls = Array.from(host.querySelectorAll(".rpt-page"));
  const fontEmbedCSS = await window.htmlToImage.getFontEmbedCSS(pageEls[0]).catch(() => "");
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait", compress: true });

  for (let i = 0; i < pageEls.length; i++) {
    const jpg = await window.htmlToImage.toJpeg(pageEls[i], {
      quality: 0.9, pixelRatio: 2, backgroundColor: "#ffffff", width: PAGE_W, height: PAGE_H, fontEmbedCSS, cacheBust: false,
    });
    if (i > 0) doc.addPage();
    doc.addImage(jpg, "JPEG", 0, 0, 210, 297, undefined, "FAST");
  }
  host.innerHTML = "";

  const safe = (s) => toLatinDigits(s).replace(/[^A-Za-z0-9\-]+/g, "_").replace(/^_|_$/g, "").slice(0, 40);
  const filename = `Land_Field_Report_${safe(v.amk_ref) || "AMK"}_${safe(normalizeDate(v.survey_date) || todayDMY())}.pdf`;
  if (isNativeApp()) await saveNativePdf(doc, filename);
  else doc.save(filename);
  return filename;
}

/* ---------------------------------------------------------------- APK (Capacitor) save */
function isNativeApp() {
  return !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
}
function getNativePlugin(name) {
  const C = window.Capacitor;
  if (C.Plugins && C.Plugins[name]) return C.Plugins[name];
  return C.registerPlugin ? C.registerPlugin(name) : null;
}
async function saveNativePdf(doc, filename) {
  const FS = getNativePlugin("Filesystem");
  const Share = getNativePlugin("Share");
  const base64 = doc.output("datauristring").split(",")[1];
  try {
    await FS.writeFile({ path: "AMK Land Reports/" + filename, data: base64, directory: "DOCUMENTS", recursive: true });
  } catch (e) {
    console.warn("[APK] Documents save failed:", e);
  }
  const res = await FS.writeFile({ path: filename, data: base64, directory: "CACHE" });
  await Share.share({ title: filename, files: [res.uri], dialogTitle: "PDF সেভ / শেয়ার" });
}

/* ---------------------------------------------------------------- PWA */
function initPWA() {
  const pill = $("offlineStatusPill");
  const installBtn = $("installAppBtn");
  const modal = $("installHelpModal");
  const native = isNativeApp();
  $("buildTag").textContent = native ? "Build: APK (WebView) v1" : "Build: Chrome / Web";

  if (typeof window.__amkApplyAppMobileLock === "function") window.__amkApplyAppMobileLock(true);
  const standalone = () => (typeof window.__amkIsStandaloneApp === "function" ? window.__amkIsStandaloneApp() : false);
  const syncBtn = () => installBtn && installBtn.classList.toggle("hidden", standalone());
  const net = () => {
    pill.textContent = navigator.onLine ? "Online · Offline Ready" : "Offline · কাজ চলবে";
    pill.classList.toggle("status-offline", !navigator.onLine);
    pill.classList.toggle("status-online", navigator.onLine);
  };
  net();
  syncBtn();
  window.addEventListener("online", net);
  window.addEventListener("offline", net);
  window.addEventListener("amk-install-ready", syncBtn);

  if ("serviceWorker" in navigator && !native) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js", { scope: "./" }).then((r) => navigator.onLine && r.update().catch(() => {})).catch((e) => console.warn("[PWA] SW failed", e));
    });
  }

  const closeModal = () => modal.classList.add("hidden");
  $("closeInstallModalBtn").addEventListener("click", closeModal);
  $("okInstallModalBtn").addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => e.target === modal && closeModal());
  installBtn.addEventListener("click", async () => {
    const p = window.__amkDeferredPrompt;
    if (p) {
      try {
        p.prompt();
        await p.userChoice;
        window.__amkDeferredPrompt = null;
        syncBtn();
        return;
      } catch (_) {
        window.__amkDeferredPrompt = null;
      }
    }
    modal.classList.remove("hidden");
  });
  window.addEventListener("appinstalled", () => { window.__amkDeferredPrompt = null; closeModal(); syncBtn(); });
}

/* app left open overnight / new year: auto date moves to today */
function refreshAutoDates() {
  let changed = false;
  document.querySelectorAll(".date-text").forEach((el) => {
    if (el.dataset.auto === "1" && el.value !== todayDMY()) {
      el.value = todayDMY();
      changed = true;
    }
  });
  if (changed) { saveSession(); refreshLive(); }
}
document.addEventListener("visibilitychange", () => { if (!document.hidden) refreshAutoDates(); });
window.addEventListener("focus", refreshAutoDates);
window.addEventListener("pageshow", refreshAutoDates);
setInterval(refreshAutoDates, 60000);

function syncTopbarH() {
  const t = document.querySelector(".topbar");
  if (t) document.documentElement.style.setProperty("--topbar-h", t.offsetHeight + 8 + "px");
}
window.addEventListener("resize", syncTopbarH);

document.addEventListener("DOMContentLoaded", () => {
  renderForm();
  syncTopbarH();
  initPWA();
});
