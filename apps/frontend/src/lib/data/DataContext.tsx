import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  listImports,
  postImport,
  type ImportBatchResponse,
} from "../api/market";
import { ApiError } from "../api/client";
import type { ImportJournalEntry } from "../../mocks/data";
import { dataMeta } from "../../mocks/data";
import { mapImportBatch, mapImportListItem } from "./map-import";
import { createSeedDataState, emptyDataState } from "./seed";
import { loadDataState, saveDataState } from "./storage";
import type { DataState } from "./types";

export type DataSourceMode = "api" | "demo";

type DataContextValue = {
  imports: ImportJournalEntry[];
  sourceMode: DataSourceMode;
  isLoading: boolean;
  error: string | null;
  refreshImports: () => Promise<void>;
  uploadImport: (file: File) => Promise<ImportBatchResponse>;
  resetToSeed: () => void;
  clearAll: () => void;
};

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DataState>(
    () => loadDataState() ?? createSeedDataState(),
  );
  const [sourceMode, setSourceMode] = useState<DataSourceMode>("demo");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const persistLocal = useCallback((next: DataState) => {
    setState(next);
    saveDataState(next);
  }, []);

  const refreshImports = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const items = await listImports(50);
      const imports = items.map((item) =>
        mapImportListItem(item, dataMeta.operator),
      );
      setState({ imports });
      setSourceMode("api");
    } catch (cause) {
      const message =
        cause instanceof ApiError
          ? cause.message
          : "API indisponible — journal de démonstration.";
      setError(message);
      setSourceMode("demo");
      setState((current) =>
        current.imports.length > 0
          ? current
          : (loadDataState() ?? createSeedDataState()),
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshImports();
  }, [refreshImports]);

  const uploadImport = useCallback(
    async (file: File) => {
      if (sourceMode === "demo") {
        // Still try the API first; only fall back if it fails.
      }
      try {
        const batch = await postImport(file);
        const entry = mapImportBatch(batch, dataMeta.operator);
        setState((current) => {
          const without = current.imports.filter((row) => row.id !== entry.id);
          return { imports: [entry, ...without] };
        });
        setSourceMode("api");
        setError(null);
        return batch;
      } catch (cause) {
        if (cause instanceof ApiError) {
          throw cause;
        }
        throw new ApiError(
          0,
          cause instanceof Error ? cause.message : "Import impossible",
        );
      }
    },
    [sourceMode],
  );

  const resetToSeed = useCallback(() => {
    persistLocal(createSeedDataState());
    setSourceMode("demo");
  }, [persistLocal]);

  const clearAll = useCallback(() => {
    persistLocal(emptyDataState());
  }, [persistLocal]);

  const value = useMemo(
    () => ({
      imports: state.imports,
      sourceMode,
      isLoading,
      error,
      refreshImports,
      uploadImport,
      resetToSeed,
      clearAll,
    }),
    [
      state.imports,
      sourceMode,
      isLoading,
      error,
      refreshImports,
      uploadImport,
      resetToSeed,
      clearAll,
    ],
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) {
    throw new Error("useData must be used within DataProvider");
  }
  return ctx;
}
