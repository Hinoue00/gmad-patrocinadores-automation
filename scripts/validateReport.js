#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function requireObject(value, label, errors) {
  if (!isObject(value)) {
    errors.push(`${label} deve ser um objeto.`);
    return false;
  }
  return true;
}

function requireArray(value, label, errors) {
  if (!Array.isArray(value)) {
    errors.push(`${label} deve ser uma lista.`);
    return false;
  }
  return true;
}

function requireString(value, label, errors) {
  if (typeof value !== "string" || value.length === 0) {
    errors.push(`${label} deve ser um texto preenchido.`);
  }
}

function requireNumber(value, label, errors) {
  if (typeof value !== "number" || Number.isNaN(value)) {
    errors.push(`${label} deve ser numérico.`);
  }
}

function validateReport(report) {
  const errors = [];

  requireString(report.report_id, "report_id", errors);
  requireString(report.generated_at, "generated_at", errors);
  requireString(report.version, "version", errors);

  if (requireObject(report.sponsor, "sponsor", errors)) {
    requireString(report.sponsor.slug, "sponsor.slug", errors);
    requireString(report.sponsor.name, "sponsor.name", errors);
    requireString(report.sponsor.privacy, "sponsor.privacy", errors);
    requireString(report.sponsor.drive_folder_url, "sponsor.drive_folder_url", errors);
  }

  if (requireObject(report.period, "period", errors)) {
    requireNumber(report.period.year, "period.year", errors);
    requireNumber(report.period.quarter, "period.quarter", errors);
    requireString(report.period.label, "period.label", errors);
    requireString(report.period.start_date, "period.start_date", errors);
    requireString(report.period.end_date, "period.end_date", errors);
  }

  if (requireObject(report.summary, "summary", errors)) {
    requireString(report.summary.title, "summary.title", errors);
    requireString(report.summary.subtitle, "summary.subtitle", errors);
    requireString(report.summary.executive_text, "summary.executive_text", errors);
    requireString(report.summary.status, "summary.status", errors);
  }

  if (requireObject(report.kpis, "kpis", errors)) {
    requireNumber(report.kpis.total_proofs, "kpis.total_proofs", errors);
    requireNumber(report.kpis.total_validated, "kpis.total_validated", errors);
    requireNumber(report.kpis.channels_count, "kpis.channels_count", errors);
    requireNumber(report.kpis.completion_percent, "kpis.completion_percent", errors);
  }

  if (requireArray(report.channels, "channels", errors)) {
    report.channels.forEach((channel, index) => {
      if (requireObject(channel, `channels[${index}]`, errors)) {
        requireString(channel.channel, `channels[${index}].channel`, errors);
        requireString(channel.label, `channels[${index}].label`, errors);
        requireString(channel.status, `channels[${index}].status`, errors);
        requireString(channel.status_label, `channels[${index}].status_label`, errors);
        requireNumber(channel.total_proofs, `channels[${index}].total_proofs`, errors);
        requireArray(channel.highlights, `channels[${index}].highlights`, errors);
        requireArray(channel.missing_items, `channels[${index}].missing_items`, errors);
      }
    });
  }

  if (requireArray(report.proofs, "proofs", errors)) {
    report.proofs.forEach((proof, index) => {
      if (requireObject(proof, `proofs[${index}]`, errors)) {
        requireString(proof.id_proof, `proofs[${index}].id_proof`, errors);
        requireString(proof.sponsor_slug, `proofs[${index}].sponsor_slug`, errors);
        requireString(proof.sponsor_name, `proofs[${index}].sponsor_name`, errors);
        requireString(proof.channel, `proofs[${index}].channel`, errors);
        requireString(proof.proof_type, `proofs[${index}].proof_type`, errors);
        requireString(proof.title, `proofs[${index}].title`, errors);
        requireString(proof.publication_date, `proofs[${index}].publication_date`, errors);
        requireString(proof.source_url, `proofs[${index}].source_url`, errors);
        requireString(proof.drive_url, `proofs[${index}].drive_url`, errors);
        requireString(proof.excerpt, `proofs[${index}].excerpt`, errors);
        requireString(proof.status, `proofs[${index}].status`, errors);
        requireString(proof.status_label, `proofs[${index}].status_label`, errors);
      }
    });
  }

  if (requireArray(report.monthly_status, "monthly_status", errors)) {
    report.monthly_status.forEach((month, index) => {
      if (requireObject(month, `monthly_status[${index}]`, errors)) {
        requireNumber(month.month, `monthly_status[${index}].month`, errors);
        requireString(month.label, `monthly_status[${index}].label`, errors);
        requireString(month.status, `monthly_status[${index}].status`, errors);
        requireString(month.status_label, `monthly_status[${index}].status_label`, errors);
        requireNumber(month.total_proofs, `monthly_status[${index}].total_proofs`, errors);
        requireNumber(month.expected_proofs, `monthly_status[${index}].expected_proofs`, errors);
      }
    });
  }

  if (requireArray(report.status_legend, "status_legend", errors)) {
    report.status_legend.forEach((item, index) => {
      if (requireObject(item, `status_legend[${index}]`, errors)) {
        requireString(item.status, `status_legend[${index}].status`, errors);
        requireString(item.label, `status_legend[${index}].label`, errors);
        requireString(item.description, `status_legend[${index}].description`, errors);
      }
    });
  }

  return errors;
}

function main() {
  const inputPath = process.argv[2];

  if (!inputPath) {
    console.error("Uso: node scripts/validateReport.js <arquivo-json>");
    process.exit(1);
  }

  const absolutePath = path.resolve(inputPath);
  const report = readJson(absolutePath);
  const errors = validateReport(report);

  if (errors.length > 0) {
    console.error("Relatório inválido:");
    errors.forEach((error) => console.error(`- ${error}`));
    process.exit(1);
  }

  console.log("Relatório válido.");
}

if (require.main === module) {
  main();
}

module.exports = {
  validateReport
};
