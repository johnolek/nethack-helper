import type { Attachment } from "svelte/attachments";

export const scrollIntoNearest: Attachment = (element) => {
  element.scrollIntoView({ block: "nearest" });
};
