// Global variables
let farms = [];
let rights = [];
let history = [];

// Charts
let rightsChart,
  communeChart,
  timeChart,
  topFarmsChart,
  communeDistributionChart;

// Initialize the application
document.addEventListener("DOMContentLoaded", function () {
  // Navigation
  document.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", function (e) {
      e.preventDefault();
      const section = this.getAttribute("data-section");

      // Update active nav link
      document
        .querySelectorAll(".nav-link")
        .forEach((l) => l.classList.remove("active"));
      this.classList.add("active");

      // Show selected section
      document
        .querySelectorAll(".content-section")
        .forEach((s) => s.classList.add("d-none"));
      document.getElementById(`${section}-section`).classList.remove("d-none");

      // Refresh data for the section
      if (section === "dashboard") {
        updateDashboard();
      } else if (section === "farms") {
        loadFarms();
      } else if (section === "rights") {
        loadRights();
      } else if (section === "history") {
        loadHistory();
      } else if (section === "reports") {
        loadReportsFilters();
        generateReport();
      }

      // Close mobile menu if open
      const navbarCollapse = document.getElementById("navbarNav");
      if (navbarCollapse.classList.contains("show")) {
        const bsCollapse = new bootstrap.Collapse(navbarCollapse, {
          toggle: false,
        });
        bsCollapse.hide();
      }
    });
  });

  // Modal events
  document
    .getElementById("farmModal")
    .addEventListener("show.bs.modal", function (event) {
      const button = event.relatedTarget;
      const action = button.getAttribute("data-action");
      const modalTitle = document.getElementById("farmModalLabel");
      const form = document.getElementById("farm-form");

      if (action === "add") {
        modalTitle.textContent = "Add New Farm";
        form.reset();
        document.getElementById("farm-id").value = "";
      } else if (action === "edit") {
        modalTitle.textContent = "Edit Farm";
        const farmId = button.getAttribute("data-id");
        const farm = farms.find((f) => f.ID_Exploitation == farmId);

        if (farm) {
          document.getElementById("farm-id").value = farm.ID_Exploitation;
          document.getElementById("farm-name").value = farm.Nom_Exploitation;
          document.getElementById("farm-commune").value = farm.Commune;
          document.getElementById("farm-sau").value = farm.SAU;
        }
      }
    });

  document
    .getElementById("rightModal")
    .addEventListener("show.bs.modal", function (event) {
      const button = event.relatedTarget;
      const action = button.getAttribute("data-action");
      const modalTitle = document.getElementById("rightModalLabel");
      const form = document.getElementById("right-form");

      if (action === "add") {
        modalTitle.textContent = "Add New Right";
        form.reset();
        document.getElementById("right-id").value = "";
      } else if (action === "edit") {
        modalTitle.textContent = "Edit Right";
        const rightId = button.getAttribute("data-id");
        const right = rights.find((r) => r.ID_Droit == rightId);

        if (right) {
          document.getElementById("right-id").value = right.ID_Droit;
          document.getElementById("right-type").value = right.Type_Droit;
          document.getElementById("right-unit").value = right.Unite;
        }
      }
    });

  document
    .getElementById("historyModal")
    .addEventListener("show.bs.modal", function (event) {
      const button = event.relatedTarget;
      const action = button.getAttribute("data-action");
      const modalTitle = document.getElementById("historyModalLabel");
      const form = document.getElementById("history-form");

      // Populate farm and right dropdowns
      populateFarmDropdown();
      populateRightDropdown();

      // Setup date validation
      setTimeout(() => {
        setupDateValidation();
        clearDateValidation();
      }, 100);

      if (action === "add") {
        modalTitle.textContent = "Add New History Record";
        form.reset();
        document.getElementById("history-id").value = "";

        // Set default start date to today
        const today = new Date().toISOString().split("T")[0];
        document.getElementById("history-start-date").value = today;
      } else if (action === "edit") {
        modalTitle.textContent = "Edit History Record";
        const historyId = button.getAttribute("data-id");
        const historyRecord = history.find((h) => h.ID_Hist_Droit == historyId);

        if (historyRecord) {
          document.getElementById("history-id").value =
            historyRecord.ID_Hist_Droit;
          document.getElementById("history-farm").value =
            historyRecord.ID_Exploitation;
          document.getElementById("history-right").value =
            historyRecord.ID_Droit;
          document.getElementById("history-value").value = historyRecord.Valeur;
          document.getElementById("history-start-date").value =
            historyRecord.Date_Debut;
          document.getElementById("history-end-date").value =
            historyRecord.Date_Fin || "";

          // Trigger validation after setting values
          setTimeout(validateDateInputs, 100);
        }
      }
    });

  // Save buttons
  document.getElementById("save-farm").addEventListener("click", saveFarm);
  document.getElementById("save-right").addEventListener("click", saveRight);
  document
    .getElementById("save-history")
    .addEventListener("click", saveHistory);

  // Report generation
  document
    .getElementById("generate-report")
    .addEventListener("click", generateReport);

  // Initialize dashboard
  updateDashboard();
  loadFarms();
  loadRights();
  loadHistory();
});

