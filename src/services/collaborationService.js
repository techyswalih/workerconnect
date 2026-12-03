import {
  addDoc, collection, doc, getDoc, onSnapshot, orderBy, query,
  serverTimestamp, updateDoc, where, writeBatch,
} from "firebase/firestore";
import { db } from "./firebase";

export function listenNotifications(uid, callback, onError) {
  const q = query(collection(db, "notifications"), where("userId", "==", uid));
  return onSnapshot(q, (snap) => callback(snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a,b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0))), onError);
}

export async function createNotification(userId, type, title, body, bookingId = null) {
  if (!userId) return;
  return addDoc(collection(db, "notifications"), {
    userId, type, title, body, bookingId, read: false, createdAt: serverTimestamp(),
  });
}

export async function markNotificationRead(id) {
  return updateDoc(doc(db, "notifications", id), { read: true, readAt: serverTimestamp() });
}

export async function markAllNotificationsRead(items) {
  const batch = writeBatch(db);
  items.filter((item) => !item.read).forEach((item) => batch.update(doc(db, "notifications", item.id), { read: true, readAt: serverTimestamp() }));
  return batch.commit();
}

export async function conversationExists(bookingId) {
  const snap = await getDoc(doc(db, "conversations", bookingId));
  return snap.exists();
}

export function listenConversationMessages(bookingId, callback, onError) {
  const q = query(collection(db, "conversations", bookingId, "messages"), orderBy("createdAt", "asc"));
  return onSnapshot(q, (snap) => callback(snap.docs.map((d) => ({ id: d.id, ...d.data() }))), onError);
}

export async function sendMessage({ bookingId, senderId, recipientId, text, file }) {
  const cleanText = String(text || "").trim();
  let attachment = null;
  if (file) {
    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) throw new Error("Attach a PNG, JPG, WEBP or GIF image.");
    if (file.size > 250 * 1024) throw new Error("Images must be 250 KB or smaller.");
    attachment = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve({ dataUrl: reader.result, name: file.name, contentType: file.type, size: file.size });
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }
  if (!cleanText && !attachment) throw new Error("Write a message or attach an image.");
  const conversationRef = doc(db, "conversations", bookingId);
  const conversation = await getDoc(conversationRef);
  const batch = writeBatch(db);
  const lastMessage = cleanText || "Image attachment";
  if (!conversation.exists()) {
    const bookingSnap = await getDoc(doc(db, "bookings", bookingId));
    if (!bookingSnap.exists()) throw new Error("Booking not found.");
    const booking = bookingSnap.data();
    if (!["accepted", "started", "completed"].includes(booking.status) || ![booking.customerId, booking.workerUid].includes(senderId) || ![booking.customerId, booking.workerUid].includes(recipientId) || senderId === recipientId) {
      throw new Error("Messaging becomes available after the worker accepts this booking.");
    }
    batch.set(conversationRef, {
      bookingId, participantIds: [booking.customerId, booking.workerUid], customerId: booking.customerId,
      workerUid: booking.workerUid, createdAt: serverTimestamp(), lastMessage,
      lastMessageAt: serverTimestamp(), lastSenderId: senderId,
    });
  } else {
    batch.update(conversationRef, { lastMessage, lastMessageAt: serverTimestamp(), lastSenderId: senderId });
  }
  const messageRef = doc(collection(db, "conversations", bookingId, "messages"));
  batch.set(messageRef, {
    senderId, recipientId, text: cleanText, attachment,
    readBy: [senderId], createdAt: serverTimestamp(),
  });
  batch.set(doc(collection(db, "notifications")), {
    userId: recipientId, type: "message", title: "New message", body: cleanText || "You received an image.",
    bookingId, read: false, createdAt: serverTimestamp(),
  });
  await batch.commit();
}

export async function markMessagesRead(bookingId, userId, messages) {
  const unread = messages.filter((m) => m.senderId !== userId && !(m.readBy || []).includes(userId));
  if (!unread.length) return;
  const batch = writeBatch(db);
  unread.forEach((m) => batch.update(doc(db, "conversations", bookingId, "messages", m.id), { readBy: [...(m.readBy || []), userId] }));
  await batch.commit();
}

export function listenInvoices(uid, callback, onError) {
  const q = query(collection(db, "invoices"), where("participantIds", "array-contains", uid));
  return onSnapshot(q, (snap) => callback(snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a,b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0))), onError);
}

export async function updateInvoiceRecord(invoiceId, { materialCharges, paymentMethod, paymentStatus }) {
  const charges = Number(materialCharges || 0);
  if (!Number.isFinite(charges) || charges < 0 || charges > 100000) throw new Error("Enter valid material charges.");
  const ref = doc(db, "invoices", invoiceId);
  const snap = await getDoc(ref);
  if (!snap.exists()) throw new Error("Invoice not found.");
  const invoice = snap.data();
  return updateDoc(ref, {
    materialCharges: charges,
    totalAmount: Number(invoice.serviceAmount || 0) + charges + Number(invoice.platformFee || 0),
    paymentMethod, paymentStatus, updatedAt: serverTimestamp(),
  });
}

export function printInvoice(invoice) {
  const win = window.open("", "_blank", "width=800,height=900");
  if (!win) throw new Error("Allow pop-ups to print your invoice.");
  win.opener = null;
  const money = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;
  const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  win.document.write(`<!doctype html><html><head><title>Invoice ${escapeHtml(invoice.invoiceNumber)}</title><style>body{font:15px Arial,sans-serif;color:#20111a;padding:40px;max-width:760px;margin:auto}header{display:flex;justify-content:space-between;border-bottom:3px solid #651a37;padding-bottom:20px}h1{color:#651a37}section{margin:28px 0}.row{display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid #ddd}.total{font-size:22px;font-weight:bold;color:#651a37}.muted{color:#666}footer{margin-top:50px;color:#666;font-size:12px}@media print{button{display:none}}</style></head><body><header><div><h1>WorkerConnect</h1><div class="muted">Service invoice</div></div><div><b>${escapeHtml(invoice.invoiceNumber)}</b><br>${escapeHtml(invoice.bookingDate || "")}</div></header><section><h3>Customer</h3>${escapeHtml(invoice.customerName || "Customer")}<br>${escapeHtml(invoice.customerPhone || "")}<h3>Worker</h3>${escapeHtml(invoice.workerName || "Worker")}<br>${escapeHtml(invoice.workerProfession || "")}<br>${escapeHtml(invoice.workerPhone || "")}</section><section><h3>Job details</h3>${escapeHtml(invoice.description || "Service completed")}<br><span class="muted">Booking: ${escapeHtml(invoice.bookingDate || "—")}</span></section><section><div class="row"><span>Agreed service price</span><b>${money(invoice.serviceAmount)}</b></div><div class="row"><span>Additional materials</span><b>${money(invoice.materialCharges)}</b></div><div class="row"><span>Platform fee</span><b>${money(invoice.platformFee)}</b></div><div class="row total"><span>Total</span><span>${money(invoice.totalAmount)}</span></div></section><section><b>Payment method:</b> ${escapeHtml(invoice.paymentMethod || "Not recorded")}<br><b>Payment status:</b> ${escapeHtml(invoice.paymentStatus || "Unpaid / not recorded")}</section><footer>Payment is recorded as entered by the parties. WorkerConnect does not collect or process this payment.</footer><script>window.onload=()=>window.print()</script></body></html>`);
  win.document.close();
}
