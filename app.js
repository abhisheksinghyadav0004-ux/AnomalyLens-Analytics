const missingPenaltyValue = document.getElementById("missingPenaltyValue");
const duplicatePenaltyValue = document.getElementById("duplicatePenaltyValue");
const outlierPenaltyValue = document.getElementById("outlierPenaltyValue");
const imbalancePenaltyValue = document.getElementById("imbalancePenaltyValue");
const finalScoreValue = document.getElementById("finalScoreValue");

const highIssueValue = document.getElementById("highIssueValue");
const mediumIssueValue = document.getElementById("mediumIssueValue");
const lowIssueValue = document.getElementById("lowIssueValue");
const totalIssueValue = document.getElementById("totalIssueValue");

const columnIntelList = document.getElementById("columnIntelList");
const chartColumnSelect = document.getElementById("chartColumnSelect");
const barChart = document.getElementById("barChart");
const chartSummary = document.getElementById("chartSummary");

let currentHeaders = [];
let currentRows = [];

const missingRateValue = document.getElementById("missingRateValue");
const duplicateRateValue = document.getElementById("duplicateRateValue");
const outlierRateValue = document.getElementById("outlierRateValue");
const imbalanceCountValue = document.getElementById("imbalanceCountValue");

const csvFile = document.getElementById("csvFile");
const fileName = document.getElementById("fileName");
const analyzeBtn = document.getElementById("analyzeBtn");

const rowCount = document.getElementById("rowCount");
const columnCount = document.getElementById("columnCount");
const healthScore = document.getElementById("healthScore");
const riskLevel = document.getElementById("riskLevel");

const summaryList = document.getElementById("summaryList");
const signalList = document.getElementById("signalList");
const anomalyList = document.getElementById("anomalyList");

const previewTable = document.getElementById("previewTable");
const copyReportBtn = document.getElementById("copyReportBtn");
const downloadReportBtn = document.getElementById("downloadReportBtn");
const clearBtn = document.getElementById("clearBtn");

let rawCsvText = "";
let analysisReport = null;

csvFile.addEventListener("change", function () {
  const file = csvFile.files[0];

  if (!file) {
    fileName.textContent = "No file selected";
    rawCsvText = "";
    return;
  }

  fileName.textContent = file.name;

  const reader = new FileReader();

  reader.onload = function (event) {
    rawCsvText = event.target.result;
  };

  reader.readAsText(file);
});

function parseCsv(text) {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line !== "");

  if (lines.length < 2) {
    throw new Error("CSV must contain headers and at least one data row.");
  }

  const headers = lines[0].split(",").map((header) => header.trim());

  const rows = lines.slice(1).map(function (line) {
    const values = line.split(",").map((value) => value.trim());
    const row = {};

    headers.forEach(function (header, index) {
      row[header] = values[index] || "";
    });

    return row;
  });

  return {
    headers,
    rows,
  };
}

function isNumeric(value) {
  return value !== "" && !isNaN(Number(value));
}

function getColumnValues(rows, column) {
  return rows.map((row) => row[column]);
}

function getDuplicateRows(rows) {
  const seen = {};
  let duplicates = 0;

  rows.forEach(function (row) {
    const key = JSON.stringify(row);

    if (seen[key]) {
      duplicates++;
    } else {
      seen[key] = true;
    }
  });

  return duplicates;
}

function getMissingCount(rows, headers) {
  let missing = 0;

  rows.forEach(function (row) {
    headers.forEach(function (header) {
      if (row[header] === "") {
        missing++;
      }
    });
  });

  return missing;
}

function isIdentifierColumn(header, rows) {
  const lowerHeader = header.toLowerCase();
  const values = getColumnValues(rows, header).filter((value) => value !== "");
  const uniqueValues = [...new Set(values)];

  if (values.length === 0) {
    return false;
  }

  const uniqueRate = uniqueValues.length / values.length;
  const numericCount = values.filter(isNumeric).length;
  const numericRate = numericCount / values.length;

  const nameLooksLikeId =
    lowerHeader.includes("id") ||
    lowerHeader.endsWith("code") ||
    lowerHeader.endsWith("no") ||
    lowerHeader.includes("number");

  if (nameLooksLikeId) {
    return true;
  }

  const sampleValue = values[0];
  const hasMixedLettersAndNumbers = /[a-zA-Z]/.test(sampleValue) && /\d/.test(sampleValue);

  return uniqueRate >= 0.95 && numericRate < 0.8 && hasMixedLettersAndNumbers;
}

