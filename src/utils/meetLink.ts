const meetLinks = [
  "https://meet.google.com/neh-rdtw-qhy",
  "https://meet.google.com/jps-rpvh-ebv",
  "https://meet.google.com/yip-bsdf-jxg",
];

const availableLinks: string[] = [...meetLinks];
const inUseLinks: Set<string> = new Set();

export function getAvailableMeetLink(): string | null {
  if (availableLinks.length === 0) return null;
  const link = availableLinks.shift()!;
  inUseLinks.add(link);
  return link;
}

export function releaseMeetLink(link: string) {
  if (inUseLinks.has(link)) {
    inUseLinks.delete(link);
    availableLinks.push(link);
  }
}