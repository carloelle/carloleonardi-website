import { Popover } from "@headlessui/react";
import { useTheme } from "next-themes";
import { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import Button from "../Button";
// Local Data
import data from "../../data/portfolio.json";

const Header = ({ handleWorkScroll, handleAboutScroll, isBlog }) => {
  const router = useRouter();
  const { theme, resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  const { name, showBlog, showResume } = data;

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentTheme = mounted ? resolvedTheme || theme : "light";
  const isDark = currentTheme === "dark";

  const toggleTheme = () => setTheme(isDark ? "light" : "dark");
  const openCV = () => window.open("/cv.pdf", "_blank", "noopener,noreferrer");
  const goTo = (path) => router.push(path);

  // Same menu items for desktop and mobile
  const navButtons = (
    <>
      {!isBlog ? (
        <>
          <Button onClick={handleWorkScroll}>Papers</Button>
          <Button onClick={handleAboutScroll}>About</Button>
        </>
      ) : (
        <Button onClick={() => goTo("/")}>Home</Button>
      )}
      {showBlog && <Button onClick={() => goTo("/blog")}>Blog</Button>}
      {showResume && <Button onClick={openCV}>Resume</Button>}
      <Button onClick={() => goTo("/contact")}>Get in touch</Button>
    </>
  );

  const themeToggle =
    mounted && data.darkMode ? (
      <Button onClick={toggleTheme}>
        <img
          className="h-6"
          alt="Toggle light and dark mode"
          src={`/images/${isDark ? "moon.svg" : "sun.svg"}`}
        />
      </Button>
    ) : null;

  // Soft, slightly see-through background so content doesn't show through when scrolling
  const headerStyle = {
    backgroundColor: isDark ? "rgba(0,0,0,0.85)" : "rgba(255,255,255,0.85)",
    backdropFilter: "blur(8px)",
    WebkitBackdropFilter: "blur(8px)",
  };

  return (
    <>
      {/* Mobile header */}
      <Popover className="block tablet:hidden mt-5">
        {({ open }) => (
          <>
            <div className="flex items-center justify-between p-2 laptop:p-0">
              <h1
                onClick={() => goTo("/")}
                className="font-medium p-2 laptop:p-0 link"
              >
                {name}.
              </h1>

              <div className="flex items-center">
                {themeToggle}

                <Popover.Button>
                  <img
                    className="h-5"
                    alt={open ? "Close menu" : "Open menu"}
                    src={`/images/${
                      !open
                        ? isDark
                          ? "menu-white.svg"
                          : "menu.svg"
                        : isDark
                        ? "cancel-white.svg"
                        : "cancel.svg"
                    }`}
                  />
                </Popover.Button>
              </div>
            </div>
            <Popover.Panel
              className={`absolute right-0 z-10 w-11/12 p-4 ${
                isDark ? "bg-slate-800" : "bg-white"
              } shadow-md rounded-md`}
            >
              <div className="grid grid-cols-1">{navButtons}</div>
            </Popover.Panel>
          </>
        )}
      </Popover>

      {/* Desktop header: name and menu on the left, theme switch on the right */}
      <div
        className="mt-10 hidden tablet:flex flex-row items-center justify-between sticky top-0 z-10 py-3 dark:text-white"
        style={headerStyle}
      >
        <div className="flex items-center gap-4 laptop:gap-8">
          <h1
            onClick={() => goTo("/")}
            className="font-medium cursor-pointer mob:p-2 laptop:p-0"
          >
            {name}.
          </h1>
          <nav className="flex">{navButtons}</nav>
        </div>
        {themeToggle}
      </div>
    </>
  );
};

export default Header;