// navbar scroll effect with mobile opacity fix
window.addEventListener("scroll", function () {
  const navbar = document.querySelector(".top-navbar");
  
  // Check if it's a mobile device
  const isMobile = window.innerWidth <= 768;
  
  if (window.scrollY > 50) {
    navbar.style.boxShadow = "0 4px 20px rgba(0, 0, 0, 0.2)";
    // On mobile, always use solid background; on desktop, use gradient
    if (isMobile) {
      navbar.style.background = "#ffffff"; // Solid white background
    } else {
      navbar.style.background = "var(--gradient-dark)";
    }
  } else {
    navbar.style.boxShadow = "var(--shadow-heavy)";
    // On mobile, always use solid background; on desktop, use gradient
    if (isMobile) {
      navbar.style.background = "#ffffff"; // Solid white background
    } else {
      navbar.style.background = "var(--gradient-dark)";
    }
  }
});

// Also handle window resize to update mobile state
window.addEventListener("resize", function() {
  const navbar = document.querySelector(".top-navbar");
  const isMobile = window.innerWidth <= 768;
  
  // Apply appropriate background based on current screen size
  if (isMobile) {
    navbar.style.background = "#ffffff";
  } else {
    // Apply current scroll state background
    if (window.scrollY > 50) {
      navbar.style.background = "var(--gradient-dark)";
    } else {
      navbar.style.background = "var(--gradient-dark)";
    }
  }
});

// API Functions
async function apiCall(url, options = {}) {
  try {
    const response = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    });

    const data = await response.json();

    if (!response.ok) {
      // Handle date validation errors specifically
      if (response.status === 400 && data.message) {
        throw new Error(data.message);
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error("API call failed:", error);
    showAlert("Error: " + error.message, "danger");
    throw error;
  }
}

function showAlert(message, type) {
  const alert = document.createElement("div");
  alert.className = `alert alert-${type} alert-dismissible fade show`;
  alert.innerHTML = `
                ${message}
                <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
            `;

  document.querySelector(".main-content").prepend(alert);

  setTimeout(() => {
    if (alert.parentNode) {
      alert.remove();
    }
  }, 5000);
}

// Load farms from API
async function loadFarms() {
  try {
    farms = await apiCall("farms.php");
    loadFarmsTable();
  } catch (error) {
    console.error("Failed to load farms:", error);
  }
}

// Load rights from API
async function loadRights() {
  try {
    rights = await apiCall("rights.php");
    loadRightsTable();
  } catch (error) {
    console.error("Failed to load rights:", error);
  }
}

// Load history from API
async function loadHistory() {
  try {
    history = await apiCall("history.php");
    loadHistoryTable();
  } catch (error) {
    console.error("Failed to load history:", error);
  }
}

// Populate farm dropdown
function populateFarmDropdown() {
  const dropdown = document.getElementById("history-farm");
  dropdown.innerHTML = '<option value="">Select a farm</option>';

  farms.forEach((farm) => {
    const option = document.createElement("option");
    option.value = farm.ID_Exploitation;
    option.textContent = farm.Nom_Exploitation;
    dropdown.appendChild(option);
  });
}

