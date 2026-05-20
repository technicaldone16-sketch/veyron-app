/* =========================================
   VEYRON DASHBOARD LIVE DATA ENGINE
========================================= */

function getData(key) {
  return JSON.parse(localStorage.getItem(key)) || [];
}

function rupees(amount) {
  return "₹" + Number(amount || 0).toLocaleString("en-IN");
}

function getAmount(invoice) {
  return Number(
    invoice.total ||
    invoice.totalAmount ||
    invoice.repairCost ||
    invoice.price ||
    invoice.amount ||
    0
  );
}

function getPaid(invoice) {
  return Number(
    invoice.paid ||
    invoice.advancePaid ||
    invoice.received ||
    invoice.receivedAmount ||
    0
  );
}

function getBalance(invoice) {
  if (invoice.balance !== undefined) {
    return Number(invoice.balance);
  }

  return getAmount(invoice) - getPaid(invoice);
}

function getDate(invoice) {
  return invoice.date || invoice.invoiceDate || "";
}

function isToday(dateText) {
  const today = new Date().toLocaleDateString("en-IN");
  return dateText === today;
}

document.addEventListener("DOMContentLoaded", function () {
  const serviceInvoices = getData("serviceInvoices").map((item) => ({
    ...item,
    type: "Service"
  }));

  const retailInvoices = getData("retailInvoices").map((item) => ({
    ...item,
    type: "Retail"
  }));

  const inventoryItems = getData("inventoryItems");

  const allInvoices = [...serviceInvoices, ...retailInvoices];

  const todayInvoices = allInvoices.filter((item) =>
    isToday(getDate(item))
  );

  const totalSalesToday = todayInvoices.reduce(
    (sum, item) => sum + getAmount(item),
    0
  );

  const totalRepairsToday = serviceInvoices.filter((item) =>
    isToday(getDate(item))
  ).length;

  const pendingRepairs = serviceInvoices.filter((item) => {
    const status = String(
      item.status ||
      item.repairStatus ||
      ""
    ).toLowerCase();

    return status.includes("pending") || status === "";
  }).length;

  const paidBills = allInvoices.filter((item) =>
    getBalance(item) <= 0
  ).length;

  const unpaidBills = allInvoices.filter((item) =>
    getBalance(item) > 0
  ).length;

  const inventoryAlerts = inventoryItems.filter((item) => {
    const stock = Number(item.stock || item.quantity || 0);
    const alertQty = Number(item.lowStock || item.alertQty || 5);

    return stock <= alertQty;
  }).length;

  setText("totalSalesToday", rupees(totalSalesToday));
  setText("totalRepairsToday", totalRepairsToday);
  setText("pendingRepairs", pendingRepairs);
  setText("paidBills", paidBills);
  setText("unpaidBills", unpaidBills);
  setText("inventoryAlerts", inventoryAlerts);

  renderRecentActivities(allInvoices);
});

function setText(id, value) {
  const el = document.getElementById(id);

  if (el) {
    el.textContent = value;
  }
}

function renderRecentActivities(invoices) {
  const body = document.getElementById("recentActivitiesBody");

  if (!body) return;

  body.innerHTML = "";

  if (!invoices.length) {
    body.innerHTML = `
      <tr>
        <td colspan="7" class="empty-text">
          No invoices found. Create a service or retail bill first.
        </td>
      </tr>
    `;
    return;
  }

  invoices
    .sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0))
    .slice(0, 10)
    .forEach((invoice) => {
      const balance = getBalance(invoice);
      const status = balance <= 0 ? "Paid" : "Unpaid";
      const badgeClass = balance <= 0 ? "badge-success" : "badge-danger";

      const details =
        invoice.problem ||
        invoice.productName ||
        invoice.deviceModel ||
        "-";

      body.innerHTML += `
        <tr>
          <td>${invoice.invoiceNo || invoice.id || "-"}</td>
          <td>${getDate(invoice) || "-"}</td>
          <td>${invoice.customerName || "-"}</td>
          <td>${invoice.type}</td>
          <td>${details}</td>
          <td>
            <span class="badge ${badgeClass}">
              ${status}
            </span>
          </td>
          <td>${rupees(getAmount(invoice))}</td>
        </tr>
      `;
    });
}