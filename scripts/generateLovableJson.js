#!/usr/bin/env node

const fs = require("fs");
const path = require("path");
const { normalizePayload, slugify } = require("./normalizeProofs");

const CHANNELS = [
  { channel: "portal_blog", label: "Portal Tudo Para Moveis", phase: "ativo" },
  { channel: "instagram", label: "Instagram", phase: "futuro" },
  { channel: "canva", label: "Canva", phase: "futuro" },
  { channel: "clickup", label: "ClickUp", phase: "futuro" }
];

const STATUS_LABELS = {
  complete: "Comprovado",
  partial: "Parcial",
  pending: "Em haver",
  not_configured: "Em haver"
};

const STATUS_LEGEND = [
  {
    status: "complete",
    label: STATUS_LABELS.complete,
    description: "Entrega/prova encontrada e validada para o periodo."
  },
  {
    status: "partial",
    label: STATUS_LABELS.partial,
    description: "Existe evidencia, mas ainda ha itens pendentes no periodo ou canal."
  },
  {
    status: "pending",
    label: STATUS_LABELS.pending,
    description: "Item esperado ainda nao foi encontrado ou comprovado."
  },
  {
    status: "not_configured",
    label: STATUS_LABELS.not_configured,
    description: "Canal previsto no modelo, mas ainda nao conectado a automacao."
  }
];

const MONTHS = [
  "janeiro",
  "fevereiro",
  "marco",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro"
];

const MONTH_KEYS = {
  1: ["jan", "janeiro", "mes_1", "month_1", "m1", "1"],
  2: ["fev", "fevereiro", "mes_2", "month_2", "m2", "2"],
  3: ["mar", "marco", "março", "mes_3", "month_3", "m3", "3"],
  4: ["abr", "abril", "mes_4", "month_4", "m4", "4"],
  5: ["mai", "maio", "mes_5", "month_5", "m5", "5"],
  6: ["jun", "junho", "mes_6", "month_6", "m6", "6"],
  7: ["jul", "julho", "mes_7", "month_7", "m7", "7"],
  8: ["ago", "agosto", "mes_8", "month_8", "m8", "8"],
  9: ["set", "setembro", "mes_9", "month_9", "m9", "9"],
  10: ["out", "outubro", "mes_10", "month_10", "m10", "10"],
  11: ["nov", "novembro", "mes_11", "month_11", "m11", "11"],
  12: ["dez", "dezembro", "mes_12", "month_12", "m12", "12"]
};

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function getQuarter(month) {
  return Math.ceil(month / 3);
}

function getQuarterDates(year, quarter) {
  const startMonth = (quarter - 1) * 3 + 1;
  const endMonth = startMonth + 2;
  const endDay = new Date(Date.UTC(year, endMonth, 0)).getUTCDate();

  return {
    start_date: `${year}-${String(startMonth).padStart(2, "0")}-01`,
    end_date: `${year}-${String(endMonth).padStart(2, "0")}-${String(endDay).padStart(2, "0")}`
  };
}

function parseArgs(argv) {
  const parsed = {
    positional: []
  };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];

    if (!arg.startsWith("--")) {
      parsed.positional.push(arg);
      continue;
    }

    const withoutPrefix = arg.slice(2);
    const equalsIndex = withoutPrefix.indexOf("=");

    if (equalsIndex >= 0) {
      parsed[withoutPrefix.slice(0, equalsIndex)] = withoutPrefix.slice(equalsIndex + 1);
    } else {
      const next = argv[index + 1];
      if (next && !next.startsWith("--")) {
        parsed[withoutPrefix] = next;
        index += 1;
      } else {
        parsed[withoutPrefix] = true;
      }
    }
  }

  return parsed;
}

function isApiCachePayload(payload) {
  return (
    isObject(payload) &&
    (Array.isArray(payload.fornecedores_api) ||
      Array.isArray(payload.entregas_api) ||
      Array.isArray(payload.status_mensal_api))
  );
}

function getDriveFolderUrl(folderUrl, folderId) {
  if (folderUrl) {
    return folderUrl;
  }

  if (folderId) {
    return `https://drive.google.com/drive/folders/${folderId}`;
  }

  return "https://drive.google.com/drive/folders/1IHHvi5k7VnZNuBV3VSwl_4b134oc5zDc";
}