// Populate right dropdown
function populateRightDropdown() {
  const dropdown = document.getElementById("history-right");
  dropdown.innerHTML = '<option value="">Select a right type</option>';

  rights.forEach((right) => {
    const option = document.createElement("option");
    option.value = right.ID_Droit;
    option.textContent = right.Type_Droit;
    dropdown.appendChild(option);
  });
}

// Load reports filters
function loadReportsFilters() {
  const farmSelect = document.getElementById("report-farm-select");
  farmSelect.innerHTML = '<option value="all">All Farms</option>';

  farms.forEach((farm) => {
    const option = document.createElement("option");
    option.value = farm.ID_Exploitation;
    option.textContent = farm.Nom_Exploitation;
    farmSelect.appendChild(option);
  });

  const rightSelect = document.getElementById("report-right-select");
  rightSelect.innerHTML = '<option value="all">All Rights</option>';

  rights.forEach((right) => {
    const option = document.createElement("option");
    option.value = right.ID_Droit;
    option.textContent = right.Type_Droit;
    rightSelect.appendChild(option);
  });
}

// Update dashboard
async function updateDashboard() {
  try {
    const stats = await apiCall("dashboard.php");

    // Update statistics
    document.getElementById("total-farms").textContent = stats.totalFarms;
    document.getElementById("total-rights").textContent = stats.totalRights;
    document.getElementById("milk-quota").textContent =
      stats.milkQuota.toLocaleString();
    document.getElementById("planting-rights").textContent =
      stats.plantingRights.toLocaleString();

    // Update charts
    updateRightsChart(stats.rightsDistribution);
    updateCommuneChart(stats.rightsByCommune);
  } catch (error) {
    console.error("Failed to update dashboard:", error);
  }
}

// Update rights chart
function updateRightsChart(distribution) {
  const ctx = document.getElementById("rightsChart").getContext("2d");

  if (rightsChart) {
    rightsChart.destroy();
  }

  const labels = distribution.map((item) => item.Type_Droit);
  const data = distribution.map((item) => item.total);

  rightsChart = new Chart(ctx, {
    type: "doughnut",
    data: {
      labels: labels,
      datasets: [
        {
          data: data,
          backgroundColor: ["#4caf50", "#ff9800"],
          borderWidth: 1,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "bottom",
        },
      },
    },
  });
}

// Update commune chart
function updateCommuneChart(communeData) {
  const ctx = document.getElementById("communeChart").getContext("2d");

  if (communeChart) {
    communeChart.destroy();
  }

  const labels = communeData.map((item) => item.Commune);
  const data = communeData.map((item) => item.total);

  communeChart = new Chart(ctx, {
    type: "bar",
    data: {
      labels: labels,
      datasets: [
        {
          label: "Total Rights Value",
          data: data,
          backgroundColor: "#4caf50",
          borderWidth: 1,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
        },
      },
    },
  });
}

// Generate report
function generateReport() {
  // For this demo, we'll use the existing history data
  // In a real application, you would make an API call with filters

  const farmId = document.getElementById("report-farm-select").value;
  const rightId = document.getElementById("report-right-select").value;

  // Filter history based on selections
  let filteredHistory = [...history];

  if (farmId !== "all") {
    filteredHistory = filteredHistory.filter(
      (h) => h.ID_Exploitation == farmId
    );
  }

  if (rightId !== "all") {
    filteredHistory = filteredHistory.filter((h) => h.ID_Droit == rightId);
  }

  // Update charts with filtered data
  updateTimeChart(filteredHistory);
  updateTopFarmsChart(filteredHistory);
  updateCommuneDistributionChart(filteredHistory);
}

// Update time chart
function updateTimeChart(filteredHistory) {
  const ctx = document.getElementById("timeChart").getContext("2d");

  if (timeChart) {
    timeChart.destroy();
  }

  // Group by year (simplified for demo)
  const yearData = {};
  filteredHistory.forEach((record) => {
    const year = record.Date_Debut.substring(0, 4);
    if (!yearData[year]) {
      yearData[year] = 0;
    }
    yearData[year] += parseFloat(record.Valeur);
  });

  timeChart = new Chart(ctx, {
    type: "line",
    data: {
      labels: Object.keys(yearData),
      datasets: [
        {
          label: "Rights Value Over Time",
          data: Object.values(yearData),
          borderColor: "#4caf50",
          backgroundColor: "rgba(76, 175, 80, 0.1)",
          borderWidth: 2,
          fill: true,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
        },
      },
    },
  });
}

