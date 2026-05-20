/* =========================================
   VEYRON PREMIUM INVOICE ENGINE
   Clean PDF + Save + WhatsApp
========================================= */

function invGetValue(id) {
  const el = document.getElementById(id);
  return el ? el.value.trim() : "";
}

function cleanPDFText(text) {
  return String(text || "")
    .replace(/[^\x20-\x7E]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function invCleanPhone(phone) {
  return String(phone || "").replace(/\D/g, "");
}

function invMoney(amount) {
  const num = Number(amount) || 0;
  return "Rs. " + num.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function invGetData(key) {
  return JSON.parse(localStorage.getItem(key)) || [];
}

function invSetData(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

function invDate() {
  return new Date().toLocaleDateString("en-IN");
}

function invId(prefix) {
  return prefix + "-" + Date.now();
}

function getShopSettings() {
  const saved = JSON.parse(localStorage.getItem("shopSettings"));

  return saved || {
    shopName: "S K TELECOM",
    shopPhone: "9769164143",
    shopEmail: "sktelecome474@gmail.com",
    shopAddress: "Shop no 27, Ground Floor, Kapeesh Complex, MG Road, Mulund West",
    shopState: "27-Maharashtra"
  };
}

/* =============================
   SERVICE INVOICE DATA
============================= */

function buildServiceInvoice() {
  const customerName = cleanPDFText(invGetValue("customerName"));
  const phone = invCleanPhone(invGetValue("phone"));
  const deviceBrand = cleanPDFText(invGetValue("deviceBrand"));
  const deviceModel = cleanPDFText(invGetValue("deviceModel"));
  const imei = cleanPDFText(invGetValue("imei"));
  const technician = cleanPDFText(invGetValue("technician"));
  const problem = cleanPDFText(invGetValue("problem"));

  const repairCost = Number(invGetValue("repairCost")) || 0;
  const advancePaid = Number(invGetValue("advancePaid")) || 0;
  const balance = repairCost - advancePaid;

  if (!customerName || !phone || !problem || repairCost <= 0) {
    alert("Customer name, phone, problem aur repair cost fill karo.");
    return null;
  }

  const invoiceNo = invId("SRV");

  return {
    id: invoiceNo,
    invoiceNo,
    date: invDate(),
    createdAt: Date.now(),

    customerName,
    phone,

    deviceBrand,
    deviceModel,
    imei,
    technician,
    problem,

    repairCost,
    total: repairCost,
    advancePaid,
    paid: advancePaid,
    balance,

    status: balance <= 0 ? "Paid" : "Unpaid",
    type: "Service"
  };
}

function saveServiceInvoice(invoice) {
  const data = invGetData("serviceInvoices");
  const exists = data.some(item => item.invoiceNo === invoice.invoiceNo);

  if (!exists) {
    data.push(invoice);
    invSetData("serviceInvoices", data);
  }
}

/* =============================
   RETAIL INVOICE DATA
============================= */

function buildRetailInvoice() {
  const customerName = cleanPDFText(invGetValue("customerName"));
  const phone = invCleanPhone(invGetValue("phone"));
  const productName = cleanPDFText(invGetValue("productName"));
  const category = cleanPDFText(invGetValue("category"));

  const quantity = Number(invGetValue("quantity")) || 1;
  const price = Number(invGetValue("price")) || 0;
  const discount = Number(invGetValue("discount")) || 0;

  const subtotal = quantity * price;
  const total = subtotal - discount;

  if (!customerName || !phone || !productName || price <= 0) {
    alert("Customer name, phone, product name aur price fill karo.");
    return null;
  }

  const invoiceNo = invId("RTL");

  return {
    id: invoiceNo,
    invoiceNo,
    date: invDate(),
    createdAt: Date.now(),

    customerName,
    phone,

    productName,
    category,
    quantity,
    price,
    discount,

    subtotal,
    total,
    paid: total,
    balance: 0,

    status: "Paid",
    type: "Retail"
  };
}

function saveRetailInvoice(invoice) {
  const data = invGetData("retailInvoices");
  const exists = data.some(item => item.invoiceNo === invoice.invoiceNo);

  if (!exists) {
    data.push(invoice);
    invSetData("retailInvoices", data);
  }
}

/* =============================
   PDF BASE
============================= */

function createPremiumInvoiceBase(invoiceType, invoiceNo) {
  if (!window.jspdf) {
    alert("PDF library load nahi hui. Internet ON rakho.");
    return null;
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF("p", "mm", "a4");

  const shop = getShopSettings();
  const pageWidth = doc.internal.pageSize.getWidth();

  doc.setFillColor(248, 250, 252);
  doc.rect(0, 0, 210, 297, "F");

  doc.setFillColor(15, 17, 32);
  doc.rect(0, 0, 210, 45, "F");

  doc.setFillColor(124, 58, 237);
  doc.rect(0, 42, 210, 3, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text(cleanPDFText(shop.shopName || "S K TELECOM"), 14, 17);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.text("Premium Mobile Repair & Retail Billing", 14, 24);

  doc.setFontSize(8);
  doc.text(cleanPDFText(shop.shopAddress || "-"), 14, 31);
  doc.text(
    cleanPDFText(`Phone: ${shop.shopPhone || "-"} | Email: ${shop.shopEmail || "-"}`),
    14,
    37
  );

  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("TAX INVOICE", pageWidth - 14, 17, { align: "right" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.text(invoiceType, pageWidth - 14, 26, { align: "right" });
  doc.text(invoiceNo, pageWidth - 14, 33, { align: "right" });

  return doc;
}

function drawInfoBox(doc, x, y, title, rows) {
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(x, y, 86, 42, 3, 3, "FD");

  doc.setTextColor(124, 58, 237);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text(cleanPDFText(title), x + 5, y + 8);

  doc.setTextColor(30, 41, 59);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);

  let yy = y + 16;

  rows.forEach((row) => {
    const text = cleanPDFText(row);
    const split = doc.splitTextToSize(text, 75);
    doc.text(split, x + 5, yy);
    yy += split.length * 5.4;
  });
}

function drawSummaryBox(doc, y, subtotal, discount, paid) {
  const total = subtotal - discount;
  const balance = total - paid;
  const x = 120;

  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(x, y, 76, 50, 3, 3, "FD");

  const rows = [
    ["Sub Total", subtotal],
    ["Discount", discount],
    ["Total", total],
    ["Received", paid],
    ["Balance", balance]
  ];

  let yy = y + 9;

  rows.forEach((row, index) => {
    const important = index === 2 || index === 4;

    doc.setFont("helvetica", important ? "bold" : "normal");
    doc.setFontSize(important ? 10 : 8.8);

    if (index === 4 && row[1] > 0) {
      doc.setTextColor(220, 38, 38);
    } else {
      doc.setTextColor(30, 41, 59);
    }

    doc.text(row[0] + ":", x + 6, yy);
    doc.text(invMoney(row[1]), x + 70, yy, { align: "right" });

    yy += 8;
  });

  return { total, balance };
}

function drawFooter(doc, y) {
  const shop = getShopSettings();

  doc.setTextColor(30, 41, 59);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("Terms & Conditions", 14, y);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text("1. Goods once sold will not be taken back.", 14, y + 7);
  doc.text("2. Warranty is applicable as per company/service policy.", 14, y + 13);
  doc.text("3. Please keep this invoice for future reference.", 14, y + 19);

  doc.setDrawColor(148, 163, 184);
  doc.line(145, y + 24, 195, y + 24);

  doc.setTextColor(30, 41, 59);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text("Authorized Signatory", 170, y + 31, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(
    cleanPDFText(`Thank you for choosing ${shop.shopName || "S K TELECOM"}.`),
    105,
    285,
    { align: "center" }
  );
}

/* =============================
   SERVICE PDF
============================= */

function createServicePDF(invoice) {
  const doc = createPremiumInvoiceBase("SERVICE INVOICE", invoice.invoiceNo);
  if (!doc) return null;

  drawInfoBox(doc, 14, 54, "Bill To", [
    "Customer: " + invoice.customerName,
    "Phone: " + invoice.phone,
    "Device: " + `${invoice.deviceBrand || "-"} ${invoice.deviceModel || "-"}`,
    "IMEI: " + (invoice.imei || "-")
  ]);

  drawInfoBox(doc, 110, 54, "Invoice Details", [
    "Invoice No: " + invoice.invoiceNo,
    "Date: " + invoice.date,
    "Type: Service Invoice",
    "Technician: " + (invoice.technician || "-")
  ]);

  doc.autoTable({
    startY: 108,
    head: [["#", "Service Description", "Device", "Problem", "Amount"]],
    body: [[
      "1",
      "Mobile Repair Service",
      `${invoice.deviceBrand || "-"} ${invoice.deviceModel || "-"}`,
      invoice.problem,
      invMoney(invoice.repairCost)
    ]],
    theme: "grid",
    styles: {
      font: "helvetica",
      fontSize: 8,
      cellPadding: 3,
      textColor: [30, 41, 59],
      lineColor: [226, 232, 240],
      lineWidth: 0.2,
      valign: "middle",
      overflow: "linebreak"
    },
    headStyles: {
      fillColor: [15, 17, 32],
      textColor: [255, 255, 255],
      fontStyle: "bold"
    },
    columnStyles: {
      0: { cellWidth: 10, halign: "center" },
      1: { cellWidth: 38 },
      2: { cellWidth: 32 },
      3: { cellWidth: 62 },
      4: { cellWidth: 32, halign: "right" }
    }
  });

  const y = doc.lastAutoTable.finalY + 12;

  drawSummaryBox(doc, y, invoice.repairCost, 0, invoice.advancePaid);
  drawFooter(doc, y + 68);

  return doc;
}

function generateServiceInvoicePDF() {
  const invoice = buildServiceInvoice();
  if (!invoice) return;

  saveServiceInvoice(invoice);

  const doc = createServicePDF(invoice);
  if (!doc) return;

  doc.save(`${invoice.invoiceNo}_${invoice.customerName}.pdf`);
  alert("Service invoice saved and PDF generated successfully.");
}

/* =============================
   RETAIL PDF
============================= */

function createRetailPDF(invoice) {
  const doc = createPremiumInvoiceBase("RETAIL INVOICE", invoice.invoiceNo);
  if (!doc) return null;

  drawInfoBox(doc, 14, 54, "Bill To", [
    "Customer: " + invoice.customerName,
    "Phone: " + invoice.phone,
    "Category: " + (invoice.category || "-"),
    "State: " + (getShopSettings().shopState || "27-Maharashtra")
  ]);

  drawInfoBox(doc, 110, 54, "Invoice Details", [
    "Invoice No: " + invoice.invoiceNo,
    "Date: " + invoice.date,
    "Type: Retail Invoice",
    "Shop: " + (getShopSettings().shopName || "S K TELECOM")
  ]);

  doc.autoTable({
    startY: 108,
    head: [["#", "Item Name", "Category", "Qty", "Rate", "Amount"]],
    body: [[
      "1",
      invoice.productName,
      invoice.category || "-",
      invoice.quantity,
      invMoney(invoice.price),
      invMoney(invoice.subtotal)
    ]],
    theme: "grid",
    styles: {
      font: "helvetica",
      fontSize: 8,
      cellPadding: 3,
      textColor: [30, 41, 59],
      lineColor: [226, 232, 240],
      lineWidth: 0.2,
      valign: "middle",
      overflow: "linebreak"
    },
    headStyles: {
      fillColor: [15, 17, 32],
      textColor: [255, 255, 255],
      fontStyle: "bold"
    },
    columnStyles: {
      0: { cellWidth: 10, halign: "center" },
      1: { cellWidth: 50 },
      2: { cellWidth: 35 },
      3: { cellWidth: 15, halign: "center" },
      4: { cellWidth: 35, halign: "right" },
      5: { cellWidth: 35, halign: "right" }
    }
  });

  const y = doc.lastAutoTable.finalY + 12;

  drawSummaryBox(doc, y, invoice.subtotal, invoice.discount, invoice.total);
  drawFooter(doc, y + 68);

  return doc;
}

function generateRetailInvoicePDF() {
  const invoice = buildRetailInvoice();
  if (!invoice) return;

  saveRetailInvoice(invoice);

  const doc = createRetailPDF(invoice);
  if (!doc) return;

  doc.save(`${invoice.invoiceNo}_${invoice.customerName}.pdf`);
  alert("Retail invoice saved and PDF generated successfully.");
}

/* =============================
   WHATSAPP
============================= */

function sendServiceInvoiceWhatsApp() {
  const invoice = buildServiceInvoice();
  if (!invoice) return;

  saveServiceInvoice(invoice);

  const doc = createServicePDF(invoice);
  if (doc) doc.save(`${invoice.invoiceNo}_${invoice.customerName}.pdf`);

  const shop = getShopSettings();

  const message = encodeURIComponent(
`Hello ${invoice.customerName},

Your service invoice has been generated.

Invoice No: ${invoice.invoiceNo}
Date: ${invoice.date}

Device: ${invoice.deviceBrand || "-"} ${invoice.deviceModel || "-"}
Issue: ${invoice.problem}

Total Amount: ${invMoney(invoice.repairCost)}
Paid Amount: ${invMoney(invoice.advancePaid)}
Balance Amount: ${invMoney(invoice.balance)}

Shop: ${shop.shopName || "S K TELECOM"}
Contact: ${shop.shopPhone || "9769164143"}
Location: ${shop.shopAddress || "Mulund West"}

Please check the downloaded PDF invoice and attach it here.

Thank you for choosing ${shop.shopName || "S K TELECOM"}.`
  );

  setTimeout(() => {
    window.open(`https://wa.me/91${invoice.phone}?text=${message}`, "_blank");
  }, 800);
}

function sendRetailInvoiceWhatsApp() {
  const invoice = buildRetailInvoice();
  if (!invoice) return;

  saveRetailInvoice(invoice);

  const doc = createRetailPDF(invoice);
  if (doc) doc.save(`${invoice.invoiceNo}_${invoice.customerName}.pdf`);

  const shop = getShopSettings();

  const message = encodeURIComponent(
`Hello ${invoice.customerName},

Your retail invoice has been generated.

Invoice No: ${invoice.invoiceNo}
Date: ${invoice.date}

Product: ${invoice.productName}
Category: ${invoice.category || "-"}
Quantity: ${invoice.quantity}
Price: ${invMoney(invoice.price)}
Discount: ${invMoney(invoice.discount)}

Total Amount: ${invMoney(invoice.total)}

Shop: ${shop.shopName || "S K TELECOM"}
Contact: ${shop.shopPhone || "9769164143"}
Location: ${shop.shopAddress || "Mulund West"}

Please check the downloaded PDF invoice and attach it here.

Thank you for choosing ${shop.shopName || "S K TELECOM"}.`
  );

  setTimeout(() => {
    window.open(`https://wa.me/91${invoice.phone}?text=${message}`, "_blank");
  }, 800);
}