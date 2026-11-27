function aplicarDisenoInforme() {
  const sh = SpreadsheetApp.getActiveSheet();
  sh.setName("Matriz");
  sh.getRange(1, 1, sh.getMaxRows(), 6).setFontFamily("Quattrocento Sans");

  sh.getRange("A1")
    .setFontSize(14)
    .setFontWeight("bold")
    .setFontColor("#0F5132");
  sh.getRange("A2").setFontSize(9).setFontColor("#4B5563").setFontWeight("normal");
  sh.getRange("A4")
    .setFontSize(12)
    .setFontWeight("bold")
    .setFontColor("#0F5132");

  sh.getRange("A5:C5")
    .setBackground("#15803D")
    .setFontColor("#FFFFFF")
    .setFontWeight("bold")
    .setHorizontalAlignment("center")
    .setVerticalAlignment("middle");

  const resumen = [
    [6, "#FEF3C7", "#B45309"],
    [7, "#DCFCE7", "#38761D"],
    [8, "#E0F2FE", "#2980B9"],
    [9, "#FFF7ED", "#C2410C"],
    [10, "#F0FDF4", "#1F2937"],
  ];
  resumen.forEach(function (x) {
    sh.getRange(x[0], 1, 1, 3)
      .setBackground(x[1])
      .setFontColor(x[2])
      .setFontWeight("bold")
      .setVerticalAlignment("middle");
    sh.getRange(x[0], 2, 1, 2).setHorizontalAlignment("center");
  });

  sh.getRange("A12:F12")
    .setBackground("#15803D")
    .setFontColor("#FFFFFF")
    .setFontWeight("bold")
    .setHorizontalAlignment("center")
    .setVerticalAlignment("middle");
  sh.getRange("C12").setHorizontalAlignment("left");

  const last = 73;
  for (var i = 13; i <= last; i++) {
    var bg = i % 2 === 1 ? "#FFFFFF" : "#F5F5F5";
    sh.getRange(i, 1, 1, 6)
      .setBackground(bg)
      .setFontColor("#1F2937")
      .setFontWeight("normal")
      .setVerticalAlignment("middle")
      .setWrap(true);
    sh.getRange(i, 1, 1, 2).setHorizontalAlignment("center").setWrap(false);
    sh.getRange(i, 6).setHorizontalAlignment("center").setFontWeight("bold");
  }

  sh.clearConditionalFormatRules();
  var fRange = sh.getRange("F13:F200");
  var rules = [];
  var specs = [
    ["testeado y listo", "#38761D"],
    ["Codeado sin revision", "#2980B9"],
    ["Pendiente de codigo", "#C2410C"],
    ["En QA", "#B45309"],
  ];
  specs.forEach(function (s) {
    rules.push(
      SpreadsheetApp.newConditionalFormatRule()
        .whenTextEqualTo(s[0])
        .setFontColor(s[1])
        .setBold(true)
        .setRanges([fRange])
        .build()
    );
  });
  sh.setConditionalFormatRules(rules);

  var dv = SpreadsheetApp.newDataValidation()
    .requireValueInList(
      [
        "En QA",
        "testeado y listo",
        "Codeado sin revision",
        "Pendiente de codigo",
      ],
      true
    )
    .setAllowInvalid(false)
    .build();
  fRange.setDataValidation(dv);

  sh.getRange("A5:C10").setBorder(
    true, true, true, true, true, true,
    "#C5D4C8",
    SpreadsheetApp.BorderStyle.SOLID
  );
  sh.getRange("A12:F73").setBorder(
    true, true, true, true, true, true,
    "#D9E2DC",
    SpreadsheetApp.BorderStyle.SOLID
  );

  sh.setColumnWidth(1, 46);
  sh.setColumnWidth(2, 88);
  sh.setColumnWidth(3, 540);
  sh.setColumnWidth(4, 150);
  sh.setColumnWidth(5, 170);
  sh.setColumnWidth(6, 170);
  sh.setFrozenRows(12);
  sh.setFrozenColumns(1);
  sh.setRowHeight(1, 28);
  sh.setRowHeight(4, 24);
  sh.setRowHeight(5, 24);
  sh.setRowHeight(12, 24);
}
