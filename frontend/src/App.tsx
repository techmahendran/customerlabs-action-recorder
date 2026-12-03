
import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import PageHeader from "./components/PageHeader";
import HowToTest from "./components/HowToTest";
import DemoWebsiteContent from "./components/DemoWebsiteContent";
import ActionRecorderGate from "./components/ActionRecorderGate";
import About from "./components/About";

import type { SelectedElement } from "./types";

function AppContent() {
  const [pickerMode, setPickerMode] = useState(false);
  const [selected, setSelected] = useState<SelectedElement[]>([]);

  useEffect(() => {
    if (!pickerMode) return;

    const pick = (event: MouseEvent) => {
      const target = event.target as HTMLElement;

      if (target.closest("[data-recorder-ui]")) return;

      event.preventDefault();
      event.stopPropagation();

      const selector = target.id
        ? `#${CSS.escape(target.id)}`
        : target.tagName.toLowerCase();

      const label = (
        target.innerText ||
        target.getAttribute("aria-label") ||
        target.tagName
      ).trim().slice(0, 55);

      setSelected((prev) =>
        prev.some((item) => item.selector === selector)
          ? prev
          : [
            ...prev,
            {
              id: crypto.randomUUID(),
              tagName: target.tagName.toLowerCase(),
              label,
              selector,
            },
          ]
      );

      setPickerMode(false);
    };

    document.addEventListener("click", pick, true);

    return () => {
      document.removeEventListener("click", pick, true);
    };
  }, [pickerMode]);

  function handleClose() {
    const url = new URL(window.location.href);
    url.searchParams.set("cl_widget", "track");

    window.history.pushState({}, "", url);
    setPickerMode(false);
  }

  function highlight(selector: string) {
    document
      .querySelectorAll(".recorder-highlight")
      .forEach((element) =>
        element.classList.remove("recorder-highlight")
      );

    try {
      const element = document.querySelector(selector);

      if (!element) return;

      element.classList.add("recorder-highlight");

      element.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });

      setTimeout(() => {
        element.classList.remove("recorder-highlight");
      }, 1800);
    } catch {
      // Invalid selector
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#7188e8] via-[#7779d2] to-[#8258b6] px-4 py-8 sm:px-6 sm:py-10">

      <div className="mx-auto max-w-[1020px] rounded-xl bg-white px-5 py-7 shadow-2xl sm:px-8 sm:py-10">

        {/* Common Header */}
        <PageHeader />

        {/* Home and About pages */}
        <Routes>
          <Route
            path="/"
            element={
              <>
                <HowToTest />
                <DemoWebsiteContent />
              </>
            }
          />

          <Route
            path="/about"
            element={<About />}
          />

          <Route
            path="*"
            element={
              <>
                <HowToTest />
                <DemoWebsiteContent />
              </>
            }
          />
        </Routes>

      </div>

      {/* IMPORTANT: Keep ActionRecorderGate outside Routes */}
      <ActionRecorderGate
        onClose={handleClose}
        onStartPicker={() => setPickerMode(true)}
        pickerElements={selected}
        onRemoveElement={(id) =>
          setSelected((prev) =>
            prev.filter((x) => x.id !== id)
          )
        }
        onHighlight={highlight}
      />

      {/* Element Picker */}
      {pickerMode && (
        <div className="fixed bottom-5 left-5 z-[10001] rounded-lg bg-[#159b8b] px-4 py-3 text-sm font-semibold text-white shadow-xl">
          Click an element on the page to select it.

          <button
            className="ml-3 underline"
            onClick={() => setPickerMode(false)}
          >
            Cancel
          </button>
        </div>
      )}

      {/* Highlight CSS */}
      <style>
        {`
          .recorder-highlight {
            outline: 3px solid #159b8b !important;
            outline-offset: 3px !important;
            background: rgba(21,155,139,.12) !important;
          }
        `}
      </style>

    </main>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
