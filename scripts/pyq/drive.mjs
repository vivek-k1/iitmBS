import fs from "fs";
import path from "path";

export const DRIVE_ROOT = process.env.GOOGLE_DRIVE_FOLDER_ID || "1RWZU0ulz3MyBaSB9rkweG2Lea6YZhmSF";

// Foundation-level papers live in a separate source folder (not yet mirrored under DRIVE_ROOT),
// shared flat like the Diploma tree: course folders directly inside, no "Papers by Course" nesting.
const FOUNDATION_ROOT = "1G4DiGtFN65GyHNaTpqSVb2bVMdowrpBI";

// Courses whose Drive folder lives outside the normal tree for their level (e.g. a brand-new
// course added to the source folder before it was mirrored into DRIVE_ROOT's course tree).
const ALT_COURSE_FOLDERS = {
  DA6004: "1Y8fsXIeVKvMeYEs6tMPc3bmDu9pQalW0",
};

function decode(value) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

async function listFolderApi(id, key) {
  const out = [];
  let pageToken = "";
  do {
    const url = new URL("https://www.googleapis.com/drive/v3/files");
    url.searchParams.set("q", `'${id}' in parents and trashed = false`);
    url.searchParams.set("fields", "nextPageToken,files(id,name,mimeType,md5Checksum)");
    url.searchParams.set("pageSize", "1000");
    url.searchParams.set("key", key);
    if (pageToken) url.searchParams.set("pageToken", pageToken);
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Drive list failed (${res.status}) for ${id}`);
    const json = await res.json();
    for (const file of json.files || []) {
      out.push({
        id: file.id,
        name: file.name,
        kind: file.mimeType === "application/vnd.google-apps.folder" ? "folder" : "file",
        md5: file.md5Checksum || null,
      });
    }
    pageToken = json.nextPageToken || "";
  } while (pageToken);
  return out;
}

async function listFolderPublic(id) {
  const res = await fetch(`https://drive.google.com/embeddedfolderview?id=${id}`, {
    headers: { "user-agent": "Mozilla/5.0" },
  });
  if (res.status === 401 || res.status === 403) {
    throw new Error(`Drive folder ${id} is not public. In Google Drive, share it as "Anyone with the link". An API key cannot read a private folder; GOOGLE_DRIVE_API_KEY only works after that share.`);
  }
  if (!res.ok) throw new Error(`Drive folder page failed (${res.status}) for ${id}`);
  const html = await res.text();
  const out = [];
  for (const part of html.split('<div class="flip-entry"').slice(1)) {
    const fid = part.match(/id="entry-([^"]+)"/)?.[1];
    const title = decode(part.match(/class="flip-entry-title">([^<]*)/)?.[1] || "");
    if (!fid || !title) continue;
    out.push({ id: fid, name: title, kind: part.includes("/drive/folders/") ? "folder" : "file", md5: null });
  }
  return out;
}

export async function listFolder(id) {
  const key = process.env.GOOGLE_DRIVE_API_KEY;
  return key ? listFolderApi(id, key) : listFolderPublic(id);
}

export async function findCoursePdfs(code, level) {
  const upperCode = code.toUpperCase();
  if (ALT_COURSE_FOLDERS[upperCode]) {
    const files = await listFolder(ALT_COURSE_FOLDERS[upperCode]);
    return files.filter((entry) => entry.kind === "file" && entry.name.toLowerCase().endsWith(".pdf"));
  }
  if (level === "foundation") {
    const courses = await listFolder(FOUNDATION_ROOT);
    const folder = courses.find((entry) => entry.kind === "folder" && entry.name.toUpperCase().startsWith(`${upperCode}_`));
    if (!folder) throw new Error(`No foundation Drive folder for ${code}`);
    const files = await listFolder(folder.id);
    return files.filter((entry) => entry.kind === "file" && entry.name.toLowerCase().endsWith(".pdf"));
  }
  const root = await listFolder(DRIVE_ROOT);
  const treeName = level === "diploma" ? "Diploma Level - Question Papers" : "Degree Level - Question Papers";
  const tree = root.find((entry) => entry.kind === "folder" && entry.name === treeName);
  if (!tree) throw new Error(`Missing Drive folder “${treeName}”`);
  let parent = tree.id;
  if (level === "degree") {
    const inner = await listFolder(parent);
    const byCourse = inner.find((entry) => entry.kind === "folder" && entry.name === "Papers by Course");
    if (!byCourse) throw new Error("Degree papers folder has no “Papers by Course”");
    parent = byCourse.id;
  }
  const courses = await listFolder(parent);
  const folder = courses.find((entry) => entry.kind === "folder" && entry.name.toUpperCase().startsWith(`${upperCode}_`));
  if (!folder) throw new Error(`No ${level} Drive folder for ${code}`);
  const files = await listFolder(folder.id);
  return files.filter((entry) => entry.kind === "file" && entry.name.toLowerCase().endsWith(".pdf"));
}