// Update top farms chart
function updateTopFarmsChart(filteredHistory) {
  const ctx = document.getElementById("topFarmsChart").getContext("2d");

  if (topFarmsChart) {
    topFarmsChart.destroy();
  }

  // Group by farm
  const farmData = {};
  filteredHistory.forEach((record) => {
    const farmName = record.Nom_Exploitation;
    if (!farmData[farmName]) {
      farmData[farmName] = 0;
    }
    farmData[farmName] += parseFloat(record.Valeur);
  });

  // Sort by value and take top 5
  const sortedFarms = Object.entries(farmData)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  topFarmsChart = new Chart(ctx, {
    type: "bar",
    data: {
      labels: sortedFarms.map((item) => item[0]),
      datasets: [
        {
          label: "Rights Value",
          data: sortedFarms.map((item) => item[1]),
          backgroundColor: "#ff9800",
          borderWidth: 1,
        },
      ],
    },
    options: {
      indexAxis: "y",
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: {
          beginAtZero: true,
        },
      },
    },
  });
}

// Update commune distribution chart
function updateCommuneDistributionChart(filteredHistory) {
  const ctx = document
    .getElementById("communeDistributionChart")
    .getContext("2d");

  if (communeDistributionChart) {
    communeDistributionChart.destroy();
  }

  // Group by commune
  const communeData = {};
  filteredHistory.forEach((record) => {
    const farm = farms.find(
      (f) => f.ID_Exploitation === record.ID_Exploitation
    );
    if (farm) {
      if (!communeData[farm.Commune]) {
        communeData[farm.Commune] = 0;
      }
      communeData[farm.Commune] += parseFloat(record.Valeur);
    }
  });

  communeDistributionChart = new Chart(ctx, {
    type: "pie",
    data: {
      labels: Object.keys(communeData),
      datasets: [
        {
          data: Object.values(communeData),
          backgroundColor: [
            "#4caf50",
            "#ff9800",
            "#2196f3",
            "#9c27b0",
            "#f44336",
          ],
          borderWidth: 1,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "bottom",
        },
      },
    },
  });
}

// Load farms table
function loadFarmsTable() {
  const tbody = document.getElementById("farms-table-body");
  tbody.innerHTML = "";

  if (farms.length === 0) {
    tbody.innerHTML =
      '<tr><td colspan="5" class="text-center">No farms found</td></tr>';
    return;
  }

  farms.forEach((farm) => {
    const row = document.createElement("tr");
    row.innerHTML = `
                    <td>${farm.ID_Exploitation}</td>
                    <td>${farm.Nom_Exploitation}</td>
                    <td>${farm.Commune}</td>
                    <td>${farm.SAU}</td>
                    <td class="action-buttons">
                        <button class="btn btn-sm btn-outline-primary" data-bs-toggle="modal" data-bs-target="#farmModal" data-action="edit" data-id="${farm.ID_Exploitation}">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                        <button class="btn btn-sm btn-outline-danger" onclick="deleteFarm(${farm.ID_Exploitation})">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </td>
                `;
    tbody.appendChild(row);
  });
}

// Load rights table
function loadRightsTable() {
  const tbody = document.getElementById("rights-table-body");
  tbody.innerHTML = "";

  if (rights.length === 0) {
    tbody.innerHTML =
      '<tr><td colspan="4" class="text-center">No rights found</td></tr>';
    return;
  }

  rights.forEach((right) => {
    const row = document.createElement("tr");
    row.innerHTML = `
                    <td>${right.ID_Droit}</td>
                    <td>${right.Type_Droit}</td>
                    <td>${right.Unite}</td>
                    <td class="action-buttons">
                        <button class="btn btn-sm btn-outline-primary" data-bs-toggle="modal" data-bs-target="#rightModal" data-action="edit" data-id="${right.ID_Droit}">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                        <button class="btn btn-sm btn-outline-danger" onclick="deleteRight(${right.ID_Droit})">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </td>
                `;
    tbody.appendChild(row);
  });
}

