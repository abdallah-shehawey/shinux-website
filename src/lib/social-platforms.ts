/** The platforms a profile can link to, in the order the editor offers them. */
export const SOCIAL_PLATFORMS = [
  { value: "github", label: "GitHub" },
  { value: "twitter", label: "X (Twitter)" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "facebook", label: "Facebook" },
  { value: "instagram", label: "Instagram" },
  { value: "whatsapp", label: "WhatsApp" },
  { value: "telegram", label: "Telegram" },
  { value: "website", label: "Website" },
  { value: "other", label: "Other" },
] as const;

/** "github" → "GitHub". What is stored is the value; nobody should have to read it. */
export function platformLabel(platform: string): string {
  return SOCIAL_PLATFORMS.find((p) => p.value === platform)?.label ?? platform;
}
