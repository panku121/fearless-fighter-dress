// One-time setup on the Fearless Fighter sheet:
// Extensions > Apps Script > paste this file > Save
// Deploy > New deployment > gear > Web app
// Execute as: Me, Who has access: Anyone
// Copy the web app URL into script.js as scriptURL
const SPREADSHEET_ID = "1lcl4mmkRZHbVCCGdDJ53sVxyH_yrVbt_dpS8nJMQONU";

const HEADERS = [
  "Date",
  "Player Name",
  "Mobile Number",
  "Name on T-Shirt",
  "Number on Back",
  "T-Shirt Size",
  "Sleeve",
  "Lower",
  "Lower Size",
];

const FIELD_MAP = {
  "Player Name": "playerName",
  "Mobile Number": "mobileNumber",
  "Name on T-Shirt": "nameOnTShirt",
  "Number on Back": "numberOnTShirt",
  "T-Shirt Size": "tShirtSize",
  "Sleeve": "sleeveType",
  "Lower": "wantLower",
  "Lower Size": "lowerSize",
};

function getTargetSheet(doc) {
  const names = ["fearlessFighter", "Fearless Fighter", "Sheet1"];
  for (let i = 0; i < names.length; i++) {
    const sheet = doc.getSheetByName(names[i]);
    if (sheet) return sheet;
  }
  return doc.getSheets()[0];
}

function ensureHeaders(sheet) {
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
    sheet.setFrozenRows(1);
  }
  const existing = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  const missing = HEADERS.filter((header) => existing.indexOf(header) === -1);
  if (missing.length) {
    sheet.getRange(1, existing.length + 1, 1, missing.length).setValues([missing]).setFontWeight("bold");
  }
  return sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
}

function readParam(e, key) {
  if (e.parameter && e.parameter[key]) return e.parameter[key];
  if (e.parameters && e.parameters[key] && e.parameters[key][0]) return e.parameters[key][0];
  return "";
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    const doc = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = getTargetSheet(doc);
    if (!sheet) {
      throw new Error("Sheet tab not found.");
    }

    const headers = ensureHeaders(sheet);
    const nextRow = sheet.getLastRow() + 1;
    const newRow = headers.map((header) => {
      if (header === "Date") return new Date();
      const formKey = FIELD_MAP[header];
      return formKey ? readParam(e, formKey) : "";
    });

    const rowFormats = headers.map((header) => (header === "Date" ? "m/d/yyyy h:mm:ss" : "@"));
    const targetRange = sheet.getRange(nextRow, 1, 1, newRow.length);
    targetRange.setNumberFormats([rowFormats]);
    targetRange.setValues([newRow]);

    return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(
      ContentService.MimeType.JSON
    );
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: err.message })
    ).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}