// Load history table
function loadHistoryTable() {
  const tbody = document.getElementById("history-table-body");
  tbody.innerHTML = "";

  if (history.length === 0) {
    tbody.innerHTML =
      '<tr><td colspan="7" class="text-center">No history records found</td></tr>';
    return;
  }

  history.forEach((record) => {
    const row = document.createElement("tr");
    row.innerHTML = `
                    <td>${record.ID_Hist_Droit}</td>
                    <td>${record.Nom_Exploitation}</td>
                    <td>${record.Type_Droit}</td>
                    <td>${record.Valeur}</td>
                    <td>${record.Date_Debut}</td>
                    <td>${record.Date_Fin || "N/A"}</td>
                    <td class="action-buttons">
                        <button class="btn btn-sm btn-outline-primary" data-bs-toggle="modal" data-bs-target="#historyModal" data-action="edit" data-id="${
                          record.ID_Hist_Droit
                        }">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                        <button class="btn btn-sm btn-outline-danger" onclick="deleteHistory(${
                          record.ID_Hist_Droit
                        })">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </td>
                `;
    tbody.appendChild(row);
  });
}

// Save farm
async function saveFarm() {
  const id = document.getElementById("farm-id").value;
  const name = document.getElementById("farm-name").value;
  const commune = document.getElementById("farm-commune").value;
  const sau = parseFloat(document.getElementById("farm-sau").value);

  try {
    if (id) {
      // Update existing farm
      await apiCall("farms.php", {
        method: "PUT",
        body: JSON.stringify({
          ID_Exploitation: id,
          Nom_Exploitation: name,
          Commune: commune,
          SAU: sau,
        }),
      });
      showAlert("Farm updated successfully", "success");
    } else {
      // Add new farm
      await apiCall("farms.php", {
        method: "POST",
        body: JSON.stringify({
          Nom_Exploitation: name,
          Commune: commune,
          SAU: sau,
        }),
      });
      showAlert("Farm added successfully", "success");
    }

    // Close modal and refresh
    bootstrap.Modal.getInstance(document.getElementById("farmModal")).hide();
    await loadFarms();
    await updateDashboard();

    // If we're on reports page, refresh filters
    if (
      !document.getElementById("reports-section").classList.contains("d-none")
    ) {
      loadReportsFilters();
    }
  } catch (error) {
    console.error("Failed to save farm:", error);
    showAlert("Failed to save farm", "danger");
  }
}

// Save right
async function saveRight() {
  const id = document.getElementById("right-id").value;
  const type = document.getElementById("right-type").value;
  const unit = document.getElementById("right-unit").value;

  try {
    if (id) {
      // Update existing right
      await apiCall("rights.php", {
        method: "PUT",
        body: JSON.stringify({
          ID_Droit: id,
          Type_Droit: type,
          Unite: unit,
        }),
      });
      showAlert("Right updated successfully", "success");
    } else {
      // Add new right
      await apiCall("rights.php", {
        method: "POST",
        body: JSON.stringify({
          Type_Droit: type,
          Unite: unit,
        }),
      });
      showAlert("Right added successfully", "success");
    }

    // Close modal and refresh
    bootstrap.Modal.getInstance(document.getElementById("rightModal")).hide();
    await loadRights();
    await updateDashboard();

    // If we're on reports page, refresh filters
    if (
      !document.getElementById("reports-section").classList.contains("d-none")
    ) {
      loadReportsFilters();
    }
  } catch (error) {
    console.error("Failed to save right:", error);
    showAlert("Failed to save right", "danger");
  }
}

// Date validation function
function validateDates(startDate, endDate) {
  const start = new Date(startDate);
  const end = new Date(endDate);

  // If end date is provided, it must be after start date
  if (endDate && end <= start) {
    return {
      isValid: false,
      message: "End date must be after start date",
    };
  }

  // Start date cannot be in the past (optional business rule)
  const today = new Date();
  today.setHours(0, 0, 0, 0); // Reset time part for accurate date comparison

  if (start < today) {
    return {
      isValid: false,
      message: "Start date cannot be in the past",
    };
  }

  return {
    isValid: true,
    message: "Dates are valid",
  };
}