function isContactColumn(header, rows) {
  const lowerHeader = header.toLowerCase();
  const values = getColumnValues(rows, header).filter((value) => value !== "");

  if (values.length === 0) {
    return false;
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const emailCount = values.filter((value) => emailPattern.test(value)).length;
  const emailRate = emailCount / values.length;

  return (
    lowerHeader.includes("email") ||
    lowerHeader.includes("phone") ||
    lowerHeader.includes("mobile") ||
    lowerHeader.includes("contact") ||
    emailRate >= 0.6
  );
}

function getNumericColumns(rows, headers) {
  return headers.filter(function (header) {
    if (isIdentifierColumn(header, rows)) {
      return false;
    }

    const values = getColumnValues(rows, header).filter((value) => value !== "");

    if (values.length === 0) {
      return false;
    }

    const numericCount = values.filter(isNumeric).length;
    return numericCount / values.length >= 0.8;
  });
}

function getTextColumns(rows, headers) {
  const numericColumns = getNumericColumns(rows, headers);

  return headers.filter(function (header) {
    return (
      !numericColumns.includes(header) &&
      !isIdentifierColumn(header, rows) &&
      !isContactColumn(header, rows)
    );
  });
}

function findOutliers(rows, numericColumns) {
  const anomalies = [];

  numericColumns.forEach(function (column) {
    const numbers = getColumnValues(rows, column)
      .filter(isNumeric)
      .map(Number);

    if (numbers.length < 4) {
      return;
    }

    const sorted = [...numbers].sort((a, b) => a - b);
    const q1 = sorted[Math.floor(sorted.length * 0.25)];
    const q3 = sorted[Math.floor(sorted.length * 0.75)];
    const iqr = q3 - q1;

    const lowerLimit = q1 - 1.5 * iqr;
    const upperLimit = q3 + 1.5 * iqr;

    const outliers = numbers.filter((num) => num < lowerLimit || num > upperLimit);

    if (outliers.length > 0) {
      anomalies.push({
        severity: "high",
        title: "Numeric Outliers Detected",
        message:
          column +
          " contains " +
          outliers.length +
          " unusual value(s). These values are far from the normal range.",
        recommendation: "Review extreme values in " + column + " before making decisions.",
        outlierCount: outliers.length,
      });
    }
  });

  return anomalies;
}

function findCategoryImbalance(rows, textColumns) {
  const anomalies = [];

  textColumns.forEach(function (column) {
    const values = getColumnValues(rows, column).filter((value) => value !== "");

    if (values.length < 5) {
      return;
    }

    const counts = {};

    values.forEach(function (value) {
      counts[value] = (counts[value] || 0) + 1;
    });

    const topCategory = Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0];
    const topShare = counts[topCategory] / values.length;

    if (topShare >= 0.7) {
      anomalies.push({
        severity: "medium",
        title: "Category Imbalance",
        message:
          column +
          " is highly dominated by '" +
          topCategory +
          "' with " +
          Math.round(topShare * 100) +
          "% of records.",
        recommendation: "Check whether the dataset is biased or filtered toward one category.",
      });
    }
  });

  return anomalies;
}

