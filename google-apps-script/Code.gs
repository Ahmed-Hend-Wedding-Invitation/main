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
    htmlBody: emailCard(name, message)
  });

  return ContentService.createTextOutput("ok");
}

/* The email Hend and Ahmed receive for each RSVP. */
function emailCard(name, message) {
  return (
    '<div style="font-family:Georgia,\'Times New Roman\',serif;max-width:520px;margin:0 auto;' +
    'padding:28px 30px;background:#fbf7f1;border:1px solid #e3d3b5;border-radius:14px;color:#2c3e4f">' +
    '<p style="margin:0;color:#a8833f;letter-spacing:3px;font-size:12px;text-transform:uppercase">New RSVP</p>' +
    '<h2 style="margin:8px 0 20px;font-weight:normal;font-size:28px;color:#294a64">' + escapeHtml(name) + "</h2>" +
    '<p style="margin:0 0 6px;color:#a8833f;font-size:13px">Message to the couple</p>' +
    '<p style="margin:0;font-size:17px;line-height:1.65">' +
    escapeHtml(message || "(no message)").replace(/\n/g, "<br>") + "</p>" +
    '<p style="margin:26px 0 0;padding-top:14px;border-top:1px solid #e8dcc6;font-size:12px;color:#9a8f80">' +
    "Ahmed &amp; Hend · Friday, 18 December 2026</p></div>"
  );
}

/*
  Run this once from the Apps Script editor (choose styleSheet next to the
  Run button, then press Run) to make the RSVP sheet look tidy. New RSVPs
  keep the look automatically.
*/
function styleSheet() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = book.getSheetByName(SHEET_NAME) || book.insertSheet(SHEET_NAME);

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(["Time", "Name", "Message"]);
  }

  const extraColumns = sheet.getMaxColumns() - 3;
  if (extraColumns > 0) {
    sheet.deleteColumns(4, extraColumns);
  }
  if (sheet.getMaxRows() < 500) {
    sheet.insertRowsAfter(sheet.getMaxRows(), 500 - sheet.getMaxRows());
  }

  const rows = sheet.getMaxRows();
  const table = sheet.getRange(1, 1, rows, 3);

  sheet.getBandings().forEach(function (b) { b.remove(); });
  table.applyRowBanding(SpreadsheetApp.BandingTheme.LIGHT_GREY, true, false)
    .setHeaderRowColor("#294a64")
    .setFirstRowColor("#ffffff")
    .setSecondRowColor("#f8f1e7");

  table.setFontFamily("Lora").setFontSize(11).setFontColor("#2c3e4f")
    .setVerticalAlignment("top").setWrap(true);

  sheet.getRange(1, 1, 1, 3).setValues([["Time", "Name", "Message"]])
    .setFontFamily("Playfair Display").setFontSize(12).setFontWeight("bold")
    .setFontColor("#ffffff").setVerticalAlignment("middle");
  sheet.setRowHeight(1, 40);
  sheet.setFrozenRows(1);

  sheet.setColumnWidth(1, 170);
  sheet.setColumnWidth(2, 200);
  sheet.setColumnWidth(3, 640);
  sheet.getRange(2, 1, rows - 1, 1).setNumberFormat("d mmm yyyy, h:mm am/pm").setFontColor("#7a6a58");
  sheet.getRange(2, 2, rows - 1, 1).setFontWeight("bold");
  sheet.setHiddenGridlines(true);
  sheet.setTabColor("#c2a067");

  const summary = book.getSheetByName("Summary") || book.insertSheet("Summary");
  summary.clear();
  summary.getRange("A1:B1").setValues([["Total RSVPs", "=COUNTA(RSVPs!B2:B)"]]);
  summary.getRange("A2:B2").setValues([["Latest RSVP", "=IFERROR(INDEX(RSVPs!B2:B, COUNTA(RSVPs!B2:B)), \"—\")"]]);
  summary.getRange("A1:A2").setFontFamily("Playfair Display").setFontWeight("bold").setFontColor("#294a64").setFontSize(13);
  summary.getRange("B1").setFontFamily("Playfair Display").setFontSize(28).setFontColor("#a8833f").setHorizontalAlignment("left");
  summary.getRange("B2").setFontFamily("Lora").setFontSize(13).setFontColor("#2c3e4f");
  summary.setColumnWidth(1, 180);
  summary.setColumnWidth(2, 320);
  summary.setRowHeight(1, 52);
  summary.setHiddenGridlines(true);
  summary.setTabColor("#294a64");

  /* Remove empty leftover tabs such as "Sheet1" (never ones with data). */
  book.getSheets().forEach(function (s) {
    const n = s.getName();
    if (n !== SHEET_NAME && n !== "Summary" && s.getLastRow() === 0 && s.getLastColumn() === 0) {
      book.deleteSheet(s);
    }
  });

  book.setActiveSheet(sheet);
  book.moveActiveSheet(1);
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
