import { NavLink, useLocation } from "react-router-dom";
import { useEffect } from "react";

export default function PageHeader() {
  const location = useLocation();
  const isAbout = location.pathname === "/about";
  
  useEffect(() => {
    document.title = isAbout
      ? "Customerlabs Action Recorder Widget - About"
      : "Action Recorder Widget Test Page";
  }, [isAbout]);

  return (
    <header className="mb-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="flex items-center text-xl sm:text-2xl font-bold text-[#343434]">
          <img
            src="/images/target-icon.png"
            alt="Target"
            className="h-8 w-8 object-contain"
          />
          {isAbout ? "Customerlabs Action Recorder Widget - About" : "Action Recorder Widget Test Page"}
        </h1>

        <NavLink
          to={isAbout ? "/" : "/about"}
          className="text-xl sm:text-2xl font-bold text-[#7189df]"
        >
          {isAbout ? "Home" : "About"}
        </NavLink>
      </div>

      <p className="mt-3 text-sm text-[#777]">
        Test the embeddable event tracking configuration widget
      </p>
    </header>
  );
}