function getSponsorFromApiCache(payload, options = {}) {
  const rows = payload.fornecedores_api || [];
  const requestedSlug = slugify(options.sponsor_slug || options.slug || "duratex");
  const row =
    rows.find((item) => slugify(item.slug || item.fornecedor || item.nome_comercial) === requestedSlug) ||
    rows[0] ||
    {};
  const name = options.sponsor_name || row.fornecedor || row.nome_comercial || row.name || "Duratex";
  const slug = slugify(options.sponsor_slug || row.slug || name);
  const folderId = row.pasta_provas_drive_id || row.folder_id || "";

  return {
    slug,
    name,
    logo_url: row.logo_url || null,
    colors: {
      primary: row.cor_principal || row.primary_color || null,
      secondary: row.cor_secundaria || row.secondary_color || null
    },
    privacy: row.privacidade || "Pagina individual; nao mostrar outros fornecedores",
    drive_folder_url: getDriveFolderUrl(row.pasta_drive_url || row.pasta_drive || "", folderId),
    drive_folder_id: folderId
  };
}

function normalizeDeliveryStatus(value) {
  const key = slugify(value || "");

  if (key.includes("valid") || key.includes("realiz") || key.includes("conclu") || key.includes("ok")) {
    return "validated";
  }

  if (key.includes("duplic")) {
    return "duplicate";
  }

  if (key.includes("rejeit") || key.includes("erro")) {
    return "rejected";
  }

  return "normalized";
}

function inferProofType(value) {
  const key = slugify(value || "");

  if (key.includes("blog") || key.includes("artigo") || key.includes("portal")) {
    return "article";
  }

  if (key.includes("instagram") || key.includes("post")) {
    return "post";
  }

  if (key.includes("canva") || key.includes("design")) {
    return "design";
  }

  if (key.includes("clickup") || key.includes("tarefa")) {
    return "task";
  }

  return "file";
}

function buildProofInputsFromApiCache(payload, options = {}) {
  const sponsor = getSponsorFromApiCache(payload, options);
  const year = Number(options.year || options.ano || 2026);
  const quarter = Number(options.quarter || options.trimestre || 1);
  const rows = payload.entregas_api || [];

  return rows
    .filter((row) => {
      const rowSlug = slugify(row.slug || row.fornecedor || row.nome_comercial);
      const rowYear = Number(row.ano || year);
      const rowQuarter = Number(row.trimestre || getQuarter(Number(row.mes_numero || 1)));

      return rowSlug === sponsor.slug && rowYear === year && rowQuarter === quarter;
    })
    .map((row, index) => {
      const month = Number(row.mes_numero || row.month || ((quarter - 1) * 3 + 1));
      const publicationDate = row.data_realizada || row.data_publicacao || `${year}-${String(month).padStart(2, "0")}-01`;
      const title = row.titulo || row.titulo_conteudo || `Entrega ${sponsor.name} ${year} T${quarter}`;
      const idProof = row.id_prova || row.id_evidencia || row.id_entrega || `proof-${sponsor.slug}-${year}-q${quarter}-${index + 1}`;
      const driveUrl = row.link_prova || row.link_print_drive || row.drive_url || "";

      return {
        id_proof: idProof,
        sponsor_slug: sponsor.slug,
        sponsor_name: sponsor.name,
        channel: row.canal || "portal_blog",
        proof_type: inferProofType(row.tipo_entrega || row.tipo_evidencia || row.canal),
        title,
        publication_date: publicationDate,
        collected_at: row.atualizado_em || row.data_coleta || "2026-05-22T12:00:00.000Z",
        period: {
          year,
          quarter,
          month,
          label: `${quarter}o Trimestre de ${year}`
        },
        source: {
          platform: row.origem || row.canal || "Entregas API",
          original_url: row.link_original || row.url_original || driveUrl,
          source_id: row.id_entrega || idProof
        },
        drive: {
          file_id: row.drive_file_id || "",
          file_name: row.nome_arquivo || `${publicationDate}_${sponsor.slug}_portal-blog_article.html`,
          file_url: driveUrl,
          folder_id: sponsor.drive_folder_id,
          folder_path: `02 - Provas Organizadas/${sponsor.name}/Portal Blog/${year}/${String(month).padStart(2, "0")} - ${
            MONTHS[month - 1]
          }`,
          mime_type: row.mime_type || "text/html"
        },
        validation: {
          status: normalizeDeliveryStatus(row.status),
          confidence: Number(row.confidence || 0.95),
          found_terms: [sponsor.name],
          duplicate_of: row.id_evidencia_principal || null,
          validated_by: row.validado_por || "Entregas API",
          notes: row.observacoes || ""
        },
        content: {
          excerpt: row.descricao || row.observacoes || `Entrega registrada para ${sponsor.name}.`,
          html_available: true,
          text_available: true,
          tags: [sponsor.slug, slugify(row.canal || "portal_blog"), slugify(row.tipo_entrega || "entrega")],
          metrics: {
            source: "Entregas API"
          }
        }
      };
    });
}

