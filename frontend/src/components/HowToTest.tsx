
import { ClipboardList } from "lucide-react";

export default function HowToTest() {
  return (
    <section className="mb-8 border-l-[3px] border-[#8095ec] bg-[#fafafa] px-4 py-5 sm:px-5">
      <h2 className="mb-4 flex items-center gap-2 text-sm font-bold text-[#7189df]">
        <ClipboardList size={17} />
        How to Test:
      </h2>

      <ol className="list-decimal space-y-2 pl-5 text-[13px] text-[#292929]">
        <li>
          First, build the widget by running:{" "}
          <code className="bg-gray-100 px-1">
            npm install && npm run build
          </code>
        </li>

        <li>
          The widget is controlled by URL query parameters:
          <div className="mt-2 space-y-2 bg-[#e8f3ff] p-3">
            <div>
              <b>To SHOW the widget:</b>
              <code className="mt-1 block break-all bg-white px-2 py-1 text-[#d68ba7]">
                /index.html?cl_widget=define
              </code>
            </div>

            <div>
              <b>To HIDE the widget:</b>
              <code className="mt-1 block break-all bg-white px-2 py-1 text-[#d68ba7]">
                /index.html?cl_widget=track
              </code>
            </div>
          </div>
        </li>

        <li>
          Once you visit with{" "}
          <code> /index.html?cl_widget=define</code>, the widget will persist
          across page reloads.
        </li>

        <li>
          To remove it, visit with{" "}
          <code>/index.html?cl_widget=track</code>
        </li>

        <li>
          Try the widget features:
          <ul className="mt-1 list-disc space-y-1 pl-5">
            <li>
              <b>Move:</b> Click the move button (arrows icon), then drag the widget.
            </li>
            <li>
              <b>Minimize:</b> Click the minimize button (horizontal line icon).
            </li>
            <li>
              <b>Search:</b> Use the search box to filter events.
            </li>
            <li>
              <b>Pagination:</b> Navigate through pages (3 items per page).
            </li>
            <li>
              <b>Close:</b> Click the X button to close and set tracking mode.
            </li>
          </ul>
        </li>
      </ol>
    </section>
  );
}
