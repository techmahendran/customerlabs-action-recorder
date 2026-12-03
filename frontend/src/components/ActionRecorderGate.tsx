import { useEffect, useState } from "react";
import ActionRecorder from "./ActionRecorder";
import type { SelectedElement, RecordedAction } from "../types";

interface ActionRecorderGateProps {
  onClose: () => void;
  // onSave: (action: RecordedAction) => void;
  onStartPicker: () => void;
  pickerElements: SelectedElement[];
  onRemoveElement: (id: string) => void;
  onHighlight: (selector: string) => void;
}

export default function ActionRecorderGate({
  onClose,
  // onSave,
  onStartPicker,
  pickerElements,
  onRemoveElement,
  onHighlight,
}: ActionRecorderGateProps) {
  const [visible, setVisible] = useState(
    () =>
      new URLSearchParams(window.location.search).get("cl_widget") ===
      "define"
  );

  useEffect(() => {
    const syncWidget = () => {
      const params = new URLSearchParams(window.location.search);
      setVisible(params.get("cl_widget") === "define");
    };

    window.addEventListener("popstate", syncWidget);

    return () => {
      window.removeEventListener("popstate", syncWidget);
    };
  }, []);

  function closeWidget() {
    onClose();
    setVisible(false);``
  }

  if (!visible) return null;

  return (
    <div data-recorder-ui>
      <ActionRecorder
        onClose={closeWidget}
        // onSave={onSave}
        onStartPicker={onStartPicker}
        pickerElements={pickerElements}
        onRemoveElement={onRemoveElement}
        onHighlight={onHighlight}
      />
    </div>
  );
}