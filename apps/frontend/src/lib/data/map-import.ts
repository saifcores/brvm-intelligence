import type {
  ImportBatchResponse,
  ImportListItem,
} from "../api/market";
import type { ImportJournalEntry, ImportResultKind } from "../../mocks/data";

function formatImportedAtLabel(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }
  const day = date.getDate();
  const months = [
    "janv.",
    "févr.",
    "mars",
    "avr.",
    "mai",
    "juin",
    "juil.",
    "août",
    "sept.",
    "oct.",
    "nov.",
    "déc.",
  ];
  const month = months[date.getMonth()] ?? "";
  const year = date.getFullYear();
  const hours = date.getHours();
  const minutes = date.getMinutes().toString().padStart(2, "0");
  return `${day} ${month} ${year} · ${hours} h ${minutes}`;
}

function resultFromStatus(
  status: ImportBatchResponse["status"] | ImportListItem["status"],
): { result: ImportResultKind; resultLabel: string } {
  if (status === "applied") {
    return { result: "complete", resultLabel: "Complet" };
  }
  if (status === "partial") {
    return { result: "partial", resultLabel: "Partiel" };
  }
  return { result: "pending", resultLabel: "Échoué" };
}

export function mapImportListItem(
  item: ImportListItem,
  operator = "API",
): ImportJournalEntry {
  const { result, resultLabel } = resultFromStatus(item.status);
  return {
    id: item.id,
    importedAt: item.importedAt,
    importedAtLabel: formatImportedAtLabel(item.importedAt),
    fileName: item.fileName,
    sessionDate: item.importedAt.slice(0, 10),
    sessionLabel: formatImportedAtLabel(item.importedAt).split(" · ")[0] ?? "",
    linesLabel: `${item.acceptedCount}${
      item.rejectedCount > 0 ? ` (+${item.rejectedCount} rejet)` : ""
    }`,
    result,
    resultLabel,
    by: operator,
  };
}

export function mapImportBatch(
  batch: ImportBatchResponse,
  operator = "API",
): ImportJournalEntry {
  return mapImportListItem(
    {
      id: batch.id,
      fileName: batch.fileName,
      status: batch.status,
      acceptedCount: batch.acceptedCount,
      rejectedCount: batch.rejectedCount,
      importedAt: batch.importedAt,
      contentChecksumShort: batch.contentChecksum.slice(0, 12),
    },
    operator,
  );
}
