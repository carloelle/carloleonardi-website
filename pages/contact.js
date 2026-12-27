import React, { useEffect, useRef, useState } from "react";
import Head from "next/head";
import { useTheme } from "next-themes";
import HCaptcha from "@hcaptcha/react-hcaptcha";
import Cursor from "../components/Cursor";
import Header from "../components/Header";
import Footer from "../components/Footer";
import Socials from "../components/Socials";
// Data
import data from "../data/portfolio.json";

const { name } = data;

// Web3Forms access key (public by design: it only routes messages to your inbox)
const WEB3FORMS_ACCESS_KEY = "b4765921-ec71-43b8-a5d3-876d2978ad6f";
// hCaptcha sitekey provided by Web3Forms for free plans
const HCAPTCHA_SITEKEY = "50b2fe65-b00b-4b9e-ad62-3ba471098be2";

const emptyForm = { subject: "", contact: "", message: "" };

const Contact = () => {
  const { resolvedTheme } = useTheme();
  const [mount, setMount] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [botcheck, setBotcheck] = useState(false);
  const [captchaToken, setCaptchaToken] = useState(null);
  const [status, setStatus] = useState("idle"); // idle | sending | success | error
  const [errorText, setErrorText] = useState("");
  const captchaRef = useRef(null);

  useEffect(() => {
    setMount(true);
  }, []);

  const isDark = mount && resolvedTheme === "dark";

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const resetCaptcha = () => {
    setCaptchaToken(null);
    if (captchaRef.current) captchaRef.current.resetCaptcha();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (botcheck) return; // hidden field filled in: almost certainly a bot
    if (!captchaToken) {
      setStatus("error");
      setErrorText("Please confirm you are human by ticking the captcha.");
      return;
    }

    setStatus("sending");
    setErrorText("");

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          subject: `Website message: ${form.subject}`,
          from_name: "carloleonardi.co.uk",
          Subject: form.subject,
          "Email or phone": form.contact,
          Message: form.message,
          ...(form.contact.includes("@") ? { replyto: form.contact } : {}),
          botcheck: false,
          "h-captcha-response": captchaToken,
        }),
      });
      const result = await response.json();

      if (result.success) {
        setStatus("success");
        setForm(emptyForm);
      } else {
        setStatus("error");
        setErrorText(result.message || "Something went wrong.");
      }
    } catch {
      setStatus("error");
      setErrorText(
        "Couldn't reach the server. Please check your connection and try again."
      );
    } finally {
      resetCaptcha();
    }
  };

  const inputClass = `w-full mt-2 p-3 rounded-lg border text-lg outline-none focus:ring-2 focus:ring-blue-400 ${
    isDark
      ? "bg-slate-700 border-slate-600 text-white placeholder-slate-400"
      : "bg-white border-gray-300"
  }`;

  return (
    <>
      <Head>
        <title>{`Get in touch – ${name}`}</title>
        <meta
          name="description"
          content={`Get in touch with ${name} about roles, startups, consulting or research collaborations.`}
        />
      </Head>
      {data.showCursor && <Cursor />}
      <div
        className={`container mx-auto mb-10 ${
          data.showCursor && "cursor-none"
        }`}
      >
        <Header isBlog />
        <div className="mt-10 w-full flex flex-col items-center">
          <div
            className={`w-full ${
              isDark ? "bg-slate-800" : "bg-gray-50"
            } max-w-4xl p-5 tablet:p-10 desktop:p-20 rounded-lg shadow-sm`}
          >
            <h1 className="text-3xl font-bold">Get in touch.</h1>
            <p className="w-full laptop:w-4/5 text-xl mt-5 opacity-50">
              Whether you&apos;re hiring, building something new or exploring a
              collaboration, I&apos;d be glad to hear from you. Tell me a little
              about what you have in mind and I&apos;ll get back to you.
            </p>

            {status === "success" ? (
              <div className="mt-10">
                <p className="text-2xl font-bold">Thank you!</p>
                <p className="mt-2 text-lg opacity-75">
                  Your message has been sent. I&apos;ll reply as soon as I can.
                </p>
                <button
                  type="button"
                  onClick={() => setStatus("idle")}
                  className="mt-6 px-5 py-3 rounded-lg border border-blue-400 text-blue-500 dark:text-blue-400 hover:opacity-70 transition-opacity"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-10 flex flex-col gap-6">
                {/* Hidden anti-spam field: humans never see or fill this */}
                <input
                  type="checkbox"
                  name="botcheck"
                  checked={botcheck}
                  onChange={(e) => setBotcheck(e.target.checked)}
                  style={{ display: "none" }}
                  tabIndex={-1}
                  autoComplete="off"
                />

                <label className="block">
                  <span className="text-lg font-bold">Subject</span>
                  <input
                    type="text"
                    name="subject"
                    required
                    maxLength={150}
                    value={form.subject}
                    onChange={handleChange}
                    placeholder="What is it about?"
                    className={inputClass}
                  />
                </label>

                <label className="block">
                  <span className="text-lg font-bold">Your email or phone</span>
                  <input
                    type="text"
                    name="contact"
                    required
                    maxLength={150}
                    value={form.contact}
                    onChange={handleChange}
                    placeholder="you@example.com or +44 …"
                    className={inputClass}
                  />
                </label>

                <label className="block">
                  <span className="text-lg font-bold">Message</span>
                  <textarea
                    name="message"
                    required
                    rows={6}
                    maxLength={5000}
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Your message"
                    className={inputClass}
                  />
                </label>

                {mount && (
                  <div>
                    <HCaptcha
                      key={isDark ? "dark" : "light"}
                      ref={captchaRef}
                      sitekey={HCAPTCHA_SITEKEY}
                      reCaptchaCompat={false}
                      theme={isDark ? "dark" : "light"}
                      onVerify={(token) => setCaptchaToken(token)}
                      onExpire={() => setCaptchaToken(null)}
                      onError={() => setCaptchaToken(null)}
                    />
                  </div>
                )}

                {status === "error" && (
                  <p className="text-red-500">
                    {errorText} You can also email me directly at{" "}
                    <a
                      href="mailto:c.leonardi95@protonmail.com"
                      className="underline"
                    >
                      c.leonardi95@protonmail.com
                    </a>
                    .
                  </p>
                )}

                <div>
                  <button
                    type="submit"
                    disabled={status === "sending" || !captchaToken}
                    className="px-6 py-3 rounded-lg bg-blue-500 text-white text-lg hover:opacity-80 transition-opacity disabled:opacity-50"
                  >
                    {status === "sending" ? "Sending…" : "Send"}
                  </button>
                </div>
              </form>
            )}

            <div className="mt-10">
              <Socials />
            </div>
          </div>
        </div>
        <Footer showContact={false} />
      </div>
    </>
  );
};

export default Contact;