// Real-time date validation in the form
function setupDateValidation() {
  const startDateInput = document.getElementById("history-start-date");
  const endDateInput = document.getElementById("history-end-date");

  if (startDateInput && endDateInput) {
    // Validate when either date changes
    [startDateInput, endDateInput].forEach((input) => {
      input.addEventListener("change", function () {
        validateDateInputs();
      });
    });

    // Set minimum dates
    const today = new Date().toISOString().split("T")[0];
    startDateInput.min = today;
    endDateInput.min = today;
  }
}

function validateDateInputs() {
  const startDate = document.getElementById("history-start-date").value;
  const endDate = document.getElementById("history-end-date").value;
  const saveButton = document.getElementById("save-history");

  if (!startDate) {
    clearDateValidation();
    return;
  }

  const validation = validateDates(startDate, endDate);

  if (endDate && !validation.isValid) {
    // Show error state
    document.getElementById("history-end-date").classList.add("is-invalid");
    document.getElementById("history-end-date").classList.remove("is-valid");

    // Show error message
    let errorElement = document.getElementById("date-error-message");
    if (!errorElement) {
      errorElement = document.createElement("div");
      errorElement.id = "date-error-message";
      errorElement.className = "invalid-feedback d-block";
      document
        .getElementById("history-end-date")
        .parentNode.appendChild(errorElement);
    }
    errorElement.textContent = validation.message;

    // Disable save button
    saveButton.disabled = true;
  } else {
    // Show success state
    document.getElementById("history-end-date").classList.remove("is-invalid");
    if (endDate) {
      document.getElementById("history-end-date").classList.add("is-valid");
    }

    // Remove error message
    const errorElement = document.getElementById("date-error-message");
    if (errorElement) {
      errorElement.remove();
    }

    // Enable save button
    saveButton.disabled = false;
  }
}

function clearDateValidation() {
  const endDateInput = document.getElementById("history-end-date");
  const saveButton = document.getElementById("save-history");

  endDateInput.classList.remove("is-invalid", "is-valid");

  const errorElement = document.getElementById("date-error-message");
  if (errorElement) {
    errorElement.remove();
  }

  saveButton.disabled = false;
}

// Save history
async function saveHistory() {
  const id = document.getElementById("history-id").value;
  const farmId = parseInt(document.getElementById("history-farm").value);
  const rightId = parseInt(document.getElementById("history-right").value);
  const value = parseFloat(document.getElementById("history-value").value);
  const startDate = document.getElementById("history-start-date").value;
  const endDate = document.getElementById("history-end-date").value || null;

  // Validate dates
  const dateValidation = validateDates(startDate, endDate);
  if (!dateValidation.isValid) {
    showAlert(dateValidation.message, "danger");
    return;
  }

  try {
    if (id) {
      // Update existing history record
      await apiCall("history.php", {
        method: "PUT",
        body: JSON.stringify({
          ID_Hist_Droit: id,
          ID_Exploitation: farmId,
          ID_Droit: rightId,
          Valeur: value,
          Date_Debut: startDate,
          Date_Fin: endDate,
        }),
      });
      showAlert("History record updated successfully", "success");
    } else {
      // Add new history record
      await apiCall("history.php", {
        method: "POST",
        body: JSON.stringify({
          ID_Exploitation: farmId,
          ID_Droit: rightId,
          Valeur: value,
          Date_Debut: startDate,
          Date_Fin: endDate,
        }),
      });
      showAlert("History record added successfully", "success");
    }

    // Close modal and refresh
    bootstrap.Modal.getInstance(document.getElementById("historyModal")).hide();
    await loadHistory();
    await updateDashboard();
  } catch (error) {
    console.error("Failed to save history record:", error);
    showAlert("Failed to save history record", "danger");
  }
}

