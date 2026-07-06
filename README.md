# AnomalyLens Analytics

AnomalyLens Analytics is a CSV data quality and anomaly detection dashboard designed to help users identify hidden issues inside raw datasets before performing analysis or making decisions. It focuses on data quality, anomaly detection, column intelligence, risk scoring, and actionable recommendations.

This project is built for data analyst portfolio use, students, beginners, and anyone who wants to understand how raw CSV data can be audited before deeper analysis.

Unlike a normal dashboard that only displays charts, AnomalyLens Analytics works like a data investigation tool. It checks the dataset for missing values, duplicate rows, numeric outliers, category imbalance, identifier columns, Contact/PII fields, and overall data quality risks.

---

## Project Objective

The main goal of this project is to build a practical data analysis tool that helps answer an important question:

> Is this dataset clean, reliable, and safe enough for analysis?

Before creating charts or business reports, a data analyst must understand whether the dataset has quality issues. Missing values, duplicate records, extreme outliers, biased categories, and sensitive personal information can affect the accuracy and reliability of insights.

AnomalyLens Analytics helps detect these issues automatically and presents the findings in a clean dashboard.

---

## Key Features

- CSV file upload
- Data preview table
- Inner table scrolling for large datasets
- Total rows and columns
- Data health score
- Risk level classification
- Data quality rates
- Missing value detection
- Duplicate row detection
- Numeric outlier detection
- Category imbalance detection
- Identifier column detection
- Contact / PII field detection
- Column Intelligence Panel
- Visual Data Lens charts
- Anomaly Priority Summary
- Health Score Explanation
- Anomaly report with severity tags
- Recommended actions for each issue
- Copy report option
- Download report option
- Clear dashboard option
- Unique data analyst workbench-style UI

---

## Tech Stack

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | Dashboard design and responsive layout |
| JavaScript | CSV parsing, data analysis, anomaly detection, and rendering |
| Browser FileReader API | Reading CSV files in the browser |
| DOM Manipulation | Dynamic UI updates |
| Blob API | Downloading report as text file |
| Clipboard API | Copying report content |

---

## How It Works

1. User uploads a CSV file.
2. The browser reads the file using JavaScript.
3. The CSV data is parsed into headers and rows.
4. The app analyzes the dataset.
5. It calculates total rows, columns, missing values, duplicates, numeric columns, text columns, identifier columns, and Contact/PII columns.
6. It detects anomalies such as outliers and category imbalance.
7. It calculates a data health score.
8. It shows risk level and data quality rates.
9. It generates column-level intelligence.
10. It creates simple visual charts for selected columns.
11. It shows recommendations for detected issues.
12. User can copy or download the analysis report.

---

## Data Quality Checks

### 1. Missing Value Detection

The tool scans every cell in the dataset and counts empty values.

Missing values can affect:

- Accuracy of analysis
- Aggregations
- Machine learning models
- Business decisions
- Reporting quality

If missing values are found, the app adds a warning and recommends filling, removing, or investigating them.

---

### 2. Duplicate Row Detection

The tool compares rows and checks whether duplicate records exist.

Duplicate rows can cause:

- Inflated totals
- Incorrect averages
- Misleading trends
- Repeated transactions
- Biased reporting

If duplicates are detected, the app recommends removing or reviewing duplicate records before final reporting.

---

### 3. Numeric Outlier Detection

The tool identifies unusual numeric values using an IQR-based approach.

Outliers can indicate:

- Data entry errors
- Fraud-like behavior
- Exceptional business events
- Incorrect units
- Unusual transactions

Example:

