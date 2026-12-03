export type BuddyMode = "study" | "personal";
export type BuddyLanguage = "en" | "hi";
export type BuddyStyle = "balanced" | "expressive" | "calm";
export type BuddyHistoryMessage = { role: "user" | "model"; text: string };

const configuredEndpoint = (import.meta as ImportMeta & {
  env?: Record<string, string | undefined>;
}).env?.VITE_BUDDY_API_URL;

export function isBuddyApiConfigured(): boolean {
  return Boolean(configuredEndpoint);
}

export async function askBuddy(
  message: string,
  mode: BuddyMode,
  language: BuddyLanguage,
  style: BuddyStyle,
  history: BuddyHistoryMessage[] = [],
  studyProgress = "",
): Promise<string> {
  if (!configuredEndpoint) {
    throw new Error("Vault Buddy's secure AI service is not connected yet.");
  }

  const response = await fetch(configuredEndpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message,
      mode,
      language,
      style,
      history: history.slice(-8),
      studyProgress: studyProgress.slice(0, 2500),
    }),
  });

  const payload = await response.json().catch(() => ({})) as {
    answer?: string;
    error?: string;
  };

  if (!response.ok) {
    throw new Error(payload.error || "Vault Buddy couldn't answer right now. Please try again.");
  }
  if (!payload.answer || typeof payload.answer !== "string") {
    throw new Error("The AI service returned an invalid response.");
  }
  return payload.answer;
}