function analyzeData(headers, rows) {
  const totalCells = headers.length * rows.length;
  const missingCount = getMissingCount(rows, headers);
  const duplicateRows = getDuplicateRows(rows);
  const numericColumns = getNumericColumns(rows, headers);
  const textColumns = getTextColumns(rows, headers);
  const identifierColumns = headers.filter(function (header) {
  return isIdentifierColumn(header, rows);
  
});

const contactColumns = headers.filter(function (header) {
  return isContactColumn(header, rows);
});


  const anomalies = [];

  if (missingCount > 0) {
    anomalies.push({
      severity: missingCount / totalCells > 0.1 ? "high" : "medium",
      title: "Missing Values Found",
      message:
        missingCount +
        " empty value(s) found across the dataset. Missing data can reduce analysis accuracy.",
      recommendation: "Fill, remove, or investigate missing values before final analysis.",
    });
  }

  if (duplicateRows > 0) {
    anomalies.push({
      severity: duplicateRows / rows.length > 0.1 ? "high" : "medium",
      title: "Duplicate Rows Found",
      message:
        duplicateRows +
        " duplicate row(s) detected. Duplicate records may inflate totals and distort insights.",
      recommendation: "Remove duplicate records before reporting final numbers.",
    });
  }

  anomalies.push(...findOutliers(rows, numericColumns));
  anomalies.push(...findCategoryImbalance(rows, textColumns));
  if (contactColumns.length > 0) {
  anomalies.push({
    severity: "medium",
    title: "Contact / PII Columns Detected",
    message:
      "The dataset contains contact or personal identifier columns: " +
      contactColumns.join(", ") +
      ". These fields may need privacy protection.",
    recommendation:
      "Mask, remove, or secure contact fields before sharing or publishing the dataset.",
  });
}

  if (anomalies.length === 0) {
    anomalies.push({
      severity: "low",
      title: "No Major Anomalies Found",
      message: "The dataset looks clean based on current checks.",
      recommendation: "Continue with deeper analysis and visualization.",
    });
  }

  const missingRate = totalCells > 0 ? missingCount / totalCells : 0;
  const duplicateRate = rows.length > 0 ? duplicateRows / rows.length : 0;

  let outlierCount = 0;
  let imbalanceCount = 0;

  anomalies.forEach(function (item) {
    if (item.title === "Numeric Outliers Detected") {
      outlierCount += item.outlierCount || 0;
    }

    if (item.title === "Category Imbalance") {
      imbalanceCount++;
    }
  });

  const outlierRate = rows.length > 0 ? outlierCount / rows.length : 0;

  const missingPenalty = Math.round(missingRate * 100);
const duplicatePenalty = Math.round(duplicateRate * 100);
const outlierPenalty = Math.round(outlierRate * 100);
const imbalancePenalty = imbalanceCount * 8;

let score = 100;

score -= missingPenalty;
score -= duplicatePenalty;
score -= outlierPenalty;
score -= imbalancePenalty;

  if (score < 0) {
    score = 0;
  }

  let risk = "Low Risk";

  if (score < 60) {
    risk = "High Risk";
  } else if (score < 85) {
    risk = "Medium Risk";
  }

  const signals = [
    {
      label: "Missing Values",
      value: missingCount,
      note: "Empty cells detected in dataset.",
    },
    {
      label: "Duplicate Rows",
      value: duplicateRows,
      note: "Repeated records found.",
    },
    {
      label: "Numeric Columns",
      value: numericColumns.length,
      note: "Columns suitable for numeric analysis.",
    },
    {
      label: "Text Columns",
      value: textColumns.length,
      note: "Columns suitable for category analysis.",
    },

    {
  label: "Identifier Columns",
  value: identifierColumns.length,
  note: "ID/code-like columns excluded from numeric anomaly checks.",  
},

{
  label: "Contact / PII Columns",
  value: contactColumns.length,
  note: "Email, phone, mobile, or contact-like fields detected.",
},
  ];

  const rates = {
    missingRate: Math.round(missingRate * 100),
    duplicateRate: Math.round(duplicateRate * 100),
    outlierRate: Math.round(outlierRate * 100),
    imbalanceCount,
    
  };
  const priority = {
  high: anomalies.filter((item) => item.severity === "high").length,
  medium: anomalies.filter((item) => item.severity === "medium").length,
  low: anomalies.filter((item) => item.severity === "low").length,
  total: anomalies.length,
};

const scoreDetails = {
  base: 100,
  missingPenalty,
  duplicatePenalty,
  outlierPenalty,
  imbalancePenalty,
  finalScore: score,
};

  return {
    rows: rows.length,
    columns: headers.length,
    score,
    risk,
    missingCount,
    duplicateRows,
    numericColumns,
    textColumns,
    identifierColumns,
    contactColumns,
    signals,
    anomalies,
    rates,
    priority,
    scoreDetails,
  };
}

function renderSummary(report) {
  summaryList.innerHTML = "";

  const items = [
    ["Rows", report.rows],
    ["Columns", report.columns],
    ["Missing Values", report.missingCount],
    ["Duplicate Rows", report.duplicateRows],
    ["Numeric Columns", report.numericColumns.join(", ") || "None"],
    ["Text Columns", report.textColumns.join(", ") || "None"],
    ["Identifier Columns", report.identifierColumns.join(", ") || "None"],
    ["Contact / PII Columns", report.contactColumns.join(", ") || "None"],
  ];

  items.forEach(function ([label, value]) {
    const div = document.createElement("div");
    div.className = "summary-item";

    div.innerHTML = `
      <strong>${label}</strong>
      <p>${value}</p>
    `;

    summaryList.appendChild(div);
  });
}

