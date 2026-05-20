/* =========================================
   VEYRON REPORTS LIVE DATA ENGINE
========================================= */

function getReportData(key) {
  return JSON.parse(localStorage.getItem(key)) || [];
}

function reportRupees(amount) {
  return "₹" + Number(amount || 0).toLocaleString("en-IN");
}

function getReportAmount(invoice) {
  return Number(
    invoice.total ||
    invoice.totalAmount ||
    invoice.repairCost ||
    invoice.amount ||
    0
  );
}

function getReportPaid(invoice) {
  return Number(
    invoice.paid ||
    invoice.advancePaid ||
    invoice.received ||
    invoice.receivedAmount ||
    0
  );
}

function getReportBalance(invoice) {
  if (invoice.balance !== undefined) {
    return Number(invoice.balance);
  }

  return getReportAmount(invoice) - getReportPaid(invoice);
}

function getReportDate(invoice) {
  return invoice.date || invoice.invoiceDate || "";
}

document.addEventListener("DOMContentLoaded", function () {
  const serviceInvoices = getReportData("serviceInvoices").map((item) => ({
    ...item,
    type: "Service"
  }));

  const retailInvoices = getReportData("retailInvoices").map((item) => ({
    ...item,
    type: "Retail"
  }));

  const allInvoices = [
    ...serviceInvoices,
    ...retailInvoices
  ];

  const serviceRevenue = serviceInvoices.reduce(
    (sum, item) => sum + getReportAmount(item),
    0
  );

  const retailRevenue = retailInvoices.reduce(
    (sum, item) => sum + getReportAmount(item),
    0
  );

  const totalRevenue = serviceRevenue + retailRevenue;

  const pendingPayments = allInvoices.reduce(
    (sum, item) => sum + Math.max(getReportBalance(item), 0),
    0
  );

  setReportText("reportTotalRevenue", reportRupees(totalRevenue));
  setReportText("reportServiceRevenue", reportRupees(serviceRevenue));
  setReportText("reportRetailRevenue", reportRupees(retailRevenue));
  setReportText("reportPendingPayments", reportRupees(pendingPayments));

  renderDailyReport(allInvoices);
});

function setReportText(id, value) {
  const el = document.getElementById(id);

  if (el) {
    el.textContent = value;
  }
}

function renderDailyReport(invoices) {
  const body = document.getElementById("dailyReportBody");

  if (!body) return;

  body.innerHTML = "";

  if (!invoices.length) {
    body.innerHTML = `
      <tr>
        <td colspan="6" class="empty-text">
          No report data found. Create invoices first.
        </td>
      </tr>
    `;
    return;
  }

  const grouped = {};

  invoices.forEach((invoice) => {
    const date = getReportDate(invoice) || "Unknown Date";

    if (!grouped[date]) {
      grouped[date] = {
        total: 0,
        service: 0,
        retail: 0,
        pending: 0,
        bills: 0
      };
    }

    const amount = getReportAmount(invoice);
    const pending = Math.max(getReportBalance(invoice), 0);

    grouped[date].total += amount;
    grouped[date].pending += pending;
    grouped[date].bills += 1;

    if (invoice.type === "Service") {
      grouped[date].service += amount;
    }

    if (invoice.type === "Retail") {
      grouped[date].retail += amount;
    }
  });

  Object.keys(grouped)
    .reverse()
    .forEach((date) => {
      const item = grouped[date];

      body.innerHTML += `
        <tr>
          <td>${date}</td>
          <td>${reportRupees(item.total)}</td>
          <td>${reportRupees(item.service)}</td>
          <td>${reportRupees(item.retail)}</td>
          <td>${reportRupees(item.pending)}</td>
          <td>${item.bills}</td>
        </tr>
      `;
    });
}