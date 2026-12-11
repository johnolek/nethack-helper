<script lang="ts">
  // One row per property you can have as an intrinsic, with the corpses, roles, races and worn items that give it
  import { monsterHref } from "../lib/monsters";
  import { fullName, itemHref } from "../lib/objects";
  import { corpsesGiving, crowningGives, INTRINSIC_PROPERTIES, itemsGiving, racesGaining, rolesGaining } from "../lib/property-sources";
  import { roleHref } from "../lib/roles";
  import { capitalize, percent } from "../lib/text";

  interface InnateSource {
    name: string;
    href: string | null;
    level: number;
  }

  function innateSources(property: string): InnateSource[] {
    const roles = rolesGaining(property).map(({ role, level }) => ({ name: role.name, href: roleHref(role), level }));
    const races = racesGaining(property).map(({ race, level }) => ({ name: capitalize(race), href: null, level }));
    return [...roles, ...races];
  }

  function levelText(level: number): string {
    return level > 1 ? ` (level ${level})` : "";
  }
</script>

<div class="table-wrap">
  <table>
    <thead>
      <tr><th>Property</th><th>Corpse</th><th>Role or race</th><th>Worn item</th><th>Crowning</th></tr>
    </thead>
    <tbody>
      {#each INTRINSIC_PROPERTIES as property}
        <tr>
          <td class="name">{capitalize(property)}</td>
          <td class="corpses">
            {#each corpsesGiving(property) as { monster, chance }, index}{index ? ", " : ""}<a href={monsterHref(monster)}>{monster.name}</a>&nbsp;{percent(chance)}{/each}
          </td>
          <td>
            {#each innateSources(property) as { name, href, level }, index}{index ? ", " : ""}{#if href}<a {href}>{name}</a>{:else}{name}{/if}{levelText(level)}{/each}
          </td>
          <td>
            {#each itemsGiving(property) as item, index}{index ? ", " : ""}<a href={itemHref(item)}>{fullName(item)}</a>{/each}
          </td>
          <td>{crowningGives(property) ? "Yes" : ""}</td>
        </tr>
      {/each}
    </tbody>
  </table>
</div>

<style>
  /* Keeps a few names to a line on a phone */
  .corpses { min-width: 14rem; }
</style>