function renderSignals(signals) {
  signalList.innerHTML = "";

  signals.forEach(function (signal) {
    const div = document.createElement("div");
    div.className = "signal-item";

    div.innerHTML = `
      <strong>${signal.label}: ${signal.value}</strong>
      <p>${signal.note}</p>
    `;

    signalList.appendChild(div);
  });
}

function renderAnomalies(anomalies) {
  anomalyList.innerHTML = "";

  anomalies.forEach(function (anomaly) {
    const div = document.createElement("div");
    div.className = "anomaly-item";

    div.innerHTML = `
      <span class="severity ${anomaly.severity}">${anomaly.severity.toUpperCase()}</span>
      <strong>${anomaly.title}</strong>
      <p>${anomaly.message}</p>
      <p><strong>Recommended Action:</strong> ${anomaly.recommendation}</p>
    `;

    anomalyList.appendChild(div);
  });
}

function getColumnProfiles(headers, rows, numericColumns) {
  
  return headers.map(function (header) {
    const values = getColumnValues(rows, header);
    const nonEmptyValues = values.filter((value) => value !== "");
    const missing = values.length - nonEmptyValues.length;
    const uniqueValues = [...new Set(nonEmptyValues)];

    const isNumericColumn = numericColumns.includes(header);
    const isIdColumn = isIdentifierColumn(header, rows);
    const isPiiColumn = isContactColumn(header, rows);

    const profile = {
      name: header,
      type: isPiiColumn
  ? "Contact / PII"
  : isIdColumn
  ? "Identifier"
  : isNumericColumn
  ? "Numeric"
  : "Categorical",
      missing,
      unique: uniqueValues.length,
      total: values.length,
      min: "--",
      max: "--",
      average: "--",
    };

    if (isNumericColumn && !isIdColumn && !isPiiColumn) {
      const numbers = nonEmptyValues.filter(isNumeric).map(Number);

      if (numbers.length > 0) {
        const total = numbers.reduce((sum, num) => sum + num, 0);

        profile.min = Math.min(...numbers);
        profile.max = Math.max(...numbers);
        profile.average = Math.round(total / numbers.length);
      }
    }

    return profile;
  });
}

function renderColumnIntelligence(profiles) {
  columnIntelList.innerHTML = "";

  profiles.forEach(function (profile) {
    const div = document.createElement("div");
    div.className = "column-card";

    div.innerHTML = `
      <div class="column-card-head">
        <h4>${profile.name}</h4>
        <span>${profile.type}</span>
      </div>

      <div class="column-stats">
        <p><strong>Missing:</strong> ${profile.missing}</p>
        <p><strong>Unique:</strong> ${profile.unique}</p>
        <p><strong>Min:</strong> ${profile.min}</p>
        <p><strong>Max:</strong> ${profile.max}</p>
        <p><strong>Average:</strong> ${profile.average}</p>
      </div>
    `;

    columnIntelList.appendChild(div);
  });
}

function setupChartSelector(headers) {
  chartColumnSelect.innerHTML = `<option value="">Select column</option>`;

  headers.forEach(function (header) {
    const option = document.createElement("option");
    option.value = header;
    option.textContent = header;
    chartColumnSelect.appendChild(option);
  });
}

function renderColumnChart(column) {
  barChart.innerHTML = "";

  if (!column) {
    chartSummary.textContent = "Select a column to generate chart.";
    barChart.innerHTML = `<p class="empty-text">No column selected.</p>`;
    return;
  }

  const values = getColumnValues(currentRows, column).filter((value) => value !== "");
  const numericValues = values.filter(isNumeric);

  if (values.length === 0) {
    chartSummary.textContent = "This column has no usable values.";
    barChart.innerHTML = `<p class="empty-text">No data available.</p>`;
    return;
  }

  if (numericValues.length / values.length >= 0.8) {
    renderNumericChart(column, numericValues.map(Number));
  } else {
    renderCategoryChart(column, values);
  }
}

