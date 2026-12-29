import { AnthropicLogo, AwsLogo, GeminiLogo, MistralLogo, OpenAILogo, XaiLogo } from "../../lib/brand-icons";
import type { ProviderDay, ProviderStatusItem } from "./types";
// Wordmark artwork cropped to the glyph via an overflow-hidden frame anchored
// to the physical left (dir="ltr"), monochrome like the reference in both themes.
export function AwsMark({ title }: { title?: string }) { return <span role={title ? "img" : undefined} aria-label={title} dir="ltr" className="flex size-4 items-center overflow-hidden text-foreground"><AwsLogo size={16} className="h-[9.6px] w-4 shrink-0 [&_path]:fill-current" /></span>; }
export function AnthropicMark({ title }: { title?: string }) { return <span role={title ? "img" : undefined} aria-label={title}><AnthropicLogo size={16} /></span>; }
export function OpenaiMark({ title }: { title?: string }) { return <span role={title ? "img" : undefined} aria-label={title}><OpenAILogo size={16} /></span>; }
export function GeminiColorMark({ title }: { title?: string }) { return <span role={title ? "img" : undefined} aria-label={title}><GeminiLogo size={16} /></span>; }
export function MistralColorMark({ title }: { title?: string }) { return <span role={title ? "img" : undefined} aria-label={title}><MistralLogo size={20} /></span>; }
export function XaiMark({ title }: { title?: string }) { return <span role={title ? "img" : undefined} aria-label={title} className="text-foreground"><XaiLogo size={16} /></span>; }
function days(special: Record<number, number | [number, string]>): ProviderDay[] {
  const out: ProviderDay[] = []; const now = new Date();
  for (let i = 29; i >= 0; i--) { const d = new Date(now); d.setDate(now.getDate() - i);
    const v = special[29 - i]; out.push({ date: d.toISOString().slice(0, 10), uptime: Array.isArray(v) ? v[0] : v ?? 100, status: Array.isArray(v) ? v[1] as never : undefined }); }
  return out;
}
const base = (): ProviderStatusItem[] => [
  { id:"anthropic", name:"Anthropic", mark:<AnthropicMark />, detail:"Claude Opus 5.5, Sonnet 5.5", status:"operational", latencyMs:412, days:days({11:99.4,23:99.4}) },
  { id:"openai", name:"OpenAI", mark:<OpenaiMark />, detail:"GPT-6.1 Sol, GPT-6 Luna", status:"outage", latencyMs:2140, days:days({5:94.5,17:[98.3,"degraded"],29:95.5}),
    incident:{ id:"oa-1", title:"Elevated error rates on GPT-6.1 Sol", url:"https://status.openai.com", updates:[{stage:"investigating",at:"14:02 UTC",message:"We are seeing elevated 5xx errors on the Responses API for GPT-6.1 Sol. GPT-6 Luna is not affected."}] } },
  { id:"gemini", name:"Google Gemini", mark:<GeminiColorMark />, detail:"Gemini 4 Argon, 3.8 Flash", status:"degraded", latencyMs:1380, days:days({11:[98.9,"degraded"],29:[99.0,"degraded"]}),
    incident:{ id:"gm-1", title:"Increased latency for Gemini 4 Argon", url:"https://status.cloud.google.com", updates:[
      {stage:"identified",at:"13:55 UTC",message:"A configuration change increased queue times on one serving pool. A rollback is in progress."},
      {stage:"investigating",at:"13:37 UTC",message:"Some requests to Gemini 4 Argon in us-central1 see a longer time to first token."}] } },
  { id:"mistral", name:"Mistral AI", mark:<MistralColorMark />, detail:"Mistral Large 4", status:"operational", latencyMs:367, days:days({8:94.3}) },
  { id:"xai", name:"xAI", mark:<XaiMark />, detail:"Grok 4.7", status:"operational", latencyMs:448, days:days({3:99.7,24:99.7}) },
  { id:"bedrock", name:"Amazon Bedrock", mark:<AwsMark />, detail:"Claude Sonnet 5.5 in us-east-1", status:"operational", latencyMs:543, days:days({16:99.1}) },
];
const lat = (p: ProviderStatusItem[], v: number[]) => p.map((x,i)=>({ ...x, latencyMs: v[i] ?? x.latencyMs }));
export function sampleProviders(check: number): ProviderStatusItem[] {
  const c = ((check % 11) + 11) % 11; let p = base();
  if (c === 1) return lat(p,[426,2220,1420,349,462,504]);
  if (c >= 2) { p = lat(p,[403,842,913,359,439,512]); p[1] = { ...p[1]!, status:"degraded", incident:{ ...p[1]!.incident!, updates:[
    {stage:"identified",at:"14:31 UTC",message:"A faulty deploy raised error rates on one Responses API pool. It is being rolled back."}, ...p[1]!.incident!.updates] } };
    p[2] = { ...p[2]!, incident:{ ...p[2]!.incident!, updates:[{stage:"monitoring",at:"14:24 UTC",message:"The rollback is complete and latency is recovering across us-central1."}, ...p[2]!.incident!.updates] } }; }
  if (c >= 3) { p = lat(p,[434,526,1010,356,470,498]); p[1] = { ...p[1]!, status:"operational", incident:{ ...p[1]!.incident!, updates:[
    {stage:"resolved",at:"14:47 UTC",message:"Error rates are back to normal. This incident is resolved."}, ...p[1]!.incident!.updates] } }; }
  if (c >= 4) { p = lat(p,[395,557,597,370,452,521]); p[1] = { ...p[1]!, incident:undefined }; p[2] = { ...p[2]!, status:"operational", incident:{ ...p[2]!.incident!, updates:[
    {stage:"resolved",at:"14:50 UTC",message:"Latency is back to normal in every region. This incident is resolved."}, ...p[2]!.incident!.updates] } }; }
  if (c >= 5) { p = lat(p,[418,534,607,824,454,517]); p[2] = { ...p[2]!, incident:undefined };
    p[3] = { ...p[3]!, status:"degraded", days:days({8:94.3,29:99.1}), incident:{ id:"mi-1", title:"Increased latency for Mistral Large 4", url:"https://status.mistral.ai", updates:[
      {stage:"investigating",at:"15:12 UTC",message:"Some requests to Mistral Large 4 are slower than usual. We are investigating."}] } }; }
  if (c >= 7) { p = lat(p,[402,548,588,612,447,509]); p[3] = { ...p[3]!, incident:{ ...p[3]!.incident!, updates:[
    {stage:"monitoring",at:"15:29 UTC",message:"A fix is rolling out and latency is recovering."}, ...p[3]!.incident!.updates] } }; }
  if (c >= 8) { p = lat(p,[409,531,601,388,461,526]); p[3] = { ...p[3]!, status:"operational", incident:{ ...p[3]!.incident!, updates:[
    {stage:"resolved",at:"15:41 UTC",message:"Latency is back to normal. This incident is resolved."}, ...p[3]!.incident!.updates] } }; }
  if (c >= 9) { p = lat(p,[421,519,574,361,438,503]); p[3] = { ...p[3]!, incident:undefined }; }
  if (c >= 10) p = lat(p,[398,542,609,374,455,531]);
  return p;
}
export const SAMPLE_ERROR = "Couldn’t reach the status feeds. Showing the last results.";
