
const APP_NAME = 'SMART SYSTEM';

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle(APP_NAME)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function setupDatabase() {
  const properties = PropertiesService.getScriptProperties();
  let id = properties.getProperty('DATABASE_ID');
  let ss;

  if (id) {
    ss = SpreadsheetApp.openById(id);
  } else {
    ss = SpreadsheetApp.create('SMART SYSTEM DATABASE');
    properties.setProperty('DATABASE_ID', ss.getId());
  }

  const tables = {
    Users: ['User_ID','Name','Email','Role','Status'],
    Master_Item: ['Item_ID','Item_Name','Category','Unit','Min_Stock','Status'],
    Warehouse: ['Warehouse_ID','Warehouse_Name','Location','Status'],
    Stock: ['Item_ID','Warehouse_ID','Quantity'],
    Received: ['Transaction_ID','Date','Item_ID','Warehouse_ID','Qty','Reference_No','Created_By','Status'],
    Issued: ['Transaction_ID','Date','Item_ID','Warehouse_ID','Qty','Reference_No','Created_By','Status'],
    Transfer: ['Transaction_ID','Date','Item_ID','From_Warehouse','To_Warehouse','Qty','Created_By','Status'],
    Approval_Log: ['Log_ID','Transaction_ID','Action','Approved_By','Note','Timestamp'],
    Settings: ['Key','Value']
  };

  Object.keys(tables).forEach(name => {
    let sheet = ss.getSheetByName(name);
    if (!sheet) sheet = ss.insertSheet(name);

    if (sheet.getLastRow() === 0) {
      sheet.appendRow(tables[name]);
      sheet.setFrozenRows(1);
    }
  });

  const first = ss.getSheetByName('Sheet1');
  if (first && ss.getSheets().length > 1) {
    ss.deleteSheet(first);
  }

  return {
    success: true,
    databaseUrl: ss.getUrl()
  };
}

function getDashboardSummary() {
  const id = PropertiesService.getScriptProperties()
    .getProperty('DATABASE_ID');

  if (!id) throw new Error('Database belum dibuat.');

  const ss = SpreadsheetApp.openById(id);

  return {
    items: ss.getSheetByName('Master_Item').getLastRow() - 1,
    warehouses: ss.getSheetByName('Warehouse').getLastRow() - 1,
    received: ss.getSheetByName('Received').getLastRow() - 1,
    issued: ss.getSheetByName('Issued').getLastRow() - 1
  };
}