function renderNumericChart(column, numbers) {
  const min = Math.min(...numbers);
  const max = Math.max(...numbers);
  const total = numbers.reduce((sum, num) => sum + num, 0);
  const average = Math.round(total / numbers.length);

  chartSummary.textContent =
    column +
    " numeric summary: Min " +
    min +
    ", Max " +
    max +
    ", Average " +
    average +
    ".";

  const chartData = [
    { label: "Min", value: min },
    { label: "Average", value: average },
    { label: "Max", value: max },
  ];

  const highest = Math.max(...chartData.map((item) => item.value));

  chartData.forEach(function (item) {
    const width = highest > 0 ? Math.max((item.value / highest) * 100, 4) : 4;

    const div = document.createElement("div");
    div.className = "chart-row";

    div.innerHTML = `
      <span>${item.label}</span>
      <div class="chart-track">
        <div class="chart-fill" style="width: ${width}%"></div>
      </div>
      <strong>${item.value}</strong>
    `;

    barChart.appendChild(div);
  });
}

function renderCategoryChart(column, values) {
  const counts = {};

  values.forEach(function (value) {
    counts[value] = (counts[value] || 0) + 1;
  });

  const chartData = Object.keys(counts)
    .map(function (key) {
      return {
        label: key,
        value: counts[key],
      };
    })
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);

  chartSummary.textContent =
    column + " category distribution showing top " + chartData.length + " value(s).";

  const highest = Math.max(...chartData.map((item) => item.value));

  chartData.forEach(function (item) {
    const width = highest > 0 ? Math.max((item.value / highest) * 100, 4) : 4;

    const div = document.createElement("div");
    div.className = "chart-row";

    div.innerHTML = `
      <span>${item.label}</span>
      <div class="chart-track">
        <div class="chart-fill" style="width: ${width}%"></div>
      </div>
      <strong>${item.value}</strong>
    `;

    barChart.appendChild(div);
  });
}

function renderPreview(headers, rows) {
  const previewRows = rows;

  previewTable.querySelector("thead").innerHTML = `
    <tr>
      ${headers.map((header) => `<th>${header}</th>`).join("")}
    </tr>
  `;

  previewTable.querySelector("tbody").innerHTML = previewRows
    .map(function (row) {
      return `
        <tr>
          ${headers.map((header) => `<td>${row[header]}</td>`).join("")}
        </tr>
      `;
    })
    .join("");
}

function createReportText() {
  if (!analysisReport) {
    return "";
  }

  return `
AnomalyLens Analytics Report

Rows: ${analysisReport.rows}
Columns: ${analysisReport.columns}
Health Score: ${analysisReport.score}/100
Risk Level: ${analysisReport.risk}
Missing Values: ${analysisReport.missingCount}
Duplicate Rows: ${analysisReport.duplicateRows}

Data Quality Rates:
Missing Rate: ${analysisReport.rates.missingRate}%
Duplicate Rate: ${analysisReport.rates.duplicateRate}%
Outlier Rate: ${analysisReport.rates.outlierRate}%
Imbalance Count: ${analysisReport.rates.imbalanceCount}

Anomaly Priority:
High Issues: ${analysisReport.priority.high}
Medium Issues: ${analysisReport.priority.medium}
Low Issues: ${analysisReport.priority.low}
Total Anomalies: ${analysisReport.priority.total}

Health Score Explanation:
Base Score: ${analysisReport.scoreDetails.base}
Missing Penalty: -${analysisReport.scoreDetails.missingPenalty}
Duplicate Penalty: -${analysisReport.scoreDetails.duplicatePenalty}
Outlier Penalty: -${analysisReport.scoreDetails.outlierPenalty}
Imbalance Penalty: -${analysisReport.scoreDetails.imbalancePenalty}
Final Score: ${analysisReport.scoreDetails.finalScore}/100

Numeric Columns:
${analysisReport.numericColumns.join(", ") || "None"}

Text Columns:
${analysisReport.textColumns.join(", ") || "None"}

Identifier Columns:
${analysisReport.identifierColumns.join(", ") || "None"}

Contact / PII Columns:
${analysisReport.contactColumns.join(", ") || "None"}
 
Anomalies:
${analysisReport.anomalies
  .map(function (item) {
    return "- [" + item.severity.toUpperCase() + "] " + item.title + ": " + item.message;
  })
  .join("\n")}
`;
}