export async function listCourseFolders() {
  const root = await listFolder(DRIVE_ROOT);
  const trees = [
    { level: "diploma", name: "Diploma Level - Question Papers", nested: null },
    { level: "degree", name: "Degree Level - Question Papers", nested: "Papers by Course" },
  ];
  const courses = [];
  const seenCodes = new Set();
  for (const tree of trees) {
    const top = root.find((entry) => entry.kind === "folder" && entry.name === tree.name);
    if (!top) continue;
    let parent = top.id;
    if (tree.nested) {
      const inner = await listFolder(parent);
      const nested = inner.find((entry) => entry.kind === "folder" && entry.name === tree.nested);
      if (!nested) continue;
      parent = nested.id;
    }
    const folders = (await listFolder(parent)).filter((entry) => entry.kind === "folder");
    for (const folder of folders) {
      const code = folder.name.split("_")[0].toUpperCase();
      if (!/^[A-Z]{2,3}\d{4}P?$/.test(code)) continue;
      const files = (await listFolder(folder.id)).filter((entry) => entry.kind === "file" && entry.name.toLowerCase().endsWith(".pdf"));
      courses.push({ level: tree.level, code, folderName: folder.name, files });
      seenCodes.add(code);
    }
  }
  // Foundation tree lives in a separate source folder, flat like Diploma.
  const foundationFolders = (await listFolder(FOUNDATION_ROOT)).filter((entry) => entry.kind === "folder");
  for (const folder of foundationFolders) {
    const code = folder.name.split("_")[0].toUpperCase();
    if (!/^[A-Z]{2,3}\d{4}P?$/.test(code)) continue;
    const files = (await listFolder(folder.id)).filter((entry) => entry.kind === "file" && entry.name.toLowerCase().endsWith(".pdf"));
    courses.push({ level: "foundation", code, folderName: folder.name, files });
    seenCodes.add(code);
  }
  // Courses whose folder lives outside the normal trees entirely (new courses not yet mirrored).
  for (const [code, folderId] of Object.entries(ALT_COURSE_FOLDERS)) {
    if (seenCodes.has(code)) continue;
    const files = (await listFolder(folderId)).filter((entry) => entry.kind === "file" && entry.name.toLowerCase().endsWith(".pdf"));
    courses.push({ level: "degree", code, folderName: code, files });
  }
  return courses;
}

export async function downloadPdf(id, dest) {
  const key = process.env.GOOGLE_DRIVE_API_KEY;
  const url = key
    ? `https://www.googleapis.com/drive/v3/files/${id}?alt=media&key=${encodeURIComponent(key)}`
    : `https://drive.google.com/uc?export=download&id=${encodeURIComponent(id)}`;
  const res = await fetch(url, { redirect: "follow", headers: { "user-agent": "Mozilla/5.0" } });
  if (!res.ok) throw new Error(`Download failed (${res.status}) for ${id}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.subarray(0, 5).toString("latin1") !== "%PDF-") {
    throw new Error(`Drive file ${id} did not return a PDF (${buf.length} bytes)`);
  }
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, buf);
  return buf;
}