function findMonthlyStatusRow(payload, sponsorSlug, year, quarter) {
  const candidates = []
    .concat(payload.status_mensal_api || [])
    .concat(payload.status_mensal_blog || [])
    .concat(payload.status_mensal || []);

  return candidates.find((row) => {
    const rowSlug = slugify(row.slug || row.fornecedor || row.nome_comercial);
    const rowYear = Number(row.ano || year);
    const rowQuarter = row.trimestre ? Number(row.trimestre) : quarter;

    return rowSlug === sponsorSlug && rowYear === year && rowQuarter === quarter;
  });
}

function getMonthlyCount(row, month, fallback) {
  if (!row) {
    return fallback;
  }

  if (isObject(row.months) && Object.prototype.hasOwnProperty.call(row.months, String(month))) {
    return Number(row.months[String(month)] || 0);
  }

  for (const key of MONTH_KEYS[month]) {
    if (Object.prototype.hasOwnProperty.call(row, key)) {
      return Number(row[key] || 0);
    }
  }

  return fallback;
}

function buildChannelSummaries(proofs) {
  return CHANNELS.map((channelConfig) => {
    const channelProofs = proofs.filter((proof) => proof.channel === channelConfig.channel);
    const highlights = channelProofs.slice(0, 3).map((proof) => proof.title);

    if (channelProofs.length > 0) {
      return {
        channel: channelConfig.channel,
        label: channelConfig.label,
        status: "complete",
        status_label: STATUS_LABELS.complete,
        total_proofs: channelProofs.length,
        highlights,
        missing_items: []
      };
    }

    return {
      channel: channelConfig.channel,
      label: channelConfig.label,
      status: channelConfig.phase === "ativo" ? "pending" : "not_configured",
      status_label: STATUS_LABELS.pending,
      total_proofs: 0,
      highlights: [],
      missing_items: [`${channelConfig.label}: em haver para este periodo.`]
    };
  });
}

function buildMonthlyStatus(proofs, year, quarter, monthlyStatusRow) {
  const startMonth = (quarter - 1) * 3 + 1;

  return [startMonth, startMonth + 1, startMonth + 2].map((month) => {
    const monthProofs = proofs.filter((proof) => {
      return proof.period.year === year && proof.period.month === month;
    });
    const totalProofs = getMonthlyCount(monthlyStatusRow, month, monthProofs.length);
    const status = totalProofs > 0 ? "complete" : "pending";

    return {
      month,
      label: MONTHS[month - 1],
      status,
      status_label: STATUS_LABELS[status],
      total_proofs: totalProofs,
      expected_proofs: 1
    };
  });
}

function buildExecutiveText(sponsorName, periodLabel, proofs, channels) {
  const portalProofs = proofs.filter((proof) => proof.channel === "portal_blog").length;
  const pendingChannels = channels.filter((channel) => channel.status !== "complete").map((channel) => channel.label);

  if (proofs.length === 0) {
    return `Nenhuma prova foi encontrada para ${sponsorName} no ${periodLabel}. Todos os itens devem aparecer como Em haver ate a consolidacao.`;
  }

  return (
    `Foram encontradas ${proofs.length} prova(s) para ${sponsorName} no ${periodLabel}. ` +
    `O Portal Tudo Para Moveis possui ${portalProofs} evidencia(s) vinculada(s) ao Drive. ` +
    `${pendingChannels.length > 0 ? `Canais pendentes: ${pendingChannels.join(", ")}.` : "Todos os canais previstos estao comprovados."}`
  );
}

