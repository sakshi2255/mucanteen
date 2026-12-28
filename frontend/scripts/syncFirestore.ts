import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { initializeApp, cert, getApps } from 'firebase-admin/app';
import {
  getFirestore,
  type Firestore,
  type DocumentReference,
  type WriteBatch,
} from 'firebase-admin/firestore';
import {
  INITIAL_CANTEENS,
  INITIAL_CATEGORIES,
  INITIAL_MENU_ITEMS,
  INITIAL_PROMOTIONS,
} from '../src/services/seedData';

type BatchOp =
  | { kind: 'set'; ref: DocumentReference; data: Record<string, unknown>; merge?: boolean }
  | { kind: 'update'; ref: DocumentReference; data: Record<string, unknown> }
  | { kind: 'delete'; ref: DocumentReference };

interface CollectionSyncConfig {
  collectionName: string;
  idField: string;
  records: Record<string, unknown>[];
  hasUpdatedAt: boolean;
  labelField: string;
  prepareUpdatePayload?: (
    incoming: Record<string, unknown>,
    existing: Record<string, unknown>
  ) => Record<string, unknown>;
}

const MAX_BATCH_OPS = 400;

const args = process.argv.slice(2);
const isDryRun = args.includes('--dry-run');
const isHardDelete = args.includes('--hard-delete');
const rawKeyArg = args.find((a) => a.startsWith('--key='))?.slice('--key='.length);
const cleanKeyArg = rawKeyArg?.replace(/^["']|["']$/g, '');

const keyPath = path.resolve(
  cleanKeyArg ||
    process.env.GOOGLE_APPLICATION_CREDENTIALS ||
    path.join(process.cwd(), 'serviceAccountKey.json')
);

if (!existsSync(keyPath)) {
  console.error(
    `Service account key not found at:\n  ${keyPath}\n\n` +
      'Download it from Firebase Console -> Project settings -> Service accounts -> Generate new private key,\n' +
      'save it as Frontend/serviceAccountKey.json (already in .gitignore), or pass --key=<path>.'
  );
  process.exit(1);
}

const serviceAccount = JSON.parse(readFileSync(keyPath, 'utf8'));
if (!serviceAccount.project_id || !serviceAccount.client_email || !serviceAccount.private_key) {
  console.error('Invalid serviceAccountKey.json: missing project_id, client_email, or private_key.');
  process.exit(1);
}

if (getApps().length === 0) {
  initializeApp({ credential: cert(serviceAccount) });
}

const db = getFirestore();
const syncNowIso = new Date().toISOString();

async function commitOperations(firestore: Firestore, ops: BatchOp[]): Promise<void> {
  if (ops.length === 0) return;

  for (let i = 0; i < ops.length; i += MAX_BATCH_OPS) {
    const chunk = ops.slice(i, i + MAX_BATCH_OPS);
    const batch: WriteBatch = firestore.batch();

    for (const op of chunk) {
      if (op.kind === 'set') {
        if (op.merge) batch.set(op.ref, op.data, { merge: true });
        else batch.set(op.ref, op.data);
      } else if (op.kind === 'update') {
        batch.update(op.ref, op.data);
      } else {
        batch.delete(op.ref);
      }
    }

    await batch.commit();
    console.log(
      `  Committed batch ${Math.floor(i / MAX_BATCH_OPS) + 1} (${chunk.length} op${chunk.length === 1 ? '' : 's'})`
    );
  }
}

async function syncCollection(config: CollectionSyncConfig): Promise<void> {
  const colRef = db.collection(config.collectionName);
  const existingSnap = await colRef.get();

  const existingMap = new Map<string, Record<string, unknown>>();
  existingSnap.forEach((docSnap) => {
    existingMap.set(docSnap.id, docSnap.data());
  });

  const seedIds = new Set<string>();
  const ops: BatchOp[] = [];
  let createCount = 0;
  let updateCount = 0;
  let staleActionCount = 0;
  let alreadyInactiveCount = 0;
  const stalePreview: string[] = [];

  for (const record of config.records) {
    const docId = String(record[config.idField] ?? '').trim();
    if (!docId) {
      throw new Error(`Missing ${config.idField} in ${config.collectionName} seed record.`);
    }
    seedIds.add(docId);

    const ref = colRef.doc(docId);
    const existing = existingMap.get(docId);

    if (!existing) {
      const data: Record<string, unknown> = { ...record };
      if (config.hasUpdatedAt) {
        data.updated_at = syncNowIso;
      }
      ops.push({ kind: 'set', ref, data });
      createCount++;
    } else {
      const baseData: Record<string, unknown> = { ...record };
      delete baseData.created_at;
      if (config.hasUpdatedAt) {
        baseData.updated_at = syncNowIso;
      }
      const mergedData = config.prepareUpdatePayload
        ? config.prepareUpdatePayload(baseData, existing)
        : baseData;

      ops.push({ kind: 'set', ref, data: mergedData, merge: true });
      updateCount++;
    }
  }

  for (const [docId, existingData] of existingMap.entries()) {
    if (seedIds.has(docId)) continue;

    const label = existingData[config.labelField]
      ? `${docId} (${String(existingData[config.labelField])})`
      : docId;

    if (isHardDelete) {
      ops.push({ kind: 'delete', ref: colRef.doc(docId) });
      stalePreview.push(label);
      staleActionCount++;
    } else if (existingData.is_active !== false) {
      const updatePayload: Record<string, unknown> = { is_active: false };
      if (config.hasUpdatedAt) {
        updatePayload.updated_at = syncNowIso;
      }
      ops.push({ kind: 'update', ref: colRef.doc(docId), data: updatePayload });
      stalePreview.push(label);
      staleActionCount++;
    } else {
      alreadyInactiveCount++;
    }
  }

  const staleVerb = isHardDelete ? 'delete' : 'deactivate';
  console.log(`\n[${config.collectionName}]`);
  console.log(
    `  create: ${createCount} | update (merge): ${updateCount} | ${staleVerb}: ${staleActionCount} | already inactive: ${alreadyInactiveCount}`
  );

  if (stalePreview.length > 0) {
    const shown = stalePreview.slice(0, 15);
    console.log(`  Stale docs to ${staleVerb}:`);
    for (const line of shown) {
      console.log(`    - ${line}`);
    }
    if (stalePreview.length > shown.length) {
      console.log(`    ... and ${stalePreview.length - shown.length} more`);
    }
  }

  if (!isDryRun) {
    await commitOperations(db, ops);
  }
}

async function main(): Promise<void> {
  console.log('MU Canteen Firestore Sync');
  console.log(`  Project : ${serviceAccount.project_id}`);
  console.log(`  Mode    : ${isDryRun ? 'DRY RUN (no writes)' : 'LIVE WRITE'}`);
  console.log(`  Stale   : ${isHardDelete ? 'HARD DELETE' : 'SOFT HIDE (is_active: false)'}`);

  const configs: CollectionSyncConfig[] = [
    {
      collectionName: 'canteens',
      idField: 'canteen_id',
      records: INITIAL_CANTEENS as unknown as Record<string, unknown>[],
      hasUpdatedAt: true,
      labelField: 'name',
      prepareUpdatePayload: (incoming) => {
        // Keep live operator controls (open/closed & acceptance mode) unchanged
        const copy = { ...incoming };
        delete copy.is_open;
        delete copy.acceptance_mode;
        return copy;
      },
    },
    {
      collectionName: 'menuCategories',
      idField: 'menu_category_id',
      records: INITIAL_CATEGORIES as unknown as Record<string, unknown>[],
      hasUpdatedAt: false,
      labelField: 'category_name',
    },
    {
      collectionName: 'menuItems',
      idField: 'menu_item_id',
      records: INITIAL_MENU_ITEMS as unknown as Record<string, unknown>[],
      hasUpdatedAt: true,
      labelField: 'item_name',
      prepareUpdatePayload: (incoming, existing) => {
        // Keep live Sold-Out toggle and any uploaded photo URL
        const copy = { ...incoming };
        delete copy.is_available;
        if (existing.image_url) {
          delete copy.image_url;
        }
        return copy;
      },
    },
    {
      collectionName: 'promotions',
      idField: 'promotion_id',
      records: INITIAL_PROMOTIONS as unknown as Record<string, unknown>[],
      hasUpdatedAt: false,
      labelField: 'title',
    },
  ];

  for (const cfg of configs) {
    await syncCollection(cfg);
  }

  console.log(
    isDryRun
      ? '\nDry run complete. Re-run without --dry-run to apply changes.'
      : '\nSync complete.'
  );
}

main().catch((err) => {
  console.error('\nSync failed:', err);
  process.exit(1);
});