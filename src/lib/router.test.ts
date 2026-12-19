// @vitest-environment happy-dom
import { expect, test } from "vitest";
import { router } from "./router.svelte";

test("going to the address already shown does not count as a followed link", () => {
  location.hash = "#/monsters";
  router.followedLink = false;
  router.go("monsters");
  expect(router.followedLink).toBe(false);
});

test("going to another address counts as a followed link", () => {
  location.hash = "#/monsters";
  router.followedLink = false;
  router.go("items");
  expect(router.followedLink).toBe(true);
  expect(location.hash).toBe("#/items");
});
