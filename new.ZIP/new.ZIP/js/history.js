/* =========================================
   VEYRON CUSTOMER HISTORY ENGINE
========================================= */

function getHistoryData(key) {
  return JSON.parse(localStorage.getItem(key)) || [];
}

function setHistoryData(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

function historyRupees(amount) {
  return "₹" + Number(amount || 0).toLocaleString("en-IN");
}

function getHistoryAmount(invoice) {
  return Number(
    invoice.total ||
    invoice.totalAmount ||
    invoice.repairCost ||
    invoice.price ||
    invoice.amount ||
    0
  );
}

function getHistoryPaid(invoice) {
  return Number(
    invoice.paid ||
    invoice.advancePaid ||
    invoice.received ||
    invoice.receivedAmount ||
    0
  );
}

function getHistoryBalance(invoice) {
  if (invoice.balance !== undefined) {
    return Number(invoice.balance);
  }

  return getHistoryAmount(invoice) - getHistoryPaid(invoice);
}

function getHistoryDate(invoice) {
  return invoice.date || invoice.invoiceDate || "";
}

document.addEventListener("DOMContentLoaded", function () {
  renderCustomerHistory();

  const searchBtn = document.getElementById("searchHistoryBtn");
  const clearSearchBtn = document.getElementById("clearSearchBtn");
  const clearAllBtn = document.getElementById("clearAllHistoryBtn");

  if (searchBtn) {
    searchBtn.addEventListener("click", searchCustomerHistory);
  }

  if (clearSearchBtn) {
    clearSearchBtn.addEventListener("click", function () {
      const phoneInput = document.getElementById("searchPhone");
      const nameInput = document.getElementById("searchName");

      if (phoneInput) phoneInput.value = "";
      if (nameInput) nameInput.value = "";

      renderCustomerHistory();
    });
  }

  if (clearAllBtn) {
    clearAllBtn.addEventListener("click", function () {
      const confirmDelete = confirm("Delete all customer history?");

      if (!confirmDelete) return;

      localStorage.removeItem("serviceInvoices");
      localStorage.removeItem("retailInvoices");

      renderCustomerHistory();

      alert("All customer history deleted.");
    });
  }
});

function getAllHistoryInvoices() {
  const serviceInvoices = getHistoryData("serviceInvoices").map((item) => ({
    ...item,
    type: "Service"
  }));

  const retailInvoices = getHistoryData("retailInvoices").map((item) => ({
    ...item,
    type: "Retail"
  }));

  return [...serviceInvoices, ...retailInvoices];
}

function renderCustomerHistory(data = getAllHistoryInvoices()) {
  const body = document.getElementById("historyTableBody");

  if (!body) return;

  body.innerHTML = "";

  if (!data.length) {
    body.innerHTML = `
      <tr>
        <td colspan="9" class="empty-text">
          No customer history found. Create a service or retail bill first.
        </td>
      </tr>
    `;
    return;
  }

  data
    .sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0))
    .forEach((invoice) => {
      const balance = getHistoryBalance(invoice);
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
          <td>${getHistoryDate(invoice) || "-"}</td>
          <td>${invoice.customerName || "-"}</td>
          <td>${invoice.phone || "-"}</td>
          <td>${invoice.type}</td>
          <td>${details}</td>
          <td><span class="badge ${badgeClass}">${status}</span></td>
          <td>${historyRupees(getHistoryAmount(invoice))}</td>
          <td>
            <button class="btn btn-danger" onclick="deleteHistoryInvoice('${invoice.type}', '${invoice.invoiceNo || invoice.id}')">
              Delete
            </button>
          </td>
        </tr>
      `;
    });
}

function searchCustomerHistory() {
  const phone = String(
    document.getElementById("searchPhone")?.value || ""
  ).toLowerCase();

  const name = String(
    document.getElementById("searchName")?.value || ""
  ).toLowerCase();

  const data = getAllHistoryInvoices();

  const filtered = data.filter((invoice) => {
    const invPhone = String(invoice.phone || "").toLowerCase();
    const invName = String(invoice.customerName || "").toLowerCase();

    return (
      (!phone || invPhone.includes(phone)) &&
      (!name || invName.includes(name))
    );
  });

  renderCustomerHistory(filtered);
}

function deleteHistoryInvoice(type, id) {
  const confirmDelete = confirm("Delete this invoice?");

  if (!confirmDelete) return;

  if (type === "Service") {
    const data = getHistoryData("serviceInvoices").filter(
      (item) => String(item.invoiceNo || item.id) !== String(id)
    );

    setHistoryData("serviceInvoices", data);
  }

  if (type === "Retail") {
    const data = getHistoryData("retailInvoices").filter(
      (item) => String(item.invoiceNo || item.id) !== String(id)
    );

    setHistoryData("retailInvoices", data);
  }

  renderCustomerHistory();
}