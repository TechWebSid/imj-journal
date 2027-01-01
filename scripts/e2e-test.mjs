import assert from "node:assert/strict";
import { initializeApp, cert } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { PDFDocument } from "pdf-lib";

const BASE_URL = process.env.E2E_BASE_URL || "http://localhost:3000";
const API_KEY = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;

if (!API_KEY || !process.env.FIREBASE_PRIVATE_KEY) {
  console.error("Missing .env.local Firebase credentials.");
  process.exit(1);
}

initializeApp({
  credential: cert({
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
  }),
});

const adminAuth = getAuth();
const adminDb = getFirestore();

async function getSessionCookieForEmail(email) {
  const user = await adminAuth.getUserByEmail(email);
  const customToken = await adminAuth.createCustomToken(user.uid);

  const tokenRes = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=${API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: customToken, returnSecureToken: true }),
    }
  );
  const tokenJson = await tokenRes.json();
  assert.ok(tokenJson.idToken, `Failed to get idToken for ${email}`);

  const sessRes = await fetch(`${BASE_URL}/api/auth/session`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idToken: tokenJson.idToken }),
  });
  assert.equal(sessRes.status, 200, `Session creation failed for ${email}`);
  const setCookie = sessRes.headers.get("set-cookie") || "";
  const match = setCookie.match(/jn_session=([^;]+)/);
  assert.ok(match, `No jn_session cookie returned for ${email}`);
  return { cookie: `jn_session=${match[1]}`, uid: user.uid };
}

