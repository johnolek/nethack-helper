/** Whether the keyboard has a Command key */
export function isApplePlatform(): boolean {
  return /Mac|iPhone|iPad/.test(navigator.platform);
}

export function openInNewTab(href: string): void {
  window.open(href, "_blank", "noopener");
}
