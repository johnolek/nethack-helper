import { expect, test } from "vitest";
import { artifactById, artifactByName, artifactRole, ARTIFACTS, baseItem, hasArtifactFlag } from "./artifacts";

test("the data holds every artifact of include/artilist.h", () => {
  expect(ARTIFACTS.length).toBe(33);
});

test("the artifact left out by #if 0 is not in the data", () => {
  expect(artifactByName("The Palantir of Westernesse")).toBeNull();
});

test("an artifact knows its base item and alignment", () => {
  const magicbane = artifactByName("Magicbane")!;
  expect(magicbane.id).toBe("ART_MAGICBANE");
  expect(magicbane.baseItemId).toBe("ATHAME");
  expect(baseItem(magicbane).name).toBe("athame");
  expect(magicbane.alignment).toBe("neutral");
  expect(artifactByName("Frost Brand")!.alignment).toBeNull();
});

test("every artifact's base item is in the object data", () => {
  const missing = ARTIFACTS.filter((artifact) => !baseItem(artifact));
  expect(missing).toEqual([]);
});

test("an artifact is tied to a role by the role's monster", () => {
  expect(artifactRole(artifactByName("Demonbane")!)!.name).toBe("Priest");
  expect(artifactRole(artifactByName("The Sceptre of Might")!)!.name).toBe("Caveman");
  expect(artifactRole(artifactByName("Grayswandir")!)).toBeNull();
});

test("an artifact tied to a race names it", () => {
  expect(artifactByName("Sting")!.race).toBe("elf");
  expect(artifactByName("Grimtooth")!.race).toBe("orc");
});

test("each role has one quest artifact, and Excalibur is not one", () => {
  const questArtifacts = ARTIFACTS.filter((artifact) => artifact.quest);
  expect(questArtifacts.length).toBe(13);
  expect(artifactById("ART_EXCALIBUR")!.quest).toBe(false);
  expect(artifactById("ART_ORB_OF_FATE")!.quest).toBe(true);
});

test("an artifact lists its flags", () => {
  expect(hasArtifactFlag(artifactByName("Excalibur")!, "intel")).toBe(true);
  expect(hasArtifactFlag(artifactByName("Sting")!, "restr")).toBe(false);
});
