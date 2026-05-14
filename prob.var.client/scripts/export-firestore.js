import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initializeApp, cert } from 'firebase-admin/app';
import {
  getFirestore,
  Timestamp,
  GeoPoint,
  FieldPath,
  DocumentReference,
} from 'firebase-admin/firestore';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PAGE = 500;

function serializeValue(val) {
  if (val === null || val === undefined) return val;
  if (typeof val !== 'object') return val;
  if (val instanceof Timestamp) {
    return { __firestore: 'Timestamp', iso: val.toDate().toISOString() };
  }
  if (val instanceof GeoPoint) {
    return { __firestore: 'GeoPoint', latitude: val.latitude, longitude: val.longitude };
  }
  if (val instanceof DocumentReference) {
    return { __firestore: 'DocumentReference', path: val.path };
  }
  if (Buffer.isBuffer(val)) {
    return { __firestore: 'Bytes', base64: val.toString('base64') };
  }
  if (Array.isArray(val)) return val.map(serializeValue);
  const out = {};
  for (const [k, v] of Object.entries(val)) {
    out[k] = serializeValue(v);
  }
  return out;
}

async function* paginateDocs(colRef) {
  let last = null;
  for (;;) {
    let q = colRef.orderBy(FieldPath.documentId()).limit(PAGE);
    if (last) q = q.startAfter(last);
    const snap = await q.get();
    if (snap.empty) break;
    yield snap.docs;
    last = snap.docs[snap.docs.length - 1];
    if (snap.size < PAGE) break;
  }
}

async function exportDocRecursive(docSnap) {
  const data = serializeValue(docSnap.data());
  const subcols = await docSnap.ref.listCollections();
  const children = {};
  for (const sub of subcols) {
    children[sub.id] = await exportCollection(sub);
  }
  return Object.keys(children).length ? { data, subcollections: children } : { data };
}

async function exportCollection(colRef) {
  const documents = [];
  for await (const page of paginateDocs(colRef)) {
    for (const d of page) {
      const node = await exportDocRecursive(d);
      documents.push({ id: d.id, ...node });
    }
  }
  return { documentCount: documents.length, documents };
}

async function main() {
  const projectRoot = path.join(__dirname, '..');
  const serviceAccountPath = path.join(projectRoot, 'serviceAccountKey.json');
  const outPath = path.join(projectRoot, 'firestore-export.json');

  const serviceAccountRaw = await readFile(serviceAccountPath, 'utf8');
  const serviceAccount = JSON.parse(serviceAccountRaw);

  initializeApp({ credential: cert(serviceAccount) });
  const db = getFirestore();

  const rootCols = await db.listCollections();
  const exportRoot = {};
  let totalDocs = 0;

  for (const col of rootCols) {
    const name = col.id;
    process.stderr.write(`Коллекция: ${name}…\n`);
    exportRoot[name] = await exportCollection(col);
    totalDocs += exportRoot[name].documentCount;
  }

  const payload = {
    exportedAt: new Date().toISOString(),
    projectId: serviceAccount.project_id,
    rootCollectionCount: rootCols.length,
    approximateRootDocuments: totalDocs,
    database: exportRoot,
  };

  await writeFile(outPath, JSON.stringify(payload, null, 2), 'utf8');
  process.stderr.write(`Готово: ${outPath}\n`);
  console.log(outPath);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
