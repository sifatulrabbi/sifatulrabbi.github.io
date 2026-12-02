import React from "react";
import { Link } from "react-router";
import { routingSlip } from "@/content/dossier";
import { profile } from "@/content/profile";
import { type SectionProps } from "../parts";
import { mailto } from "../text";

const Contact: React.FC<SectionProps> = ({ section }) => (
  <section id={section.id} className="band contact-band">
    <div className="envelope">
      <div className="env-flap" aria-hidden="true"></div>
      <div className="routing">
        <h2 className="routing-title">{routingSlip.title}</h2>
        <p className="routing-lede">{routingSlip.lede}</p>
        <ol className="route">
          <li>
            <span className="route-to">Email</span>
            <a href={mailto}>{profile.contact.email}</a>
          </li>
          {profile.contact.socials.map((s) => (
            <li key={s.label}>
              <span className="route-to">{s.label}</span>
              <a href={s.url} target="_blank" rel="noopener">
                {s.handle}
              </a>
            </li>
          ))}
        </ol>
        <a
          className="btn-ink btn-big"
          href={`${mailto}?subject=${encodeURIComponent(routingSlip.request.subject)}`}
        >
          {routingSlip.request.label}
        </a>
      </div>
      <div className="stamp stamp-red stamp-remote" aria-hidden="true">
        Remote
        <br />
        US / EU hours
      </div>
    </div>
    <p className="terminal-door">
      <Link to="/terminal">Prefer a shell? Open the terminal</Link>
    </p>
  </section>
);

export default Contact;
