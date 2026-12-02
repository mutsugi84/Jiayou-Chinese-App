"use client";

import { useState } from "react";
import type { ResourceHub } from "@jiayou/content-schema/resource-hub";
import { isAllowedEmbedHost } from "@jiayou/core/resource-hub";
import copy from "@/i18n/vi.json";
const text = copy.resourceHub;

export function ResourceHubPage({ hub }: { hub: ResourceHub }) {
  const [openId, setOpenId] = useState<string | null>(null);
  return <section className="card">
    <h1>{text.title}</h1>
    <p>{text.experimental} · {text.intro}</p>
    <table>
      <thead><tr>{text.headers.map((header) => <th key={header}>{header}</th>)}</tr></thead>
      <tbody>{hub.resources.map((resource) => (
        <tr key={resource.id}>
          <td>{resource.title}</td>
          <td>{resource.level}</td>
          <td>{resource.platform}</td>
          <td>{resource.terms}</td>
          <td>{resource.checkedAt}</td>
          <td>{text.status[resource.status]}</td>
        </tr>
      ))}</tbody>
    </table>
    <h2>{text.activities}</h2>
    {hub.resources.map((resource) => (
      <article key={resource.id} className="card">
        <h3>{resource.title}</h3>
        <p>{resource.activity}</p>
        <p><small>{text.keywords}: {resource.keywords.join(" · ")}</small></p>
        {resource.embedUrl && isAllowedEmbedHost(resource.embedUrl) ? (
          openId === resource.id
            ? <iframe title={resource.title} src={resource.embedUrl} width="560" height="315" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture" referrerPolicy="strict-origin-when-cross-origin" />
            : <button type="button" className="secondary" onClick={() => setOpenId(resource.id)}>{text.open}</button>
        ) : <p>{text.unverifiedEmbed}</p>}
        {resource.externalUrl && <a href={resource.externalUrl} target="_blank" rel="noreferrer">{text.external}</a>}
      </article>
    ))}
  </section>;
}
