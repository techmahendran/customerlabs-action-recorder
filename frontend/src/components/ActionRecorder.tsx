
import React, { useEffect, useMemo, useRef, useState } from "react";
import type { SelectedElement } from "../types";
import { actionsApi } from "../api/actionsApi";

interface ActionRecorderProps {
  onClose: () => void;
  onStartPicker: () => void;
  pickerElements: SelectedElement[];
  onRemoveElement: (id: string) => void;
  onHighlight: (selector: string) => void;
}


type ActionType =
  | "On Click"
  | "Form Submit"
  | "On Change"
  | "Form Change"
  | "Page View"
  | "Scroll";

interface RecordedAction {
  id: string;
  name: string;
  type: ActionType;
  selector?: string;

  selectedElements?: {
    id: number;
    selector: string;
    text: string;
  }[];

  pagePath?: string;
  scrollPercentage?: string;
}


const ACTION_TYPES: ActionType[] = [
  "On Click",
  "Form Submit",
  "On Change",
  "Form Change",
  "Page View",
  "Scroll",
];

const PAGE_SIZE = 3;

const ActionRecorder: React.FC<ActionRecorderProps> = ({
  onClose,
  onStartPicker,
  pickerElements,
  onRemoveElement,
  onHighlight,
}) => {
  // const [actions, setActions] = useState<RecordedAction[]>([
  //   { id: 1, name: "CHANGE_TRACKING", type: "On Change" },
  //   { id: 2, name: "scroll_page", type: "Scroll" },
  //   { id: 3, name: "Page View Tracking", type: "Page View" },
  //   { id: 4, name: "Button Click Tracking", type: "On Click" },
  //   { id: 5, name: "Form Tracking", type: "Form Submit" },
  // ]);
  const [actions, setActions] = useState<RecordedAction[]>([]);
  const [isVisible, setIsVisible] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isDraggingEnd, setIsDraggingEnd] = useState(false);
  const [isPicking, setIsPicking] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const [actionName, setActionName] = useState("");
  const [actionType, setActionType] = useState<ActionType>("On Click");
  const [pagePath, setPagePath] = useState(window.location.pathname);
  const [scrollPercentage, setScrollPercentage] = useState("50%");

  const [selectedElements, setSelectedElements] = useState<
    { id: number; selector: string; text: string }[]
  >([]);

  const [position, setPosition] = useState({ x: 16, y: 80 });
  const [actionNameError, setActionNameError] = useState("");
  const [editingActionId, setEditingActionId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const dragRef = useRef<HTMLDivElement>(null);
  const pickerRef = useRef(false);

  // URL-based widget visibility
  useEffect(() => {
    const updateWidget = () => {
      const params = new URLSearchParams(window.location.search);
      const mode = params.get("cl_widget");

      setIsVisible(mode === "define");
      setIsMinimized(false);
    };

    updateWidget();
    window.addEventListener("popstate", updateWidget);

    return () => window.removeEventListener("popstate", updateWidget);
  }, []);

  const updateUrl = (mode: "define" | "track") => {
    const url = new URL(window.location.href);
    url.searchParams.set("cl_widget", mode);
    window.history.pushState({}, "", url);
  };

  // Drag functionality
  const handleDragStart = (
    e: React.PointerEvent<HTMLButtonElement>
  ) => {
    e.preventDefault();
    setIsDragging(true);
    document.body.style.cursor = "grabbing";


    const startX = e.clientX - position.x;
    const startY = e.clientY - position.y;

    const handleMove = (event: PointerEvent) => {
      setPosition({
        x: Math.max(
          0,
          Math.min(window.innerWidth - 510, event.clientX - startX)
        ),
        y: Math.max(
          0,
          Math.min(window.innerHeight - 60, event.clientY - startY)
        ),
      });
    };

    const handleUp = () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
    };

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
  };

  // Element picker
  useEffect(() => {
    if (!isPicking) return;

    pickerRef.current = true;
    const originalCursor = document.body.style.cursor;

    let highlightedElement: HTMLElement | null = null;
    let originalOutline = "";
    let originalOutlineOffset = "";

    // Restore previous element styles
    const clearPickerHighlight = () => {
      if (highlightedElement) {
        highlightedElement.style.outline = originalOutline;
        highlightedElement.style.outlineOffset = originalOutlineOffset;
        highlightedElement = null;
      }
    };

    const handleMouseOver = (e: MouseEvent) => {
      if (!pickerRef.current) return;

      const target = e.target as HTMLElement;

      if (target.closest(".ar-widget")) return;

      if (highlightedElement === target) return;

      // Remove previous hover border
      clearPickerHighlight();

      // Save original styles
      highlightedElement = target;
      originalOutline = target.style.outline;
      originalOutlineOffset = target.style.outlineOffset;

      // Apply hover border
      target.style.outline = "2px solid #27a69a";
      target.style.outlineOffset = "2px";
    };

    const handleMouseOut = (e: MouseEvent) => {
      const target = e.target as HTMLElement;

      // Restore only the currently highlighted element
      if (target === highlightedElement) {
        clearPickerHighlight();
      }
    };

    const handleClick = (e: MouseEvent) => {
      if (!pickerRef.current) return;

      const target = e.target as HTMLElement;

      if (target.closest(".ar-widget")) return;

      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();

      const selector = getSelector(target);

      // Add selected element
      setSelectedElements((prev) => [
        ...prev,
        {
          id: Date.now(),
          selector,
          text:
            target.innerText?.trim().slice(0, 35) ||
            target.tagName.toLowerCase(),
        },
      ]);

      // IMPORTANT: Remove hover border immediately
      clearPickerHighlight();

      setIsPicking(false);
      setIsMinimized(false);
      setShowForm(true);
    };

    document.body.style.cursor = "crosshair";

    document.addEventListener("mouseover", handleMouseOver, true);
    document.addEventListener("mouseout", handleMouseOut, true);
    document.addEventListener("click", handleClick, true);

    return () => {
      pickerRef.current = false;

      // Ensure no border remains after selection
      clearPickerHighlight();

      document.body.style.cursor = originalCursor;

      document.removeEventListener("mouseover", handleMouseOver, true);
      document.removeEventListener("mouseout", handleMouseOut, true);
      document.removeEventListener("click", handleClick, true);
    };
  }, [isPicking]);

  const getSelector = (element: HTMLElement): string => {
    if (element.id) {
      return `#${CSS.escape(element.id)}`;
    }

    const path: string[] = [];
    let current: HTMLElement | null = element;

    while (current && current !== document.body) {
      let selector = current.tagName.toLowerCase();

      if (current.id) {
        selector = `#${CSS.escape(current.id)}`;
        path.unshift(selector);
        break;
      }

      const parent: HTMLElement | null = current.parentElement;

      if (parent) {
        const siblings: HTMLElement[] = Array.from(
          parent.children
        ) as HTMLElement[];

        const matchingSiblings = siblings.filter(
          (child: HTMLElement) => child.tagName === current!.tagName
        );

        if (matchingSiblings.length > 1) {
          selector += `:nth-of-type(${matchingSiblings.indexOf(current) + 1})`;
        }
      }

      path.unshift(selector);
      current = parent;
    }

    return path.join(" > ");
  };


  const filteredActions = useMemo(
    () =>
      actions.filter((action) =>
        action.name.toLowerCase().includes(search.toLowerCase())
      ),
    [actions, search]
  );

  const totalPages = Math.max(
    1,
    Math.ceil(filteredActions.length / PAGE_SIZE)
  );

  const paginatedActions = filteredActions.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  const resetForm = () => {
    setActionName("");
    setActionType("On Click");
    setPagePath(window.location.pathname);
    setScrollPercentage("50%");
    setSelectedElements([]);
    setShowForm(false);
    setDropdownOpen(false);
    setIsPicking(false);
  };

  const loadActions = async () => {
    try {
      const response = await actionsApi.getAll();

      // Support both fetch and Axios response formats
      const body = response?.data ?? response;

      const records = Array.isArray(body)
        ? body
        : Array.isArray(body?.data)
          ? body.data
          : Array.isArray(body?.actions)
            ? body.actions
            : [];

      setActions(
        records.map((item: any) => ({
          ...item,
          id: String(item._id || item.id),
          selectedElements: item.selectedElements || [],
        }))
      );
    } catch (error) {
      console.error("Failed to fetch actions:", error);
    }
  };

  useEffect(() => {
    loadActions();
  }, []);

  useEffect(() => {
    loadActions();
  }, []);

  const saveAction = async () => {
    if (!actionName.trim()) {
      setActionNameError("Action name is required");
      return;
    }

    if (
      actionType !== "Page View" &&
      actionType !== "Scroll" &&
      selectedElements.length === 0
    ) {
      alert("Please select at least one webpage element.");
      return;
    }

    const payload = {
      name: actionName.trim(),
      type: actionType,

      selector: selectedElements
        .map((el) => el.selector)
        .join(", "),

      selectedElements: selectedElements,

      pagePath:
        actionType === "Page View" ? pagePath : "",

      scrollPercentage:
        actionType === "Scroll" ? scrollPercentage : "",
    };

    try {
      if (editingActionId !== null) {
        await actionsApi.update(editingActionId, payload);
      } else {
        await actionsApi.create(payload);
      }

      // Fetch latest records from MongoDB
      await loadActions();

      setEditingActionId(null);
      resetForm();
      setCurrentPage(1);

    } catch (error) {
      console.error("Save action failed:", error);
    }
  };

  const startPicking = () => {
    setShowForm(false);
    setIsMinimized(true);
    setIsPicking(true);
  };

  const closeWidget = () => {
    setIsVisible(false);
    setIsMinimized(false);
    setIsPicking(false);
    updateUrl("track");
  };

  if (!isVisible) return null;

  const handleDragEnd = () => {
    setIsDragging(false);
    setIsDraggingEnd(true);
    document.body.style.cursor = "";
    console.log('end...')
  };

  const clearSelectedElementHighlight = (selector?: string) => {
    const highlightedElements = document.querySelectorAll<HTMLElement>(
      "[data-ar-highlight]"
    );

    highlightedElements.forEach((el) => {
      // If selector provided, clear only that element
      if (selector) {
        try {
          const target = document.querySelector(selector);

          if (target !== el) return;
        } catch {
          return;
        }
      }

      // Restore original outline
      el.style.outline = el.dataset.originalOutline || "";
      el.style.outlineOffset = el.dataset.originalOffset || "";

      // Remove highlight attributes
      delete el.dataset.arHighlight;
      delete el.dataset.originalOutline;
      delete el.dataset.originalOffset;
    });
  };

  const highlightSelectedElement = (element: { selector: string }) => {

    // Clear previous highlighted element
    clearSelectedElementHighlight();

    try {
      const target = document.querySelector<HTMLElement>(
        element.selector
      );

      if (!target) {
        console.warn("Selected element not found:", element.selector);
        return;
      }

      target.dataset.originalOutline = target.style.outline;
      target.dataset.originalOffset = target.style.outlineOffset;

      target.scrollIntoView({
        behavior: "smooth",
        block: "center",
        inline: "center",
      });

      target.dataset.arHighlight = "true";
      target.style.outline = "3px solid #269f96";
      target.style.outlineOffset = "3px";

    } catch (error) {
      console.error("Invalid element selector:", error);
    }
  };

  const handleEditAction = (action: RecordedAction) => {
    setActionName(action.name);
    setActionType(action.type);

    setPagePath(action.pagePath || window.location.pathname);
    setScrollPercentage(action.scrollPercentage || "50%");

    const restoredElements =
      action.selectedElements?.length
        ? action.selectedElements
        : action.selector
          ? action.selector.split(", ").map((selector, index) => {
            let elementText = "";

            try {
              const target = document.querySelector(selector);

              elementText =
                target?.textContent?.trim().slice(0, 35) ||
                target?.tagName.toLowerCase() ||
                selector;
            } catch {
              elementText = selector;
            }

            return {
              id: Date.now() + index,
              selector,
              text: elementText,
            };
          })
          : [];

    setSelectedElements(restoredElements);

    setEditingActionId(action.id);

    setActionNameError("");
    setShowForm(true);
    setIsMinimized(false);
    setIsPicking(false);
  };

  return (
    <>
      <style>{`
        .ar-widget {
          position: fixed;
          z-index: 999999;
          width: 540px;
          max-width: calc(100vw - 24px);
          background: #fff;
          border-radius: 12px;
          box-shadow: 0 14px 40px rgba(0,0,0,.16);
          font-family: Inter, Arial, sans-serif;
          color: #303743;
          overflow: visible;
          font-size: 12px;
        }

        .ar-header {
          height: 58px;
          padding: 0 20px;
          display: flex;
          align-items: center;
          gap: 8px;
          background: #fbfcfd;
          border-bottom: 1px solid #e9edf0;
          border-radius: 12px 12px 0 0;
        }

        .ar-icon-btn {
          border: 0;
          background: transparent;
          color: #84909c;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 4px;
          font-size: 19px;
        }

        .ar-brand {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          color: #303743;
          font-size: 13px;
          font-weight: 600;
          flex: 1;
        }

        .ar-logo {
          width: 17px;
          height: 17px;
          border: 2px solid #35a99d;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .ar-logo:after {
          content: "";
          height: 7px;
          width: 7px;
          background: #35a99d;
          border-radius: 50%;
        }

        .ar-body {
          min-height: 398px;
          display: flex;
          padding: 22px 0;
        }

        .ar-left {
          width: 60%;
          padding: 0 25px 0 33px;
          border-right: 1px solid #edf0f2;
        }

        .ar-right {
          width: 40%;
          padding: 0 22px;
        }

        .ar-section-title {
          font-weight: 600;
          font-size: 12px;
          margin: 3px 0 28px;
          color: #39404d;
        }

        .ar-label {
          display: block;
          font-size: 11px;
          font-weight: 500;
          color: #68717d;
          margin-bottom: 8px;
        }

        .ar-input {
          width: 100%;
          height: 28px;
          padding: 0 12px;
          border: 1px solid #e5e8eb;
          border-radius: 6px;
          outline: none;
          font-size: 11px;
          color: #3c4550;
          background: white;
          box-sizing: border-box;
          margin-bottom: 22px;
        }
        

        .ar-input:focus {
          border-color: #35a99d;
          box-shadow: 0 0 0 2px rgba(53,169,157,.10);
        }

        .ar-dropdown {
          position: relative;
          margin-bottom: 21px;
        }

        .ar-select {
          width: 100%;
          height: 28px;
          background: #fff;
          border: 1px solid #e5e8eb;
          border-radius: 6px;
          padding: 0 12px;
          font-size: 11px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          cursor: pointer;
          color: #414a55;
        }

        .ar-dropdown-menu {
          position: absolute;
          top: 40px;
          left: 0;
          width: 100%;
          z-index: 20;
          background: #fff;
          border: 1px solid #e2e7ea;
          border-radius: 7px;
          box-shadow: 0 8px 22px rgba(0,0,0,.13);
          padding: 5px;
        }

        .ar-dropdown-option {
          padding: 8px 10px;
          border-radius: 4px;
          cursor: pointer;
          font-size: 11px;
        }

        .ar-dropdown-option:hover,
        .ar-dropdown-option.active {
          background: #eaf6f4;
          color: #269b90;
        }

        .ar-pick-btn {
          height: 28px;
          width: 100%;
          border: 1px solid #35a99d;
          background: #2EC18A;
          color: #fff;
          border-radius: 5px;
          font-size: 11px;
          cursor: pointer;
        }

        .ar-help {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #89939e;
          font-size: 10px;
          margin: 20px 0 24px;
          cursor: pointer;
        }

        .ar-help span {
          font-size: 15px;
          font-weight: 600;
        }

        .ar-footer {
          padding-top: 19px;
          display: flex;
          gap: 12px;
        }

        .ar-btn {
          height: 28px;
          flex: 1;
          border: 0;
          border-radius: 6px;
          font-size: 11px;
          font-weight: 600;
          color: white;
          cursor: pointer;
        }

        .ar-cancel {
          background: #f47c7e;
        }

        .ar-save {
          background: #269f94;
        }

        .ar-elements-title {
          font-size: 11px;
          font-weight: 600;
          color: #525b67;
          margin: 3px 0 17px;
        }

        .ar-empty {
          font-size: 11px;
          font-style: italic;
          color: #80808094;
        }

        .ar-element {
          border: 1px solid #e9edef;
          padding: 9px;
          border-radius: 5px;
          margin-bottom: 8px;
          overflow-wrap: anywhere;
        }

        .ar-element-name {
          color: #269d91;
          font-size: 11px;
          font-weight: 600;
          margin-bottom: 5px;
        }

        .ar-element-selector {
          font-size: 10px;
          color: #89939e;
        }

        .ar-remove {
          float: right;
          border: none;
          background: transparent;
          color: #e67a7a;
          cursor: pointer;
        }


        .ar-search {
          width: 100%;
          height: 38px;
          border: 1px solid #e6e9ec;
          border-radius: 6px;
          padding: 0 12px;
          outline: none;
          font-size: 11px;
          box-sizing: border-box;
          margin-bottom: 20px;
        }

        .ar-table-head,
        .ar-table-row {
          display: grid;
          grid-template-columns: 1fr 125px 25px;
          align-items: center;
          gap: 10px;
        }

        .ar-table-head {
          background: #f8fafb;
          height: 39px;
          padding: 0 0;
          padding-left: 25px;
          color: #77818d;
          font-size: 10px;
          font-weight: 600;
        }

        .ar-table-row {
          min-height: 46px;
          border-bottom: 1px solid #f0f2f3;
          font-size: 11px;
        }

        .ar-action-name {
          color: #36a99c;
          font-weight: 600;
          overflow-wrap: anywhere;
        }

        .ar-action-type {
          color: #7c838c;
        }

        .ar-pagination {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 18px 0 12px;
          color: #77818d;
          font-size: 11px;
        }

        .ar-page-btn {
          height: 26px;
          padding: 0 15px;
          border: 1px solid #e8ebed;
          border-radius: 6px;
          background: white;
          cursor: pointer;
          color: #59636f;
          font-size: 11px;
        }

        .ar-page-btn:disabled {
          opacity: .4;
          cursor: not-allowed;
        }

        .ar-record-wrap {
          text-align: center;
          padding: 12px;
        }

        .ar-record-btn {
          color: #279f94;
          padding: 4px 15px;
          border-radius: 5px;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
        }

        .ar-minimized {
          position: fixed;
          z-index: 999999;
          width: 48px;
          height: 48px;
          border-radius: 50%;
          background: white;
          border: 2px solid #35a99d;
          box-shadow: 0 5px 20px rgba(0,0,0,.18);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }

        .ar-minimized .ar-logo {
          width: 23px;
          height: 23px;
        }

        .ar-minimized .ar-logo:after {
          width: 10px;
          height: 10px;
        }

        .ar-widget button:hover {
          filter: brightness(.97);
        }

        @media(max-width: 540px) {
          .ar-widget {
            width: calc(100vw - 20px);
            left: 10px !important;
          }

          .ar-header {
            padding: 0 10px;
            gap: 12px;
          }

          .ar-body {
            flex-direction: column;
            max-height: 75vh;
            overflow-y: auto;
          }

          .ar-left,
          .ar-right {
            width: 100%;
            box-sizing: border-box;
            padding: 0 20px;
            border-right: none;
          }

          .ar-right {
            border-top: 1px solid #edf0f2;
            margin-top: 20px;
            padding-top: 20px;
          }
        }
      `}</style>

      {isMinimized ? (
        <button
          type="button"
          onClick={() => {
            setIsMinimized(false);
            if (isPicking) setShowForm(true);
          }}
          data-recorder-ui
          aria-label="Open Action Recorder"
          className="fixed left-[5%] top-[12%] -translate-y-1/2 z-[10000]
      w-[52px] h-[52px] rounded-full
      bg-[#159b8b] border-[3px] border-white
      flex items-center justify-center
      shadow-md cursor-pointer
      hover:scale-110
  transition-transform duration-300 ease-in-out
  
  "
        >
          {/* Blue inner circle */}
          <span className="w-[27px] h-[27px] rounded-full
      bg-[#7188e8] border-[2px] border-white
      flex items-center justify-center"
          >
            {/* White center dot */}
            <span className="w-[9px] h-[9px] rounded-full bg-white" />
          </span>
        </button>
      ) : (
        <div
          ref={dragRef}
          className="ar-widget"
          style={{ left: position.x, top: position.y }}
        >
          {/* HEADER */}
          <div className="ar-header">
            <div className="ar-header">
              <button
                className="ar-icon-btn disabled:!bg-transparent disabled:!text-gray-300 !cursor-not-allowed disabled:opacity-50"
                title="Back"
                disabled
                onClick={() => {
                  setShowForm(false);
                  setDropdownOpen(false);
                }}
              >
                ‹
              </button>

              <button
                className="ar-icon-btn disabled:!bg-transparent disabled:!text-gray-300 !cursor-not-allowed disabled:opacity-50"
                title="Forward"
                disabled
                onClick={() => setShowForm(false)}
              >
                ›
              </button>
            </div>

            <div className="ar-brand">
              <div className="ar-logo" />
              Action Recorder
            </div>

            <button
              className={`group relative flex h-8 w-8 items-center justify-center rounded-md
  transition-all duration-200
  ${isDragging
                  ? "bg-[#159b8b] text-white !cursor-grabbing"
                  : isDraggingEnd
                    ? "bg-[#159b8b] text-white"
                    : "bg-transparent text-gray-500 hover:bg-gray-200 hover:text-gray-800 cursor-grab"
                }`}
              onMouseDown={handleDragStart}
              onMouseUp={handleDragEnd}
            // onMouseLeave={handleDragEnd}
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M12 2v20M2 12h20M12 2l-3 3m3-3 3 3M12 22l-3-3m3 3 3-3M2 12l3-3m-3 3 3 3m13-3 3-3m-3 3 3 3" />
              </svg>

              <span className="pointer-events-none absolute left-1/2 top-full z-[99999] mt-2 -translate-x-1/2 whitespace-nowrap rounded bg-[#333] px-2 py-1 text-[10px] text-white opacity-0 invisible shadow-md transition-all group-hover:visible group-hover:opacity-100">
                Drag to move widget
              </span>
            </button>

            <button
              className="ar-icon-btn group !relative !inline-flex !w-8 !h-8 !min-w-0 !shrink-0 !items-center !justify-center !p-0 !rounded-md !bg-transparent text-gray-500 hover:!bg-gray-200 hover:!text-gray-800 transition-colors duration-200"
              onClick={() => setIsMinimized(true)}
            >
              −
              <span className="pointer-events-none absolute left-1/2 top-full z-[99999] mt-2 -translate-x-1/2 whitespace-nowrap rounded bg-[#333] px-2 py-1 text-[10px] text-white opacity-0 invisible shadow-md transition-all group-hover:visible group-hover:opacity-100">
                Minimize widget
              </span>
            </button>

            <button
              className="ar-icon-btn group !relative !inline-flex !h-8 !w-8 !shrink-0 !items-center !justify-center !rounded-md !bg-transparent hover:!bg-gray-200 hover:!text-gray-800 transition-colors duration-200"
              onClick={closeWidget}
            >
              ×
              <span className="pointer-events-none absolute left-1/2 top-full z-[99999] mt-2 -translate-x-1/2 whitespace-nowrap rounded bg-[#333] px-2 py-1 text-[10px] text-white opacity-0 invisible shadow-md transition-all group-hover:visible group-hover:opacity-100">
                Close widget
              </span>
            </button>
          </div>

          {showForm ? (
            /* RECORD FORM */
            <div
              className={`ar-body ${actionType === "Page View" || actionType === "Scroll"
                ? "page-view"
                : ""
                }`}
              style={{
                gridTemplateColumns:
                  actionType === "Page View"
                    ? "1fr"
                    : "1.5fr 1fr",
              }}
            >
              <div
                className={`ar-left ${actionType === "Page View" || actionType === "Scroll"
                  ? "!w-full"
                  : ""
                  }`}
              >
                <div className="ar-section-title">Record action:</div>
                <label className="ar-label">Action Name:</label>
                <div className="relative">
                  <div className="relative w-full mb-[22px]">
                    <input
                      className={`ar-input w-full !mb-0 !pr-9 ${actionNameError ? "!border-red-500" : ""
                        }`}
                      placeholder="Enter action name"
                      value={actionName}
                      onChange={(e) => {
                        setActionName(e.target.value);

                        if (e.target.value.trim()) {
                          setActionNameError("");
                        }
                      }}
                    />

                    {actionNameError && (
                      <p className="text-red-500 text-[11px] mt-1 mb-0">
                        {actionNameError}
                      </p>
                    )}
                  </div>

                  {actionName && (
                    <button
                      type="button"
                      title="Clear action name"
                      onClick={() => {
                        setActionName("");
                        setActionNameError("");
                      }}
                      className="absolute right-3 top-[7px] text-red-500 hover:text-red-700 transition-colors"
                    >
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M18 6 6 18M6 6l12 12"
                        />
                      </svg>
                    </button>
                  )}
                </div>

                <label className="ar-label">Action Type:</label>

                <div className="ar-dropdown relative">
                  <select
                    className="ar-select appearance-none pr-10"
                    value={actionType}
                    onChange={(e) => setActionType(e.target.value as ActionType)}
                  >
                    {ACTION_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>

                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2">
                    ⌄
                  </span>
                </div>

                {actionType === "Page View" && (
                  <>
                    <label className="ar-label">Page Path:</label>
                    <input
                      className="ar-input !mb-[6px]"
                      placeholder="/path/to/page"
                      value={pagePath}
                      onChange={(e) => setPagePath(e.target.value)}
                    />
                    <p className="text-[#ccc]">Edit to track a different page path</p>
                  </>
                )}

                {actionType === "Scroll" && (
                  <>
                    <label className="ar-label">Scroll Position:</label>

                    <div className="relative">
                      <select
                        className="ar-input appearance-none pr-10"
                        value={scrollPercentage}
                        onChange={(e) => setScrollPercentage(e.target.value)}
                      >
                        <option>25%</option>
                        <option>50%</option>
                        <option>75%</option>
                        <option>100%</option>
                      </select>
                      <span className="pointer-events-none absolute right-3 top-[25%] -translate-y-1/2">
                        ⌄
                      </span>
                    </div>

                    <p className="text-[11px] text-[#aab2bd] -mt-4 mb-7">
                      Track when user scrolls to this position
                    </p>
                  </>
                )}

                {/* ELEMENT PICKER */}
                {actionType !== "Page View" && actionType !== "Scroll" && (
                  <div className="mt-8">
                    <label className="ar-label block mb-4">
                      Select the <span className="text-[#4AB2A6] font-semibold">Element</span> (text/link)
                    </label>

                    <div className="flex items-center gap-4 w-full">
                      <input
                        type="text"
                        readOnly
                        value={selectedElements.map((element) => element.text).join(", ")}
                        placeholder="Click Element Picker to select"
                        className="ar-input flex-1 min-w-0 !mb-0"
                      />

                      <button
                        type="button"
                        onClick={startPicking}
                        className="ar-pick-btn shrink-0 !w-auto !mt-0 px-7 hover:bg-[#249F74] hover:text-white transition-colors duration-200"
                      >
                        Element Picker
                      </button>
                    </div>
                  </div>
                )}

                <div className="ar-help">
                  <span>ⓘ</span>
                  Learn about Action and Action Type
                </div>

                <div className="ar-footer">
                  <button
                    type="button"
                    className="ar-btn ar-cancel"
                    onClick={resetForm}
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    className="ar-btn ar-save"
                    onClick={saveAction}
                  >
                    Save Action
                  </button>
                </div>
              </div>

              {/* RIGHT SIDE - SELECTED ELEMENTS */}
              {actionType !== "Page View" && actionType !== "Scroll" && (
                <div className="ar-right">
                  <div className="ar-elements-title">
                    Selected elements
                  </div>

                  {selectedElements.length === 0 ? (
                    <div className="ar-empty">
                      No elements selected
                    </div>
                  ) : (
                    <>
                      {selectedElements.map((element) => (
                        <div
                          className="flex items-center gap-2 w-full min-w-0 p-2 bg-[#f8fafc] border border-[#e5e8eb] my-2 rounded-lg"
                          key={element.id}
                        >
                          {/* Close Icon */}
                          <button
                            type="button"
                            title="Remove"
                            className="shrink-0 text-gray-400 hover:text-red-500 transition-colors"
                            onClick={() => {
                              // Remove green outline from webpage
                              clearSelectedElementHighlight(element.selector);

                              // Remove selected element from state
                              setSelectedElements((prev) =>
                                prev.filter((item) => item.id !== element.id)
                              );
                            }}
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                              <path d="M18 6 6 18M6 6l12 12" />
                            </svg>
                          </button>

                          {/* Edit Icon */}
                          <button
                            type="button"
                            title="Highlight Element"
                            onClick={() => highlightSelectedElement(element)}
                            className="shrink-0 text-gray-400 hover:text-[#269f96] transition-colors"
                          >
                            <svg
                              className="w-4 h-4"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              viewBox="0 0 24 24"
                            >
                              <path d="M14 3h7v7" />
                              <path d="M10 14 21 3" />
                              <path d="M21 14v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h6" />
                            </svg>
                          </button>

                          {/* Eye Icon */}
                          <button
                            type="button"
                            title="View"
                            className="shrink-0 text-gray-400 hover:text-blue-500 transition-colors"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                              <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                              <circle cx="12" cy="12" r="3" />
                            </svg>
                          </button>

                          {/* Element Name */}
                          <span className="flex-1 min-w-0 truncate text-sm text-gray-600">
                            {element.text}
                          </span>
                        </div>
                      ))}
                    </>
                  )}
                </div>
              )}
            </div>
          ) : (
            /* ACTION LIST */
            <div className="ar-list-body">
              <div className="relative w-full mb-5 p-4">
                {/* Search Icon */}
                <svg
                  className="absolute left-6 top-1/2 -translate-y-1/2 text-[#aab2bc] pointer-events-none"
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-4-4" />
                </svg>

                <input
                  className="w-full h-[35px] pl-[35px] pr-10 border border-[#e6e9ec] rounded-md outline-none text-[11px] bg-white focus:border-[#35a99d] focus:ring-2 focus:ring-[#35a99d]/10 placeholder:text-[#aab2bc]"
                  placeholder="Search for Actions"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />

                {/* Clear Search Icon */}
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    className="absolute right-6 top-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center rounded bg-[#f1f4f67d] text-[#84909c] active:text-red-500 transition-colors"
                    title="Clear search"
                  >
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    >
                      <path d="M18 6 6 18M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>

              <div className="ar-table-head">
                <span>Action Name</span>
                <span>Action Type</span>
                <span />
              </div>

              {paginatedActions.length === 0 ? (
                <div className="w-full min-h-[160px] flex flex-col items-center justify-center text-center">

                  {/* Empty State Icon */}
                  <div className="w-14 h-14 flex items-center justify-center mb-4">
                    <svg
                      width="56"
                      height="56"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#f1f2f3"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <path d="M12 8v4" />
                      <path d="M12 16h.01" />
                    </svg>
                  </div>

                  {/* Empty Message */}
                  <div
                    className="ar-empty text-center"
                    style={{ padding: 0 }}
                  >
                    No events configured yet
                  </div>
                </div>
              ) : (
                paginatedActions.map((action) => (
                  <div className="ar-table-row hover:bg-gray-100 transition-colors duration-200 cursor-pointer px-2.5 pl-[25px] rounded-[10px]"
                    key={action.id}>
                    <span title="Click to edit"
                      onClick={() => handleEditAction(action)}
                      className="ar-action-name relative inline-block w-fit cursor-pointer
  after:content-[''] after:absolute after:left-0 after:-bottom-1
  after:h-[2px] after:w-full after:origin-left after:scale-x-0
  after:bg-[#36a99c] after:transition-transform after:duration-300
  hover:after:scale-x-100"
                    >
                      {action.name}
                    </span>
                    <span className="ar-action-type pl-[10px]">
                      {action.type}
                    </span>
                  </div>
                ))
              )}

              <div className="ar-pagination mx-4">
                <button
                  className="ar-page-btn"
                  disabled={currentPage === 1}
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(1, prev - 1))
                  }
                >
                  ‹ Previous
                </button>

                <span>
                  Page <b>{currentPage}</b> of <b>{totalPages}</b>
                </span>

                <button
                  className="ar-page-btn"
                  disabled={currentPage >= totalPages}
                  onClick={() =>
                    setCurrentPage((prev) =>
                      Math.min(totalPages, prev + 1)
                    )
                  }
                >
                  Next ›
                </button>
              </div>

              <div className="ar-record-wrap border-[#ccc] border-t">
                <button
                  className="ar-record-btn hover:bg-[#168f82] border-[#168f82] border-[2px] hover:!text-white"
                  onClick={() => {
                    setShowForm(true);
                    setActionName("");
                    setActionType("On Click");
                    setSelectedElements([]);
                  }}
                >
                  + Record Action
                </button>
              </div>
            </div >
          )}
        </div >
      )}

      {
        isPicking && (
          <div
            style={{
              position: "fixed",
              left: 16,
              top: 130,
              zIndex: 999998,
              background: "#273447",
              color: "white",
              padding: "10px 15px",
              borderRadius: 6,
              fontSize: 11,
              pointerEvents: "none",
            }}
          >
            Click an element to select it
          </div>
        )
      }
    </>
  );
};

export default ActionRecorder;
