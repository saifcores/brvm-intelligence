import { useCallback, useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { SimulatedBanner } from "../ui";
import { CommandPalette } from "./CommandPalette";
import { MobileNav } from "./MobileNav";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";
import styles from "./shell.module.css";

export function AppShell() {
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const location = useLocation();
  const showSimulatedBanner = location.pathname.startsWith("/portfolio");

  const openPalette = useCallback(() => setIsPaletteOpen(true), []);
  const closePalette = useCallback(() => setIsPaletteOpen(false), []);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setIsPaletteOpen((open) => !open);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className={styles.shell}>
      <Sidebar />
      <div className={styles.mainColumn}>
        <TopBar onOpenSearch={openPalette} />
        <main className={styles.content}>
          {showSimulatedBanner ? <SimulatedBanner /> : null}
          <Outlet />
        </main>
      </div>
      <MobileNav />
      <CommandPalette isOpen={isPaletteOpen} onClose={closePalette} />
    </div>
  );
}