function clearDashboard() {
  rawCsvText = "";
  analysisReport = null;
  csvFile.value = "";
  fileName.textContent = "No file selected";

  currentHeaders = [];
  currentRows = [];

  rowCount.textContent = "0";
  columnCount.textContent = "0";
  healthScore.textContent = "--";
  riskLevel.textContent = "Not Analyzed";

  missingRateValue.textContent = "0%";
  duplicateRateValue.textContent = "0%";
  outlierRateValue.textContent = "0%";
  imbalanceCountValue.textContent = "0";

highIssueValue.textContent = "0";
mediumIssueValue.textContent = "0";
lowIssueValue.textContent = "0";
totalIssueValue.textContent = "0";

  summaryList.innerHTML = `<p class="empty-text">Upload a CSV file to view dataset summary.</p>`;
  signalList.innerHTML = `<p class="empty-text">No quality signals generated yet.</p>`;
  anomalyList.innerHTML = `<p class="empty-text">No anomalies detected yet.</p>`;

  columnIntelList.innerHTML = `<p class="empty-text">Upload and analyze a CSV file to view column intelligence.</p>`;
  chartColumnSelect.innerHTML = `<option value="">Select column</option>`;
  chartSummary.textContent = "No chart generated yet.";
  barChart.innerHTML = `<p class="empty-text">Analyze a dataset to generate chart.</p>`;

  previewTable.querySelector("thead").innerHTML = "";
  previewTable.querySelector("tbody").innerHTML = `
    <tr>
      <td>Upload a CSV file to preview data.</td>
    </tr>
  `;
}

analyzeBtn.addEventListener("click", function () {
  if (!rawCsvText) {
    alert("Please select a CSV file first.");
    return;
  }

  try {
    const parsed = parseCsv(rawCsvText);
    const report = analyzeData(parsed.headers, parsed.rows);

    analysisReport = report;

    rowCount.textContent = report.rows;
    columnCount.textContent = report.columns;
    healthScore.textContent = report.score + "/100";
    riskLevel.textContent = report.risk;

    missingRateValue.textContent = report.rates.missingRate + "%";
    duplicateRateValue.textContent = report.rates.duplicateRate + "%";
    outlierRateValue.textContent = report.rates.outlierRate + "%";
    imbalanceCountValue.textContent = report.rates.imbalanceCount;

    highIssueValue.textContent = report.priority.high;
mediumIssueValue.textContent = report.priority.medium;
lowIssueValue.textContent = report.priority.low;
totalIssueValue.textContent = report.priority.total;

missingPenaltyValue.textContent = "-" + report.scoreDetails.missingPenalty;
duplicatePenaltyValue.textContent = "-" + report.scoreDetails.duplicatePenalty;
outlierPenaltyValue.textContent = "-" + report.scoreDetails.outlierPenalty;
imbalancePenaltyValue.textContent = "-" + report.scoreDetails.imbalancePenalty;
finalScoreValue.textContent = report.scoreDetails.finalScore + "/100";

    currentHeaders = parsed.headers;
    currentRows = parsed.rows;

    const columnProfiles = getColumnProfiles(
      parsed.headers,
      parsed.rows,
      report.numericColumns
    );

    renderSummary(report);
    renderSignals(report.signals);
    renderAnomalies(report.anomalies);
    renderColumnIntelligence(columnProfiles);
    setupChartSelector(parsed.headers);
    renderPreview(parsed.headers, parsed.rows);

    chartSummary.textContent = "Select a column to generate visual analysis.";
    barChart.innerHTML = `<p class="empty-text">Select a column to view chart.</p>`;
  } catch (error) {
    alert(error.message);
  }
});

copyReportBtn.addEventListener("click", async function () {
  if (!analysisReport) {
    alert("Please analyze a dataset first.");
    return;
  }

  await navigator.clipboard.writeText(createReportText());

  copyReportBtn.textContent = "Copied!";
  setTimeout(function () {
    copyReportBtn.textContent = "Copy Report";
  }, 1200);
});

downloadReportBtn.addEventListener("click", function () {
  if (!analysisReport) {
    alert("Please analyze a dataset first.");
    return;
  }

  const reportText = createReportText();
  const blob = new Blob([reportText], { type: "text/plain" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "anomalylens-report.txt";
  a.click();

  URL.revokeObjectURL(url);
});

clearBtn.addEventListener("click", function () {
  clearDashboard();
});

chartColumnSelect.addEventListener("change", function () {
  renderColumnChart(chartColumnSelect.value);
});

chartColumnSelect.addEventListener("change", function () {
  renderColumnChart(chartColumnSelect.value);
});