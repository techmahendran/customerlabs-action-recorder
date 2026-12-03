import { useState } from "react";
export default function DemoWebsiteContent() {
  const [submitted, setSubmitted] = useState(false);
  return <section id="about" className="pb-10">
    <div id="home">
      <h2 className="mb-3 text-lg font-bold">Demo Website Content</h2>
      <p className="mb-5 text-[13px] leading-6 text-[#777]">This is a sample webpage to test the Action Recorder Widget. The widget should overlay on top of this content without interfering with the page's functionality.</p>
      <p className="mb-3 text-[13px] font-bold text-[#666]">The widget can track various actions including:</p>
      <ul className="mb-7 list-disc space-y-1 pl-5 text-[13px]"><li>Button and link clicks</li><li>Form submissions</li><li>Page views</li><li>Scroll events</li></ul>
      <div className="mb-6 flex flex-wrap gap-3">
        <button data-test-action="Test Button 1" className="rounded bg-[#7189df] px-5 py-2 text-sm text-white">Test Button 1</button>
        <button data-test-action="Test Button 2" className="rounded bg-[#7189df] px-5 py-2 text-sm text-white">Test Button 2</button>
      </div>
      <form
        onSubmit={e => {
          e.preventDefault();
          setSubmitted(true);
        }}
        className="space-y-3 rounded-lg border border-gray-200 p-5 w-full bg-gray-100"
      >
        <h3 className="font-bold">Simple Form</h3>

        <div className="space-y-1 max-w-[450px]">
          <label className="block text-sm font-medium text-gray-700">
            Name:
          </label>
          <input
            required
            type="text"
            placeholder="Enter your name"
            className="w-full rounded border border-gray-300 px-3 py-2 text-sm bg-white"
          />
        </div>

        <div className="space-y-1 max-w-[450px]">
          <label className="block text-sm font-medium text-gray-700">
            Email:
          </label>
          <input
            required
            type="email"
            placeholder="Enter your email"
            className="w-full rounded border border-gray-300 px-3 py-2 text-sm bg-white"
          />
        </div>

        <button
          type="submit"
          className="rounded bg-[#7189df] px-5 py-2 text-sm text-white"
        >
          Submit Form
        </button>

        {submitted && (
          <p className="text-sm text-green-600">
            Form submitted successfully!
          </p>
        )}
      </form>

      <p className="mt-3.5 text-gray-400">Lorem ipsum dolor sit amet consectetur adipisicing elit. Velit in illum consectetur doloremque voluptatum aperiam quae saepe, adipisci incidunt consequatur neque libero tempora natus recusandae corporis earum sequi facere! Voluptate.</p>
    </div>
  </section>;
}