// Delete farm
async function deleteFarm(id) {
  if (
    confirm(
      "Are you sure you want to delete this farm? This will also delete all associated rights history."
    )
  ) {
    try {
      await apiCall("farms.php", {
        method: "DELETE",
        body: JSON.stringify({ id: id }),
      });

      showAlert("Farm deleted successfully", "success");
      await loadFarms();
      await loadHistory();
      await updateDashboard();

      // If we're on reports page, refresh filters
      if (
        !document.getElementById("reports-section").classList.contains("d-none")
      ) {
        loadReportsFilters();
      }
    } catch (error) {
      console.error("Failed to delete farm:", error);
      showAlert("Failed to delete farm", "danger");
    }
  }
}

// Delete right
async function deleteRight(id) {
  if (
    confirm(
      "Are you sure you want to delete this right? This will also delete all associated rights history."
    )
  ) {
    try {
      await apiCall("rights.php", {
        method: "DELETE",
        body: JSON.stringify({ id: id }),
      });

      showAlert("Right deleted successfully", "success");
      await loadRights();
      await loadHistory();
      await updateDashboard();

      // If we're on reports page, refresh filters
      if (
        !document.getElementById("reports-section").classList.contains("d-none")
      ) {
        loadReportsFilters();
      }
    } catch (error) {
      console.error("Failed to delete right:", error);
      showAlert("Failed to delete right", "danger");
    }
  }
}

// Delete history
async function deleteHistory(id) {
  if (confirm("Are you sure you want to delete this history record?")) {
    try {
      await apiCall("history.php", {
        method: "DELETE",
        body: JSON.stringify({ id: id }),
      });

      showAlert("History record deleted successfully", "success");
      await loadHistory();
      await updateDashboard();
    } catch (error) {
      console.error("Failed to delete history record:", error);
      showAlert("Failed to delete history record", "danger");
    }
  }
}

// Add pulse animation to stat cards on data update
function animateStatCards() {
  const statCards = document.querySelectorAll(".stat-card");
  statCards.forEach((card) => {
    card.classList.add("pulse");
    setTimeout(() => {
      card.classList.remove("pulse");
    }, 2000);
  });
}

// Add floating animation to sidebar
function addFloatingEffect() {
  const sidebar = document.querySelector(".sidebar");
  sidebar.classList.add("float");
}

// Add interactive chart hover effects
function enhanceChartInteractivity() {
  const charts = document.querySelectorAll("canvas");
  charts.forEach((chart) => {
    chart.style.transition = "transform 0.3s ease";
    chart.addEventListener("mouseenter", function () {
      this.style.transform = "scale(1.02)";
    });
    chart.addEventListener("mouseleave", function () {
      this.style.transform = "scale(1)";
    });
  });
}

// Add loading animation to buttons
function addButtonLoading() {
  document.querySelectorAll(".btn").forEach((button) => {
    button.addEventListener("click", function () {
      if (!this.classList.contains("btn-loading")) {
        const originalText = this.innerHTML;
        this.innerHTML =
          '<div class="spinner-border spinner-border-sm me-2" role="status"></div> Loading...';
        this.classList.add("btn-loading");

        // Reset after 2 seconds (or after your operation completes)
        setTimeout(() => {
          this.innerHTML = originalText;
          this.classList.remove("btn-loading");
        }, 2000);
      }
    });
  });
}

// Initialize all interactive features when DOM is loaded
document.addEventListener("DOMContentLoaded", function () {
  addFloatingEffect();
  enhanceChartInteractivity();
  addButtonLoading();

  // Call animateStatCards whenever you update dashboard data
  // Example: after updateDashboard() function
});

// Add this CSS for the button loading state
const buttonLoadingCSS = `
.btn-loading {
    pointer-events: none;
    opacity: 0.8;
}

.spinner-border {
    display: inline-block;
    width: 1rem;
    height: 1rem;
    vertical-align: text-bottom;
    border: 0.2em solid currentColor;
    border-right-color: transparent;
    border-radius: 50%;
    animation: spinner-border .75s linear infinite;
}

@keyframes spinner-border {
    to { transform: rotate(360deg); }
}
`;

// Inject the CSS
const style = document.createElement("style");
style.textContent = buttonLoadingCSS;
document.head.appendChild(style);
