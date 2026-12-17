// What Violentmonkey gives a script that asks for it with @grant, from https://violentmonkey.github.io/api/gm/

interface ManagerResponse {
  status: number;
  responseText: string;
}

interface ManagerRequest {
  method: string;
  url: string;
  headers?: Record<string, string>;
  data?: string;
  onprogress?: (response: ManagerResponse) => void;
  onload?: (response: ManagerResponse) => void;
  onerror?: () => void;
}

declare function GM_xmlhttpRequest(details: ManagerRequest): { abort: () => void };
declare function GM_getValue(name: string, defaultValue: string): string;
declare function GM_setValue(name: string, value: string): void;
