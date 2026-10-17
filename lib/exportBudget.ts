
import ExcelJS from "exceljs";

type BudgetItem = {
  category: string;
  amount: number;
};

export async function exportBudget(
  income: number,
  items: BudgetItem[]
) {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Monthly Budget");

  // Set column widths
  sheet.getColumn("A").width = 28;
  sheet.getColumn("B").width = 24;

  // Currency format
  const pesoFormat = '"₱"#,##0.00';

  // Worksheet title
  sheet.mergeCells("A1:B1");
  const title = sheet.getCell("A1");
  title.value = "BUDGETWISE";
  title.font = {
    name: "Calibri",
    size: 20,
    bold: true,
    color: { argb: "FFFFFFFF" },
  };
  title.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FFFF914D" },
  };
  title.alignment = {
    horizontal: "center",
    vertical: "middle",
  };
  sheet.getRow(1).height = 38;

  // Subtitle
  sheet.mergeCells("A2:B2");
  sheet.getCell("A2").value = "Monthly Budget Planner";
  sheet.getCell("A2").alignment = {
    horizontal: "center",
  };
  sheet.getCell("A2").font = {
    italic: true,
    color: { argb: "FF64748B" },
  };

  // Budget summary
  sheet.getCell("A4").value = "BUDGET SUMMARY";
  sheet.getCell("A4").font = { bold: true, size: 13 };

  sheet.getCell("A5").value = "Monthly Income";
  sheet.getCell("B5").value = income;

  sheet.getCell("A6").value = "Total Expenses";
  sheet.getCell("A7").value = "Planned Savings";
  sheet.getCell("A8").value = "Remaining Balance";

  // Budget table header
  sheet.getCell("A10").value = "Category";
  sheet.getCell("B10").value = "Planned Amount";

  ["A10", "B10"].forEach((address) => {
    const cell = sheet.getCell(address);
    cell.font = {
      bold: true,
      color: { argb: "FFFFFFFF" },
    };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF60A5FA" },
    };
    cell.alignment = { vertical: "middle" };
  });

  sheet.getRow(10).height = 25;

  // Add budget items
  items.forEach((item, index) => {
    const rowNumber = index + 11;

    sheet.getCell(`A${rowNumber}`).value = item.category;
    sheet.getCell(`B${rowNumber}`).value = item.amount;

    sheet.getCell(`B${rowNumber}`).numFmt = pesoFormat;

    if (index % 2 === 0) {
      ["A", "B"].forEach((column) => {
        sheet.getCell(`${column}${rowNumber}`).fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "FFFFF7ED" },
        };
      });
    }
  });

  // Last row containing a budget item
  const lastRow = items.length + 10;

  // Formulas: savings is its own category
  sheet.getCell("B6").value = {
    formula:
      `SUM(B11:B${lastRow})-` +
      `SUMIF(A11:A${lastRow},"Savings",B11:B${lastRow})`,
  };

  sheet.getCell("B7").value = {
    formula: `SUMIF(A11:A${lastRow},"Savings",B11:B${lastRow})`,
  };

  sheet.getCell("B8").value = {
    formula: "B5-B6-B7",
  };

  // Format summary amounts
  for (let row = 5; row <= 8; row++) {
    sheet.getCell(`B${row}`).numFmt = pesoFormat;
  }

  // Highlight remaining balance
  ["A8", "B8"].forEach((address) => {
    const cell = sheet.getCell(address);
    cell.font = {
      bold: true,
      color: { argb: "FF166534" },
    };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FFDCFCE7" },
    };
  });

  // Generate workbook
  const buffer = await workbook.xlsx.writeBuffer();

  const blob = new Blob([buffer as BlobPart], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });

  // Download Excel file
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "BudgetWise-Monthly-Budget.xlsx";

  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
