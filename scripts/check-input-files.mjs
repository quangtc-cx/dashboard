import fs from "node:fs";
import path from "node:path";
import { validateImportedCsv } from "../src/utils/inputValidation.js";

const RAW_DIR = path.resolve("src/data/raw");

function readRawFile(fileName) {
  return fs.readFileSync(path.join(RAW_DIR, fileName), "utf8");
}

const checks = [
  {
    fileName: "demo - backlog.csv",
    headers: ["done_date", "id_ticket", "agent_id"],
    options: { allowPreamble: true },
  },
  {
    fileName: "sqllab_employee_sme_20260416T193504.csv",
    headers: ["employee_id", "employee_name"],
  },
  {
    fileName: "nhân sự C2C - DS_NV.csv",
    headers: ["ID NV", "Team"],
    options: { allowPreamble: true },
  },
  {
    fileName: "tmp_mapped_staff_monthly_from_demo2.csv",
    headers: ["month", "employee_id", "employee_name"],
  },
  {
    fileName: "tmp_mapped_client_mtd_from_cso.csv",
    headers: ["month", "employee_id", "client_id"],
  },
  {
    fileName: "BXH_Leader.csv",
    headers: ["Time", "id_leader", "name_leader"],
  },
  {
    fileName: "revenue_Leader.csv",
    headers: ["Nhom", "sl_NV", "MTD_revenue"],
  },
  {
    fileName: "compensation_eform_detail_sample.csv",
    headers: ["ngay_tao", "ma_phieu_eform", "trang_thai_phieu"],
  },
];

let hasError = false;

for (const check of checks) {
  try {
    const rawText = readRawFile(check.fileName);
    validateImportedCsv(check.fileName, rawText, check.headers, check.options);
    console.log(`[OK] ${check.fileName}`);
  } catch (error) {
    hasError = true;
    console.error(`[FAIL] ${error.message}`);
  }
}

if (hasError) {
  process.exit(1);
}

console.log("Input files look valid.");
