/**
 * Creates (or resets) two TEST accounts for WorkerConnect:
 *   - a customer
 *   - a worker, already online with a profile on the map
 *
 * Both are email + password accounts (not Google) and are marked as "email confirmed",
 * so nobody needs to open a verification email.
 *
 * It uses the Firebase Admin SDK, which runs on YOUR computer with a private key.
 * That key has full control of your project: never share it, never upload it.
 *
 * Setup (once):
 *   1. Firebase Console > Project settings (gear) > Service accounts > Generate new private key.
 *   2. Save the downloaded file in this folder and rename it to:  serviceAccount.json
 *   3. npm install firebase-admin --no-save
 *
 * Run:
 *   node create-test-accounts.mjs            create / reset the two accounts
 *   node create-test-accounts.mjs --delete   remove them again (do this before launch)
 */

import { readFileSync } from "node:fs";

// --- change these if you like --------------------------------------------------------------
const PASSWORD = "Test@12345";

// The worker's pin on the map. Default is central Kozhikode; use your own area's coordinates.
const WORKER_LAT = Number(process.env.WORKER_LAT || 11.2588);
const WORKER_LNG = Number(process.env.WORKER_LNG || 75.7804);

const ACCOUNTS = [
  {
    role: "customer",
    email: "customer.test@workerconnect.test", // ".test" is reserved, so no real person is emailed
    name: "Test Customer",
    phone: "9000000001",
  },
  {
    role: "worker",
    email: "worker.test@workerconnect.test",
    name: "Test Worker",
    phone: "9000000002",
  },
];
// -------------------------------------------------------------------------------------------

let initializeApp, cert, getAuth, getFirestore, FieldValue;
try {
  ({ initializeApp, cert } = await import("firebase-admin/app"));
  ({ getAuth } = await import("firebase-admin/auth"));
  ({ getFirestore, FieldValue } = await import("firebase-admin/firestore"));
} catch {
  console.error("\nfirebase-admin isn't installed. Run this first, then try again:\n\n  npm install firebase-admin --no-save\n");
  process.exit(1);
}

let key;
try {
  key = JSON.parse(readFileSync(new URL("./serviceAccount.json", import.meta.url), "utf8"));
} catch {
  console.error(
    "\nCouldn't find serviceAccount.json in this folder.\n" +
      "Firebase Console > Project settings > Service accounts > Generate new private key,\n" +
      "then save the file here and rename it to serviceAccount.json.\n"
  );
  process.exit(1);
}

initializeApp({ credential: cert(key) });
const auth = getAuth();
const db = getFirestore();

console.log(`\nProject: ${key.project_id}\n`);

async function findUser(email) {
  try {
    return await auth.getUserByEmail(email);
  } catch (err) {
    if (err.code === "auth/user-not-found") return null;
    throw err;
  }
}

async function createOrReset(account) {
  const existing = await findUser(account.email);
  const fields = { password: PASSWORD, displayName: account.name, emailVerified: true };

  const user = existing
    ? await auth.updateUser(existing.uid, fields)
    : await auth.createUser({ email: account.email, ...fields });

  await db.collection("users").doc(user.uid).set(
    {
      name: account.name,
      email: account.email,
      phone: account.phone,
      role: account.role,
      createdAt: FieldValue.serverTimestamp(),
    },
    { merge: true }
  );

  if (account.role === "worker") {
    const profile = {
      uid: user.uid,
      name: account.name,
      profession: "Electrician",
      experience: "5",
      charge: 800,
      location: "Test location (Kozhikode)",
      phone: account.phone,
      email: account.email,
      about: "Test worker account. Safe to delete.",
      lat: WORKER_LAT,
      lng: WORKER_LNG,
      available: true,
      lastSeen: FieldValue.serverTimestamp(),
    };

    const found = await db.collection("workers").where("uid", "==", user.uid).limit(1).get();
    if (found.empty) {
      await db.collection("workers").add({ ...profile, createdAt: FieldValue.serverTimestamp() });
    } else {
      await found.docs[0].ref.set(profile, { merge: true });
    }
  }

  console.log(`${existing ? "Reset  " : "Created"}  ${account.role.padEnd(8)} ${account.email}`);
}

async function remove(account) {
  const user = await findUser(account.email);
  if (!user) {
    console.log(`Not found  ${account.email}`);
    return;
  }

  const workers = await db.collection("workers").where("uid", "==", user.uid).get();
  await Promise.all(workers.docs.map((d) => d.ref.delete()));
  await db.collection("users").doc(user.uid).delete();
  await auth.deleteUser(user.uid);
  console.log(`Deleted    ${account.role.padEnd(8)} ${account.email}`);
}

try {
  if (process.argv.includes("--delete")) {
    for (const account of ACCOUNTS) await remove(account);
    console.log("\nDone. (Bookings, fees and reviews made while testing are not deleted.)\n");
  } else {
    for (const account of ACCOUNTS) await createOrReset(account);
    console.log(`
Log in with these (email + password, no confirmation needed):

  CUSTOMER   customer.test@workerconnect.test   /   ${PASSWORD}
  WORKER     worker.test@workerconnect.test     /   ${PASSWORD}

For the worker, use the "I'm a worker" tab on the Log in page.
Delete them before launch:  node create-test-accounts.mjs --delete
`);
  }
} catch (err) {
  console.error("\nSomething went wrong:", err.message || err, "\n");
  process.exit(1);
}
