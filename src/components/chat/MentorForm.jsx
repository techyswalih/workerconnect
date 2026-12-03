import { useState } from "react";
import toast from "react-hot-toast";
import { FaCopy, FaEnvelope, FaGoogle } from "react-icons/fa";

import { MENTOR_EMAIL } from "../../utils/supportKnowledge";

/** Opens a pre-filled email to the mentor. No server needed: the person's own mail sends it. */
export default function MentorForm({ name, email, role }) {
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [opened, setOpened] = useState(false);

  const ready = message.trim().length >= 10;

  const subjectLine = `WorkerConnect help: ${subject.trim() || "I need help"}`;
  const body = [
    message.trim(),
    "",
    "-----",
    `Name: ${name || "(not given)"}`,
    `Account email: ${email || "(not logged in)"}`,
    `Account type: ${role || "visitor"}`,
    `Page: ${window.location.href}`,
  ].join("\n");

  const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${MENTOR_EMAIL}&su=${encodeURIComponent(
    subjectLine
  )}&body=${encodeURIComponent(body)}`;
  const mailtoUrl = `mailto:${MENTOR_EMAIL}?subject=${encodeURIComponent(subjectLine)}&body=${encodeURIComponent(body)}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(MENTOR_EMAIL);
      toast.success("Email address copied.");
    } catch {
      toast.error("Couldn't copy. The address is " + MENTOR_EMAIL);
    }
  };

  return (
    <div className="flex-1 space-y-4 overflow-y-auto p-4">
      <div className="rounded-2xl bg-lagoon-50 p-4 text-sm">
        <p className="font-bold text-lagoon-900">Contact the mentor</p>
        <p className="mt-1 text-muted">
          Write your message and we'll open an email to <b className="text-ink">{MENTOR_EMAIL}</b> with your
          details filled in. Press Send in your email app to deliver it.
        </p>
      </div>

      <div>
        <label htmlFor="mentor-subject" className="mb-1.5 block text-sm font-semibold">
          Subject
        </label>
        <input
          id="mentor-subject"
          className="field"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="e.g. Worker never arrived"
        />
      </div>

      <div>
        <label htmlFor="mentor-message" className="mb-1.5 block text-sm font-semibold">
          Your message
        </label>
        <textarea
          id="mentor-message"
          rows={5}
          className="field"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us what happened. Include the worker's or customer's name if it's about a job."
        />
        {!ready && message.length > 0 && <p className="mt-1 text-xs text-muted">Add a little more detail (10 characters or more).</p>}
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <a
          href={ready ? gmailUrl : undefined}
          target="_blank"
          rel="noreferrer"
          aria-disabled={!ready}
          onClick={(e) => (ready ? setOpened(true) : e.preventDefault())}
          className={`btn btn-primary ${ready ? "" : "pointer-events-none opacity-55"}`}
        >
          <FaGoogle aria-hidden="true" /> Open in Gmail
        </a>
        <a
          href={ready ? mailtoUrl : undefined}
          aria-disabled={!ready}
          onClick={(e) => (ready ? setOpened(true) : e.preventDefault())}
          className={`btn btn-outline ${ready ? "" : "pointer-events-none opacity-55"}`}
        >
          <FaEnvelope aria-hidden="true" /> Open my mail app
        </a>
      </div>

      <button type="button" onClick={copy} className="btn btn-sm btn-soft w-full">
        <FaCopy aria-hidden="true" /> Copy {MENTOR_EMAIL}
      </button>

      {opened && (
        <p role="status" className="rounded-xl bg-[#dcf2e8] p-3 text-sm font-semibold text-[#17825c]">
          Your email draft is open. Press Send in your email app to deliver it.
        </p>
      )}
    </div>
  );
}
