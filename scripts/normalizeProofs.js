#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

const CHANNEL_ALIASES = {
  portal: "portal_blog",
  "portal-blog": "portal_blog",
  "portal blog": "portal_blog",
  "portal/blog": "portal_blog",
  "portal tudo para moveis": "portal_blog",
  "portal tudo para móveis": "portal_blog",
  "portal tudo para moveis/blog": "portal_blog",
  blog: "portal_blog",
  instagram: "instagram",
  insta: "instagram",
  canva: "canva",
  clickup: "clickup",
  drive: "drive_manual",
  manual: "drive_manual"
};

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function slugify(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function getQuarter(month) {
  return Math.ceil(month / 3);
}

function normalizeChannel(value) {
  const key = String(value || "other").trim().toLowerCase();
  return CHANNEL_ALIASES[key] || key.replace(/-/g, "_") || "other";
}

function normalizeProof(input) {
  const publicationDate = input.publication_date || input.data_publicacao || input.date || "2026-01-01";
  const parsedDate = new Date(`${publicationDate}T00:00:00Z`);
  const month = Number(input.period && input.period.month) || parsedDate.getUTCMonth() + 1;
  const year = Number(input.period && input.period.year) || parsedDate.getUTCFullYear();
  const quarter = Number(input.period && input.period.quarter) || getQuarter(month);
  const sponsorName = input.sponsor_name || input.fornecedor || input.sponsor || "Duratex";
  const sponsorSlug = input.sponsor_slug || slugify(sponsorName);
  const channel = normalizeChannel(input.channel || input.canal);
  const proofType = input.proof_type || input.tipo_evidencia || "article";
  const title = input.title || input.titulo_conteudo || "Prova sem título";
  const idProof =
    input.id_proof ||
    input.id_evidencia ||
    `proof-${sponsorSlug}-${channel}-${publicationDate}-${slugify(title).slice(0, 32)}`;

  return {
    id_proof: idProof,
    sponsor_slug: sponsorSlug,
    sponsor_name: sponsorName,
    channel,
    proof_type: proofType,
    title,
    publication_date: publicationDate,
    collected_at: input.collected_at || input.data_coleta || new Date("2026-05-22T12:00:00.000Z").toISOString(),
    period: {
      year,
      quarter,
      month,
      label: input.period && input.period.label ? input.period.label : `${quarter}º Trimestre de ${year}`
    },
    source: {
      platform: (input.source && input.source.platform) || input.origem_coleta || "Mock",
      original_url: (input.source && input.source.original_url) || input.link_original || "",
      source_id: (input.source && input.source.source_id) || input.source_id || idProof
    },
    drive: {
      file_id: (input.drive && input.drive.file_id) || input.file_id || "",
      file_name:
        (input.drive && input.drive.file_name) ||
        input.file_name ||
        `${publicationDate}_${sponsorSlug}_${channel}_${proofType}_${slugify(title).slice(0, 48)}.html`,
      file_url: (input.drive && input.drive.file_url) || input.link_print_drive || input.file_url || "",
      folder_id: (input.drive && input.drive.folder_id) || input.folder_id || "",
      folder_path:
        (input.drive && input.drive.folder_path) ||
        input.pasta_drive ||
        `02 - Provas Organizadas/${sponsorName}/${channel}/${year}`,
      mime_type: (input.drive && input.drive.mime_type) || input.mime_type || "text/plain"
    },
    validation: {
      status: (input.validation && input.validation.status) || input.status_evidencia || "normalized",
      confidence: Number((input.validation && input.validation.confidence) || input.confidence || 0.8),
      found_terms:
        (input.validation && input.validation.found_terms) ||
        input.found_terms ||
        [sponsorName],
      duplicate_of:
        (input.validation && Object.prototype.hasOwnProperty.call(input.validation, "duplicate_of"))
          ? input.validation.duplicate_of
          : input.id_evidencia_principal || null,
      validated_by:
        (input.validation && Object.prototype.hasOwnProperty.call(input.validation, "validated_by"))
          ? input.validation.validated_by
          : input.validado_por || null,
      notes: (input.validation && input.validation.notes) || input.observacoes || ""
    },
    content: {
      excerpt:
        (input.content && input.content.excerpt) ||
        input.descricao_ia ||
        "Prova normalizada automaticamente a partir de dados mockados.",
      html_available:
        input.content && typeof input.content.html_available === "boolean"
          ? input.content.html_available
          : true,
      text_available:
        input.content && typeof input.content.text_available === "boolean"
          ? input.content.text_available
          : true,
      tags: (input.content && input.content.tags) || input.tags || [channel, sponsorSlug],
      metrics: (input.content && input.content.metrics) || input.metrics || {}
    }
  };
}

function normalizePayload(payload) {
  const items = Array.isArray(payload) ? payload : [payload];
  return items.map(normalizeProof);
}

function main() {
  const inputPath = process.argv[2];

  if (!inputPath) {
    console.error("Uso: node scripts/normalizeProofs.js <arquivo-json>");
    process.exit(1);
  }

  const absolutePath = path.resolve(inputPath);
  const normalized = normalizePayload(readJson(absolutePath));
  process.stdout.write(`${JSON.stringify(normalized, null, 2)}\n`);
}

if (require.main === module) {
  main();
}

module.exports = {
  normalizeProof,
  normalizePayload,
  slugify
};
