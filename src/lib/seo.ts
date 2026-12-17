export const storefrontOrigin = "https://www.parisinterior.store";
export const storefrontSocialImage = "/images/bathroom-editorial.webp";

export function catalogPage(value?: string) {
  const page = Number(value);
  return Number.isSafeInteger(page) && page > 1 ? page : 1;
}

export function editorialCanonical(value?: string) {
  if (!value) return undefined;
  try {
    const url = new URL(value, storefrontOrigin);
    if (url.origin === storefrontOrigin) return url.href;
  } catch {
    return undefined;
  }
}