async function run() {
  const log = (step, detail = "") =>
    console.log(`✓ ${step}${detail ? ` — ${detail}` : ""}`);

  let createdPaperId = null;
  let createdPaymentId = null;
  let createdCertNos = [];

  try {
    console.log(`\nRunning IMJ Real-User E2E Suite against ${BASE_URL}\n`);

    // 1. Public pages & template
    for (const path of ["/", "/current-issue", "/archive", "/search", "/verify", "/sitemap.xml"]) {
      const r = await fetch(`${BASE_URL}${path}`);
      assert.equal(r.status, 200, `Public route ${path} failed with ${r.status}`);
    }
    const tplRes = await fetch(`${BASE_URL}/api/templates/manuscript-docx`);
    assert.equal(tplRes.status, 200, "DOCX template route failed");
    const tplBuf = Buffer.from(await tplRes.arrayBuffer());
    assert.equal(tplBuf.slice(0, 2).toString(), "PK", "Template is not a valid DOCX ZIP");
    log("1. Public pages, SEO sitemap & DOCX template", `${tplBuf.length} bytes`);

    // 2. Auth guards (PPR streams 200 with NEXT_REDIRECT;/login or 307)
    for (const priv of ["/author", "/reviewer", "/admin"]) {
      const r = await fetch(`${BASE_URL}${priv}`, { redirect: "manual" });
      if (r.status === 200) {
        const html = await r.text();
        assert.ok(
          html.includes("/login") && !html.includes("Sign Out"),
          `Unauthenticated ${priv} leaked protected UI`
        );
      } else {
        assert.equal(r.status, 307, `Unauthenticated ${priv} unexpected status`);
      }
    }
    log("2. Unauthenticated route guards");

    // 3. Sign in all 3 roles
    const author = await getSessionCookieForEmail("author.test@imjournals.org");
    const reviewer = await getSessionCookieForEmail("reviewer.test@imjournals.org");
    const admin = await getSessionCookieForEmail("techwebsid@gmail.com");
    log("3. Authenticated sessions (Author, Reviewer, Admin)");

    // 4. Author signs & uploads DOCX to Cloudinary, then submits paper
    const signRes = await fetch(`${BASE_URL}/api/uploads/sign`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: author.cookie },
      body: JSON.stringify({ fileName: "e2e-test.docx", bytes: tplBuf.length }),
    });
    assert.equal(signRes.status, 200, "Upload sign failed");
    const signData = await signRes.json();

    const cldForm = new FormData();
    cldForm.append("file", new Blob([tplBuf]), "e2e-test.docx");
    cldForm.append("api_key", signData.apiKey);
    cldForm.append("timestamp", String(signData.timestamp));
    cldForm.append("signature", signData.signature);
    cldForm.append("folder", signData.folder);
    cldForm.append("public_id", signData.publicId);
    cldForm.append("type", signData.type);

    const cldRes = await fetch(
      `https://api.cloudinary.com/v1_1/${signData.cloudName}/raw/upload`,
      { method: "POST", body: cldForm }
    );
    assert.equal(cldRes.status, 200, "Cloudinary DOCX upload failed");
    const cldJson = await cldRes.json();

    const submitRes = await fetch(`${BASE_URL}/api/papers/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: author.cookie },
      body: JSON.stringify({
        title: "E2E Automated Verification of Editorial Workflow",
        subject: "Management & Commerce",
        keywords: ["E2E", "Automation", "Publishing"],
        abstract:
          "Automated end-to-end verification manuscript abstract testing submission, blind peer review, manual QR payment verification, copyright signing, and branded PDF publishing.",
        authors: [
          {
            name: "Dr. E2E Author",
            email: "author.test@imjournals.org",
            institute: "E2E Test Institute",
            mobile: "9999988888",
            isCorresponding: true,
          },
        ],
        manuscript: {
          publicId: cldJson.public_id,
          fileName: "e2e-test.docx",
          format: "docx",
          bytes: cldJson.bytes ?? tplBuf.length,
        },
        declarationAccepted: true,
      }),
    });
    assert.equal(submitRes.status, 201, "Paper submit failed");
    const submitJson = await submitRes.json();
    createdPaperId = submitJson.paperId;
    log("4. Author DOCX upload & submission", createdPaperId);

    // 5. Admin assigns reviewer
    const assignRes = await fetch(
      `${BASE_URL}/api/admin/papers/${createdPaperId}/assign`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: admin.cookie },
        body: JSON.stringify({ reviewerUid: reviewer.uid }),
      }
    );
    assert.equal(assignRes.status, 200, "Reviewer assignment failed");
    log("5. Admin assigned reviewer");

    // 6. Reviewer blind view (no author PII) & submits review
    const blindHtmlRes = await fetch(
      `${BASE_URL}/reviewer/papers/${createdPaperId}`,
      { headers: { Cookie: reviewer.cookie } }
    );
    assert.equal(blindHtmlRes.status, 200, "Reviewer blind view failed");
    const blindHtml = await blindHtmlRes.text();
    assert.ok(
      !blindHtml.includes("9999988888") && !blindHtml.includes("Dr. E2E Author"),
      "BLIND REVIEW LEAK: Author PII found in reviewer HTML!"
    );

    const revSubmitRes = await fetch(
      `${BASE_URL}/api/reviewer/reviews/${createdPaperId}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: reviewer.cookie },
        body: JSON.stringify({
          recommendation: "accept",
          comments: "Solid automated test manuscript ready for acceptance.",
          privateNote: "E2E private editor note.",
        }),
      }
    );
    assert.equal(revSubmitRes.status, 200, "Submit review failed");
    log("6. Reviewer blind check (0 PII leaked) & review submitted");

    // 7. Admin accepts -> Author submits manual QR proof -> Admin verifies -> Author signs copyright
    const decRes = await fetch(
      `${BASE_URL}/api/admin/papers/${createdPaperId}/decision`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: admin.cookie },
        body: JSON.stringify({
          status: "accepted",
          note: "Accepted in E2E test.",
        }),
      }
    );
    assert.equal(decRes.status, 200, "Admin decision failed");

    const paySubmitRes = await fetch(`${BASE_URL}/api/payments/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: author.cookie },
      body: JSON.stringify({
        paperId: createdPaperId,
        payerName: "Dr. E2E Author",
        transactionId: `UTR${Date.now()}`,
        paymentMethod: "upi_qr",
        paidAtDate: new Date().toISOString().slice(0, 10),
        authorNote: "E2E automated QR payment submission.",
      }),
    });
    assert.equal(paySubmitRes.status, 201, "Manual payment submit failed");
    const paySubmitJson = await paySubmitRes.json();
    assert.equal(paySubmitJson.status, "payment_pending", "Expected payment_pending status");
    createdPaymentId = paySubmitJson.paymentId;

    // Ensure copyright signing is blocked until admin verifies payment
    const blockedCopyRes = await fetch(
      `${BASE_URL}/api/papers/${createdPaperId}/copyright`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: author.cookie },
        body: JSON.stringify({ signedName: "Dr. E2E Author", agreed: true }),
      }
    );
    assert.equal(
      blockedCopyRes.status,
      400,
      "Copyright should be blocked while payment_pending"
    );

    const adminVerifyRes = await fetch(
      `${BASE_URL}/api/admin/payments/${createdPaymentId}/verify`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: admin.cookie },
        body: JSON.stringify({
          action: "approve",
          note: "E2E manual UTR verified.",
        }),
      }
    );
    assert.equal(adminVerifyRes.status, 200, "Admin manual payment verify failed");
    const adminVerifyJson = await adminVerifyRes.json();
    assert.equal(adminVerifyJson.paperStatus, "payment_done", "Expected payment_done status");

    const copyRes = await fetch(
      `${BASE_URL}/api/papers/${createdPaperId}/copyright`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: author.cookie },
        body: JSON.stringify({ signedName: "Dr. E2E Author", agreed: true }),
      }
    );
    assert.equal(copyRes.status, 200, "Copyright sign failed");
    log("7. Admin acceptance, manual QR payment verification & copyright signature");

    // 8. Admin Branded DOCX + Stamp PDF + Publish
    const brandedDocxRes = await fetch(
      `${BASE_URL}/api/admin/papers/${createdPaperId}/branded-docx`,
      { headers: { Cookie: admin.cookie } }
    );
    assert.equal(brandedDocxRes.status, 200, "Branded DOCX download failed");
    const brandedDocxBuf = Buffer.from(await brandedDocxRes.arrayBuffer());
    assert.equal(brandedDocxBuf.slice(0, 2).toString(), "PK");

    const samplePdfDoc = await PDFDocument.create();
    const p = samplePdfDoc.addPage([595, 842]);
    p.drawText("E2E Sample Paper Body", { x: 72, y: 700, size: 16 });
    const rawPdfBytes = await samplePdfDoc.save();

    const stampForm = new FormData();
    stampForm.append(
      "file",
      new Blob([Buffer.from(rawPdfBytes)], { type: "application/pdf" }),
      "e2e.pdf"
    );
    stampForm.append("volume", "1");
    stampForm.append("issue", "1");

    const stampRes = await fetch(
      `${BASE_URL}/api/admin/papers/${createdPaperId}/stamp-pdf`,
      {
        method: "POST",
        headers: { Cookie: admin.cookie },
        body: stampForm,
      }
    );
    assert.equal(stampRes.status, 200, "Stamp PDF failed");
    const stampedMeta = await stampRes.json();

    const pubRes = await fetch(
      `${BASE_URL}/api/admin/papers/${createdPaperId}/publish`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: admin.cookie },
        body: JSON.stringify({
          volume: 1,
          issue: 1,
          pages: "1–5",
          finalPdf: stampedMeta,
        }),
      }
    );
    assert.equal(pubRes.status, 200, "Publish failed");
    const pubJson = await pubRes.json();
    createdCertNos = pubJson.certificateNos || [];
    assert.ok(createdCertNos.length >= 1, "No certificate issued");
    log("8. Branded DOCX, Stamped PDF & Publish", createdCertNos.join(", "));

    // 9. Verify Certificate PDF & Public Published PDF Redirect
    const certPdfRes = await fetch(
      `${BASE_URL}/api/certificates/${createdCertNos[0]}/pdf`
    );
    assert.equal(certPdfRes.status, 200, "Certificate PDF route failed");
    const certBuf = Buffer.from(await certPdfRes.arrayBuffer());
    assert.equal(certBuf.slice(0, 5).toString(), "%PDF-", "Invalid certificate PDF");

    const verifyPageRes = await fetch(
      `${BASE_URL}/verify/${createdCertNos[0]}`
    );
    assert.equal(verifyPageRes.status, 200, "Public verify page failed");

    const pubPdfRes = await fetch(
      `${BASE_URL}/api/papers/${createdPaperId}/pdf`,
      { redirect: "manual" }
    );
    assert.equal(pubPdfRes.status, 302, "Published PDF redirect failed");
    log("9. Certificate PDF, /verify page & Published PDF redirect");

    console.log("\nALL 9 REAL-USER E2E CHECKS PASSED!\n");
  } finally {
    // Clean up synthetic test records from Firestore
    if (createdPaperId) {
      const paperRef = adminDb.collection("papers").doc(createdPaperId);
      const hist = await paperRef.collection("history").get();
      await Promise.all(hist.docs.map((d) => d.ref.delete()));
      await paperRef.delete();

      const revSnap = await adminDb
        .collection("reviews")
        .where("paperId", "==", createdPaperId)
        .get();
      await Promise.all(revSnap.docs.map((d) => d.ref.delete()));
    }
    if (createdPaymentId) {
      await adminDb.collection("payments").doc(createdPaymentId).delete();
    }
    for (const c of createdCertNos) {
      await adminDb.collection("certificates").doc(c).delete();
    }
  }
}

run().catch((err) => {
  console.error("\n✗ E2E TEST FAILED:", err);
  process.exit(1);
});
