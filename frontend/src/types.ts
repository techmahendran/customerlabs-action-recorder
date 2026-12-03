export type ActionType = "On Click" | "Form Submit" | "On Change" | "Form Change" | "Page View" | "Scroll";
export type SelectedElement = { id: string; tagName: string; label: string; selector: string };
export type ActionItem = {
  _id: string;
  name: string;
  type: ActionType;
  pagePath?: string;
  scrollPercentage?: number;
  elements: SelectedElement[];
  createdAt?: string;
};
export interface RecordedAction {
  id: string;
  name: string;
  type: string;
}
