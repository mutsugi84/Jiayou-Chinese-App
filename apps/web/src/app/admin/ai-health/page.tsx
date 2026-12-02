import type { Metadata } from "next";
import { createAiRouter, loadAiProviderConfig, MockProvider } from "@jiayou/ai-router";
import copy from "@/i18n/vi.json";

export const metadata: Metadata = { title: copy.adminAiHealth.title };

export default function Page() {
  const config = loadAiProviderConfig(process.env);
  const router = createAiRouter({
    providers: config.aiEnabled ? [] : [new MockProvider({ ok: true })],
    aiEnabled: true,
  });
  const status = router.status();
  const text = copy.adminAiHealth;

  return <section className="card">
    <h1>{text.title}</h1>
    <p><span className="status-chip">{text.internal}</span> · {text.intro}</p>
    <dl>
      <dt>{text.aiEnabled}</dt>
      <dd>{status.aiEnabled ? text.on : text.off}</dd>
      <dt>{text.circuit}</dt>
      <dd>{status.circuitOpen ? text.open : text.closed}</dd>
      <dt>{text.failures}</dt>
      <dd>{status.failures}</dd>
      <dt>{text.cache}</dt>
      <dd>{status.cacheSize}</dd>
      <dt>{text.providers}</dt>
      <dd>{status.providers.length}</dd>
    </dl>
    <table>
      <thead><tr>{text.headers.map((header) => <th key={header}>{header}</th>)}</tr></thead>
      <tbody>{status.providers.map((provider) => (
        <tr key={provider.name}>
          <td>{provider.name}</td>
          <td>{provider.mock ? text.mock : text.real}</td>
          <td>{provider.enabled ? text.on : text.off}</td>
          <td>{provider.hasKey ? text.hasKey : text.noKey}</td>
        </tr>
      ))}</tbody>
    </table>
    <p><small>{text.footnote}</small></p>
  </section>;
}