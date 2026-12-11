<script lang="ts">
  // A role: its hand-written notes next to the tables generated from the game's source
  import Contents from "../components/Contents.svelte";
  import FactList from "../components/FactList.svelte";
  import ItemName from "../components/ItemName.svelte";
  import LevelMap from "../components/LevelMap.svelte";
  import PageTitle from "../components/PageTitle.svelte";
  import Sources from "../components/Sources.svelte";
  import TabPanel from "../components/TabPanel.svelte";
  import Tabs from "../components/Tabs.svelte";
  import Tile from "../components/Tile.svelte";
  import { LEVEL_NOTES } from "../data/level-notes";
  import { STARTING_KIT_EXTRAS, type KitExtra } from "../data/starting-kit-extras";
  import { monsterByName, monsterHref } from "../lib/monsters";
  import { isListedItem, itemHref, itemTile, OBJECTS, type Item } from "../lib/objects";
  import { roleNotes } from "../lib/role-notes";
  import { RACE_INTRINSICS, roleBySlug, type KitItem, type Role } from "../lib/roles";
  import { capitalize, listWithAnd, percent } from "../lib/text";

  let { slug }: { slug: string } = $props();

  // The experience levels of each of the nine ranks
  const RANK_LEVELS = ["1–2", "3–5", "6–9", "10–13", "14–17", "18–21", "22–25", "26–29", "30"];
  const SKILL_LEVELS = ["Basic", "Skilled", "Expert", "Master", "Grand Master"];
  const SPELL_SCHOOLS = ["attack spell", "healing spell", "divination spell", "enchantment spell", "cleric spell", "escape spell", "matter spell"];
  const OTHER_SKILLS = ["bare handed combat", "martial arts", "riding", "two weapon combat"];
  const SKILL_GROUPS: { title: string; holds: (skill: string) => boolean }[] = [
    { title: "Weapons", holds: (skill) => !SPELL_SCHOOLS.includes(skill) && !OTHER_SKILLS.includes(skill) },
    { title: "Spell schools", holds: (skill) => SPELL_SCHOOLS.includes(skill) },
    { title: "Other skills", holds: (skill) => OTHER_SKILLS.includes(skill) },
  ];
  // The tile shown for a kit item that is a random pick from a class
  const RANDOM_ITEM_TILE = 1;

  const role = $derived(roleBySlug(slug));
  const notes = $derived(role ? roleNotes(role) : null);
  const monster = $derived(role ? monsterByName(role.monster) : null);

  // The quest's three fixed levels, by the ending of their level file's name. The levels between them are random.
  const QUEST_STAGES = [
    { file: "strt", title: "Home level" },
    { file: "loca", title: "Middle level" },
    { file: "goal", title: "Bottom level" },
  ];
  const questMaps = $derived(role ? QUEST_STAGES.map((stage) => ({ ...stage, level: `${role.code}-${stage.file}` })).filter((stage) => LEVEL_NOTES[stage.level]) : []);

  function kitObject(kitItem: KitItem): Item | null {
    const object = OBJECTS.find((candidate) => candidate.id === kitItem.id);
    return object && isListedItem(object) ? object : null;
  }

  function kitName(kitItem: KitItem): string {
    if (!kitItem.enchantment) return kitItem.name;
    return `${kitItem.enchantment > 0 ? "+" : ""}${kitItem.enchantment} ${kitItem.name}`;
  }

  /** The skills of a group, the ones that go highest first */
  function skillsIn(shown: Role, holds: (skill: string) => boolean): Role["skills"] {
    return shown.skills
      .filter(({ skill }) => holds(skill))
      .sort((a, b) => SKILL_LEVELS.indexOf(b.highest) - SKILL_LEVELS.indexOf(a.highest) || (a.skill < b.skill ? -1 : 1));
  }

  /** "Oil lamp in 23% of games." for an extra whose chance is "9 in 40" */
  function extraText(extra: KitExtra): string {
    const item = capitalize(extra.item);
    if (extra.chance === "always") return `${item}.`;
    const about = extra.chance.startsWith("about ") ? "about " : "";
    const [chances, rolls] = extra.chance.replace("about ", "").split(" in ").map(Number);
    return `${item} in ${about}${percent((100 * chances) / rolls)} of games.`;
  }

  function raceIntrinsicsText(shown: Role): string {
    return shown.races
      .map((race) => {
        const intrinsics = RACE_INTRINSICS[race] ?? [];
        const fromTheStart = intrinsics.filter((intrinsic) => intrinsic.level <= 1).map((intrinsic) => intrinsic.what);
        const gainedLater = intrinsics.filter((intrinsic) => intrinsic.level > 1).map((intrinsic) => `${intrinsic.what} at experience level ${intrinsic.level}`);
        const later = gainedLater.length ? ` and gain ${listWithAnd(gainedLater)}` : "";
        return intrinsics.length ? `${capitalize(race)} characters have ${listWithAnd(fromTheStart)}${later}` : null;
      })
      .filter(Boolean)
      .join(". ");
  }
