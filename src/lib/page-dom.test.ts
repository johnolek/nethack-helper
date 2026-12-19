// @vitest-environment happy-dom
import { expect, test, vi } from "vitest";
import { scrollToTarget } from "./page-dom";

function topEdge(top: number): DOMRect {
  return { top } as DOMRect;
}

test("a row inside a table's scrolling wrapper is scrolled to the wrapper's top", () => {
  document.body.innerHTML = '<div class="table-wrap"><table><tbody><tr id="row"><td>healing</td></tr></tbody></table></div>';
  const wrap = document.querySelector<HTMLElement>(".table-wrap")!;
  const row = document.getElementById("row")!;
  vi.spyOn(wrap, "getBoundingClientRect").mockReturnValue(topEdge(100));
  vi.spyOn(row, "getBoundingClientRect").mockReturnValue(topEdge(900));
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  wrap.scrollTop = 50;
  scrollToTarget(row, 0);
  expect(wrap.scrollTop).toBe(850);
});
