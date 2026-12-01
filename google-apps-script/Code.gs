/**
 * Ahmed & Hend — RSVP receiver (Google Apps Script).
 *
 * Every RSVP sent from the invitation is saved in this Google Sheet
 * and emailed to both Hend and Ahmed.
 *
 * Setup: open the Google Sheet → Extensions → Apps Script, replace
 * everything with this file, then Deploy → New deployment → Web app
 * (Execute as: Me, Who has access: Anyone) and copy the /exec URL
 * into googleScriptUrl in script.js.
 */

const RECIPIENTS = "HendGalalMohamed1@gmail.com,Ahmedsalman.medical@gmail.com";
const SHEET_NAME = "RSVPs";

function doPost(e) {
  let data = {};

  try {
    data = JSON.parse((e && e.postData && e.postData.contents) || "{}");
  } catch (error) {
    data = (e && e.parameter) || {};
  }

  const name = String(data.name || "").trim().slice(0, 120);
  const message = String(data.message || "").trim().slice(0, 2000);

  if (!name) {
    return ContentService.createTextOutput("missing name");
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    const book = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = book.getSheetByName(SHEET_NAME) || book.insertSheet(SHEET_NAME);

    if (sheet.getLastRow() === 0) {
      sheet.appendRow(["Time", "Name", "Message"]);
      sheet.setFrozenRows(1);
    }

    sheet.appendRow([new Date(), safeCell(name), safeCell(message)]);
  } finally {
    lock.releaseLock();
  }

  MailApp.sendEmail({
    to: RECIPIENTS,
    subject: "New RSVP for Ahmed & Hend — " + name,
    body: "Name: " + name + "\nMessage: " + (message || "(no message)"),
    htmlBody:
      "<p><b>Name:</b> " + escapeHtml(name) + "</p>" +
      "<p><b>Message:</b><br>" +
      escapeHtml(message || "(no message)").replace(/\n/g, "<br>") +
      "</p>"
  });

  return ContentService.createTextOutput("ok");
}

function doGet() {
  return ContentService.createTextOutput("Ahmed & Hend RSVP endpoint is running.");
}

/* Stop text that starts with = + - @ from being read as a spreadsheet formula. */
function safeCell(value) {
  return /^[=+\-@]/.test(value) ? "'" + value : value;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}