function buildLovableReport(rawPayload, options = {}) {
  const apiMode = isApiCachePayload(rawPayload);
  const sponsorMeta = apiMode ? getSponsorFromApiCache(rawPayload, options) : null;
  const proofInputs = apiMode ? buildProofInputsFromApiCache(rawPayload, options) : rawPayload;
  const normalizedProofs = normalizePayload(proofInputs);
  const fallbackProof = normalizedProofs[0];

  if (!fallbackProof && !sponsorMeta) {
    throw new Error("Nenhuma prova ou patrocinador encontrado para gerar relatorio.");
  }

  const sponsorSlug = options.sponsor_slug || options.slug || (sponsorMeta && sponsorMeta.slug) || fallbackProof.sponsor_slug;
  const sponsorName = options.sponsor_name || (sponsorMeta && sponsorMeta.name) || fallbackProof.sponsor_name;
  const year = Number(options.year || options.ano || (fallbackProof && fallbackProof.period.year) || 2026);
  const quarter = Number(options.quarter || options.trimestre || (fallbackProof && fallbackProof.period.quarter) || 1);
  const periodLabel = `${quarter}o Trimestre de ${year}`;
  const quarterDates = getQuarterDates(year, quarter);
  const reportProofs = normalizedProofs.filter((proof) => {
    return proof.sponsor_slug === sponsorSlug && proof.period.year === year && proof.period.quarter === quarter;
  });
  const validatedProofs = reportProofs.filter((proof) => proof.validation.status === "validated");
  const channels = buildChannelSummaries(reportProofs);
  const completeChannels = channels.filter((channel) => channel.status === "complete").length;
  const completionPercent = Math.round((completeChannels / CHANNELS.length) * 100);
  const summaryStatus = completionPercent === 100 ? "complete" : reportProofs.length > 0 ? "partial" : "pending";
  const driveFolderId =
    options.drive_folder_id ||
    (sponsorMeta && sponsorMeta.drive_folder_id) ||
    (fallbackProof && fallbackProof.drive.folder_id) ||
    "1IHHvi5k7VnZNuBV3VSwl_4b134oc5zDc";
  const monthlyStatusRow = apiMode ? findMonthlyStatusRow(rawPayload, sponsorSlug, year, quarter) : null;

  return {
    report_id: `report-${sponsorSlug}-${year}-q${quarter}`,
    sponsor: {
      slug: sponsorSlug,
      name: sponsorName,
      logo_url: options.logo_url || (sponsorMeta && sponsorMeta.logo_url) || null,
      colors: {
        primary: options.primary_color || (sponsorMeta && sponsorMeta.colors.primary) || null,
        secondary: options.secondary_color || (sponsorMeta && sponsorMeta.colors.secondary) || null
      },
      privacy: (sponsorMeta && sponsorMeta.privacy) || "Pagina individual; nao mostrar outros fornecedores",
      drive_folder_url:
        (sponsorMeta && sponsorMeta.drive_folder_url) || getDriveFolderUrl(options.drive_folder_url, driveFolderId)
    },
    period: {
      year,
      quarter,
      label: periodLabel,
      start_date: quarterDates.start_date,
      end_date: quarterDates.end_date
    },
    summary: {
      title: `Relatorio de Comprovacao - ${sponsorName}`,
      subtitle: periodLabel,
      executive_text: buildExecutiveText(sponsorName, periodLabel, reportProofs, channels),
      status: summaryStatus
    },
    kpis: {
      total_proofs: reportProofs.length,
      total_validated: validatedProofs.length,
      channels_count: CHANNELS.length,
      completion_percent: completionPercent
    },
    channels,
    proofs: reportProofs.map((proof) => ({
      id_proof: proof.id_proof,
      sponsor_slug: proof.sponsor_slug,
      sponsor_name: proof.sponsor_name,
      channel: proof.channel,
      proof_type: proof.proof_type,
      title: proof.title,
      publication_date: proof.publication_date,
      source_url: proof.source.original_url,
      drive_url: proof.drive.file_url,
      excerpt: proof.content.excerpt,
      status: proof.validation.status,
      status_label: proof.validation.status === "validated" ? STATUS_LABELS.complete : STATUS_LABELS.partial
    })),
    monthly_status: buildMonthlyStatus(reportProofs, year, quarter, monthlyStatusRow),
    status_legend: STATUS_LEGEND,
    generated_at: options.generated_at || "2026-05-22T12:00:00.000Z",
    version: "v1"
  };
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const inputPath = args.input || args.positional[0] || "examples/duratex-api-cache.json";
  const absolutePath = path.resolve(inputPath);
  const report = buildLovableReport(readJson(absolutePath), {
    slug: args.slug,
    sponsor_slug: args.sponsor_slug,
    sponsor_name: args.sponsor_name,
    ano: args.ano,
    year: args.year,
    trimestre: args.trimestre,
    quarter: args.quarter,
    generated_at: args.generated_at
  });

  process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
}

if (require.main === module) {
  main();
}

module.exports = {
  buildLovableReport,
  STATUS_LEGEND
};