</script>

{#snippet kitTable(kit: KitItem[])}
  <div class="table-wrap">
    <table class="kit">
      <thead>
        <tr><th>Item</th><th class="num">How many</th><th></th></tr>
      </thead>
      <tbody>
        {#each kit as kitItem}
          {@const object = kitObject(kitItem)}
          <tr>
            <td class="name">
              <ItemName tile={object ? itemTile(object) : RANDOM_ITEM_TILE} size={32} name={kitName(kitItem)} href={object ? itemHref(object) : undefined} />
            </td>
            <td class="num">{kitItem.quantity}</td>
            <td class="blessed">{kitItem.blessed ? "blessed" : ""}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
{/snippet}

{#snippet monsterLink(name: string | null)}
  {@const monster = name ? monsterByName(name) : null}
  {#if monster}<a href={monsterHref(monster)}>{capitalize(monster.name)}</a>{:else}{capitalize(name ?? "")}{/if}
{/snippet}

{#if !role}
  <PageTitle title="Role" />
  <h1>No such role</h1>
  <p>There is no role called "{slug}".</p>
{:else}
  {@const gods = role.gods.filter((god) => god.name)}
  {@const raceIntrinsics = raceIntrinsicsText(role)}
  {@const quest = role.quest}
  {@const extras = STARTING_KIT_EXTRAS[role.name] ?? []}
  <PageTitle title={role.name} />
  <h1 class="role-heading">
    {#if monster}<Tile tile={monster.tile} size={48} /><Tile tile={monster.tile + 1} size={48} />{/if}
    {role.name}{role.female ? ` / ${role.female}` : ""}
  </h1>
  {#if notes?.summary}<p class="intro">{notes.summary}</p>{/if}
  <Contents />
  <div class="prose">
    <dl class="facts">
      <dt>Races</dt>
      <dd>{capitalize(listWithAnd(role.races))}</dd>
      <dt>Alignments</dt>
      <dd>{capitalize(listWithAnd(role.alignments))}</dd>
      <dt>Gods</dt>
      <dd>
        {#if gods.length}
          <span>{#each gods as god, index}{index ? "; " : ""}{capitalize(god.alignment)}: <b>{god.name}</b>{god.goddess ? " (goddess)" : ""}{/each}</span>
        {:else}
          Taken from another role at random each game
        {/if}
      </dd>
      <dt>Pet</dt>
      <dd>{role.pet ? capitalize(role.pet) : "A kitten or a little dog, at random"}</dd>
      <dt>Starting HP</dt>
      <dd>{role.startingHp} plus your race's bonus</dd>
      <dt>Spells use</dt>
      <dd>{role.spell.stat === "Int" ? "Intelligence" : "Wisdom"}</dd>
      <dt>Special spell</dt>
      <dd>{capitalize(role.spell.special)}</dd>
    </dl>

    {#if notes?.earlyDangers}{@render notes.earlyDangers()}{/if}

    <h2>Starting kit</h2>
    {#if role.kits.length > 1}
      <p>One of these two, at random:</p>
    {/if}
    {#each role.kits as kit}{@render kitTable(kit)}{/each}
    {#if extras.length}
      <ul>
        {#each extras as extra}
          <li>{extraText(extra)}</li>
        {/each}
      </ul>
    {/if}
    <p class="mute">Rolled once, when the game starts.</p>
    <Sources refs="src/u_init.c ini_inv()" />

    <h2>Intrinsics by level</h2>
    {#if role.intrinsics.length}
      <div class="table-wrap">
        <table>
          <thead>
            <tr><th class="num">Level</th><th>You gain</th><th>Message</th></tr>
          </thead>
          <tbody>
            {#each role.intrinsics as intrinsic}
              <tr>
                <td class="num">{intrinsic.level}</td>
                <td>{capitalize(intrinsic.what)}</td>
                <td>{#if intrinsic.message}<span class="msg">{intrinsic.message}</span>{:else}<span class="mute">from the start</span>{/if}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    {:else}
      <p>None from the role.</p>
    {/if}
    {#if raceIntrinsics}<p>Your race adds its own. {raceIntrinsics}.</p>{/if}
    <Sources refs="Intrinsic · src/attrib.c adjabil()" />

    <h2>Skills</h2>
    <p>The highest level each skill can reach. Skills not listed cannot be trained. See <a href="#/commands/how-skills-work">How skills work</a>.</p>
    <div class="skills">
      {#each SKILL_GROUPS as group}
        {@const skills = skillsIn(role, group.holds)}
        {#if skills.length}
          <div class="table-wrap">
            <table>
              <thead>
                <tr><th>{group.title}</th><th>Up to</th></tr>
              </thead>
              <tbody>
                {#each skills as { skill, highest }}
                  <tr>
                    <td>{capitalize(skill.replace(" spell", "").replace("cleric", "clerical"))}</td>
                    <td>{highest}</td>
                  </tr>
                {/each}
              </tbody>
            </table>
          </div>
        {/if}
      {/each}
    </div>
    <Sources refs="Skill · src/weapon.c skill_init()" />

    {#if notes}<notes.component />{/if}

    <h2>Spellcasting</h2>
    <p>Each of these numbers adds to the chance that a spell fails.</p>
    <dl class="facts">
      <dt>Base penalty</dt>
      <dd>{role.spell.base}</dd>
      <dt>Metal body armor</dt>
      <dd>+{role.spell.armor}, or +{Math.floor(role.spell.armor / 2)} with a robe over it</dd>
      <dt>Robe without metal body armor</dt>
      <dd>−{role.spell.armor}</dd>
      <dt>Any shield</dt>
      <dd>+{role.spell.shield}</dd>
      <dt>Healing spells</dt>
      <dd>{role.spell.heal ? `${role.spell.heal > 0 ? "+" : ""}${role.spell.heal}` : "no change"}</dd>
      <dt>{capitalize(role.spell.special)}</dt>
      <dd>{role.spell.specialBonus}</dd>
    </dl>
    <Sources refs="Spellcasting · src/spell.c percent_success()" />

    <h2>Quest</h2>
    <FactList
      facts={["A magic portal on a level 6 or 7 below the Oracle leads to the quest.", "The leader lets you in at experience level 14 with an alignment record of at least 20."]}
    />
    <dl class="facts">
      <dt>Home</dt>
      <dd>{capitalize(quest.home)}</dd>
      <dt>Leader</dt>
      <dd>{@render monsterLink(quest.leader)}</dd>
      <dt>Guardians</dt>
      <dd>{@render monsterLink(quest.guardian)}</dd>
      <dt>Goal</dt>
      <dd>{capitalize(quest.goal)}</dd>
      <dt>Nemesis</dt>
      <dd>{@render monsterLink(quest.nemesis)}</dd>
      <dt>Enemies</dt>
      <dd><span>{#each quest.enemies as enemy, index}{index ? ", " : ""}{@render monsterLink(enemy)}{/each}</span></dd>
      {#if quest.enemyKinds.length}
        <dt>Also</dt>
        <dd>Other monsters of the {listWithAnd(quest.enemyKinds)} kinds</dd>
      {/if}
      {#if quest.artifact}
        <dt>Artifact</dt>
        <dd>{quest.artifact}</dd>
      {/if}
    </dl>
    <Sources refs="Quest · dat/dungeon.lua The Quest · include/quest.h MIN_QUEST_LEVEL · src/quest.c ok_to_quest()" />
    {#key role.code}
      <Tabs label="Quest levels">
        {#each questMaps as stage}
          <TabPanel name={stage.title}>
            <h4>{stage.title}</h4>
            <LevelMap level={stage.level} label="Map of the {role.name} quest's {stage.title.toLowerCase()}" />
          </TabPanel>
        {/each}
      </Tabs>
    {/key}
    <FactList facts={["The levels between these three are random."]} />

    <h2>Rank titles</h2>
    <div class="table-wrap">
      <table class="ranks">
        <thead>
          <tr><th class="num">Levels</th><th>Title</th></tr>
        </thead>
        <tbody>
          {#each role.ranks as { title, femaleTitle }, index}
            <tr>
              <td class="num">{RANK_LEVELS[index]}</td>
              <td>{title}{femaleTitle ? ` / ${femaleTitle}` : ""}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
    <Sources refs="Rank · src/botl.c rank_of()" />
  </div>
{/if}

<style>
  .role-heading { display: flex; align-items: center; gap: 0.6rem; }
  .role-heading :global(.tile) { background-color: #000; }
  .skills { display: grid; grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr)); gap: 0 1.6rem; max-width: 42rem; }
  .skills table { margin: 0.4rem 0 1rem; }
  table.kit { margin-bottom: 0.6rem; }
  table.ranks { width: auto; min-width: 20rem; }
</style>