```text
Sales column contains 1 unusual value.
Profit column contains 1 unusual value.
Quantity column contains 3 unusual values.

** This helps analysts quickly identify extreme values that may require investigation ** 
------------------------------------------------------------------------------------------------------------------------------

4. Category Imbalance Detection

1) The tool checks whether one category dominates a column.
Example:
     Region is highly dominated by North with 85% of records.

2) Category imbalance can indicate:
       1) Biased data
       2) Filtered dataset
       3) Limited sample diversity
       4) Business concentration
       5) Data collection issue

** This is useful before building charts, reports, or predictive models **
------------------------------------------------------------------------------------------------------------------------------

5. Identifier Column Detection

        The tool detects ID-like columns such as:
              1) OrderID
              2) CustomerID
              3) ProductCode
              4) InvoiceNumber

** Identifier columns are excluded from numeric anomaly checks because they are not meaningful for statistical analysis.**

For example, OrderID may contain numbers, but it should not be treated like a normal numeric metric.
--------------------------------------------------------------------------------------------------------------------------------

6. Contact / PII Detection

      The tool detects contact or personal identifier columns such as:
                1) Email
                2) Phone
                3) Mobile
                4) Contact
                5) CustomerEmail
** This is important because datasets may contain sensitive information.
 If Contact/PII columns are detected, the app shows a warning and recommends masking, removing, or securing sensitive fields before     sharing or publishing the dataset.**

-----------------------------------------------------------------------------------------------------------------------------------

Data Health Score
     AnomalyLens Analytics calculates a data health score out of 100.
        The score starts from:
             Base Score: 100

Then penalties are applied based on real dataset quality rates:

     1) Missing Penalty
     2) Duplicate Penalty
     3) Outlier Penalty
     4) Imbalance Penalty

Example :
   1) Base Score: 100
   2) Missing Penalty: -2
   3) Duplicate Penalty: -5
   4) Outlier Penalty: -24
   5) Imbalance Penalty: -8
   6) Final Score: 61/100

*This makes the score explainable and transparent*

---------------------------------------------------------------------------------------------------------------------------------

Risk Level

The app classifies the dataset risk level based on the final health score.
Health Score	Risk Level
85 - 100	Low Risk
60 - 84	Medium Risk
Below 60	High Risk

** This helps users quickly understand whether the dataset is ready for analysis or needs cleaning.**

---------------------------------------------------------------------------------------------------------------------------------

Data Quality Rates

The dashboard displays important quality percentages:

     1) Missing Rate
     2) Duplicate Rate
     3) Outlier Rate
     4) Imbalance Count
Example:

     1) Missing Rate: 2%
     2) Duplicate Rate: 5%
     3) Outlier Rate: 24%
     4) Imbalance Count: 1

** These rates help users understand the scale of data quality issues.**
----------------------------------------------------------------------------------------------------------------------------------

Anomaly Priority Summary

      The dashboard summarizes anomalies by severity:
              1) High Issues
              2) Medium Issues
              3) Low Issues
              4) Total Anomalies

** This makes the report easier to scan and helps users focus on the most important problems first.**

-------------------------------------------------------------------------------------------------------------------------------------

Column Intelligence Panel
The Column Intelligence Panel profiles every column in the dataset.
For each column, it shows:
Column name
Detected type
Missing values
Unique values
Minimum value
Maximum value
Average value
Column types include:
Numeric
Categorical
Identifier
Contact / PII

** This feature helps analysts understand the structure and quality of each column.**

-------------------------------------------------------------------------------------------------------------------------------------

Visual Data Lens

The Visual Data Lens allows users to select a column and generate a quick chart.

1) For numeric columns, it shows:
       Minimum
       Average
       Maximum

2) For categorical columns, it shows:
      Top categories
      Category distribution

**This gives users a quick visual understanding of the dataset without using external tools.**

----------------------------------------------------------------------------------------------------------------------------------

Anomaly Report

    The Anomaly Report lists all detected issues with:
            1) Severity tag
            2) Issue title
            3) Explanation
            4) Recommended action
Example:
HIGH - Numeric Outliers Detected
Sales contains 1 unusual value. These values are far from the normal range.
Recommended Action: Review extreme values in Sales before making decisions.

**This makes the dashboard useful not only for detection but also for decision-making**

--------------------------------------------------------------------------------------------------------------------------------------

Report Options

   The project supports:
        1) Copy Report
        2) Download Report
        3) Clear Dashboard
The downloaded report includes:
1) Rows
2) Columns
3) Health score
4) Risk level
5) Missing values
6) Duplicate rows
7) Data quality rates
8) Anomaly priority
9) Health score explanation
10) Numeric columns
11) Text columns
12) Identifier columns
13) Contact/PII columns
14) Detected anomalies

----------------------------------------------------------------------------------------------------------------------------------------

Sample Dataset

    The project can be tested with a sample sales dataset containing:

         1) Missing values
         2) Duplicate rows
         3) Outliers
         4) Category imbalance
         5) Contact/PII field
         6) Example columns:
         7) OrderID
         8) Product
         9) Region
        10) Sales
        11) Profit
        12) Quantity
        13) CustomerEmail

-------------------------------------------------------------------------------------------------------------------------------------

How To Run Locally

     This project does not require a backend server.
        Option 1: Open Directly
        Open index.html in your browser.

        Option 2: Use Live Server

        If using VS Code:

        Open the project folder.
        Open index.html.
        Right-click.
        Select Open with Live Server.

-----------------------------------------------------------------------------------------------------------------------------------------

Project Structure

      AnomalyLens-Analytics/
│
├── index.html
├── styles.css
├── app.js
├── sample-sales-data.csv
│
└── screenshots/
    ├── dashboard.png
    ├── quality-rates.png
    ├── column-intelligence.png
    ├── visual-data-lens.png
    ├── anomaly-report.png
    └── data-preview.png
_________________________________________________________________________________________________________________________________________

Use Cases

AnomalyLens Analytics can be used for:

1) Data quality checking
2) CSV auditing
3) Data analyst portfolio project
4) Business dataset review
5) Student project
6) Pre-analysis data validation
7) Finding suspicious values
8) Detecting duplicate records
9) Identifying missing data
10) Understanding column-level data structure

----------------------------------------------------------------------------------------------------------------------------------------

Why This Project Is Unique

       Most beginner data analyst projects focus only on charts and dashboards.

          AnomalyLens Analytics is different because it focuses on:
             1) Data reliability
             2) Data quality
             3) Hidden issues
             4) Anomaly detection
             5) Column profiling
             6) Explainable health scoring
             7) Sensitive field detection
             8) Actionable recommendations
             9) This makes it closer to a real data preparation and audit tool.

---------------------------------------------------------------------------------------------------------------------------------------

Future Scope

    Possible future improvements:

          1) Advanced CSV parser for quoted commas 
          2) Excel file support
          3) Date column detection
          4) Time series spike/drop detection
          5) Export report as PDF
          6) Chart image export
          7) Data cleaning suggestions
          8) One-click duplicate removal preview
          9) Missing value treatment suggestions
         10) Machine learning based anomaly detection
         11) Dashboard deployment 
         12) Dataset comparison mode
         13) Data quality trend tracking

----------------------------------------------------------------------------------------------------------------------------------------

Limitations

      AnomalyLens Analytics is a frontend-only project and uses rule-based logic.

        It does not currently support:

              1) Large enterprise-scale datasets
              2) Excel file parsing
              3) Advanced statistical modeling
              4) Machine learning anomaly detection
              5) Database connections
              6) Cloud storage integration

-------------------------------------------------------------------------------------------------------------------

Repository Link:

https://github.com/abhisheksinghyadav0004-ux/AnomalyLens-Analytics

**However, it is useful for learning, portfolio demonstration, and small-to-medium CSV dataset analysis.**
----------------------------------------------------------------------------------------------------------------------

Conclusion
AnomalyLens Analytics is a practical and unique data analyst project that helps users inspect CSV datasets before analysis. It detects hidden data quality issues, identifies anomalies, explains health score calculation, profiles columns, visualizes data distributions, and provides recommendations.
This project demonstrates skills in JavaScript, data analysis logic, frontend dashboard design, CSV processing, anomaly detection, and data quality reporting.
-------------------------------------------------------------------------------------------------------------------------------------
Author
Developed by Abhishek Yadav
__________________________________
