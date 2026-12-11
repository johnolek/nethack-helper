<script lang="ts">
  import { OBJECTS, type GameObject } from "../lib/objects";
  import { percent } from "../lib/text";

  // HARDGEM() in include/objects.h
  const HARD_MOHS = 8;

  /** Every color a gem or piece of glass can be, with the real gems of that color, most valuable first */
  function colors() {
    const stonesByColor = new Map<string, GameObject[]>();
    for (const object of OBJECTS) {
      if (object.class !== "gem" || !object.look || object.look === "gray") continue;
      stonesByColor.set(object.look, [...(stonesByColor.get(object.look) ?? []), object]);
    }
    return [...stonesByColor.entries()]
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([color, stones]) => {
        const glass = stones.find((stone) => stone.material === "glass");
        const total = stones.reduce((sum, stone) => sum + stone.probability, 0);
        return {
          color,
          gems: stones.filter((stone) => stone.material !== "glass").sort((a, b) => b.cost - a.cost),
          glassChance: glass ? percent((100 * glass.probability) / total) : "0%",
        };
      });
  }
</script>

<div class="wide">
  <div class="table-wrap">
    <table>
      <thead>
        <tr><th>Color</th><th>Real gems of that color, with base price in zorkmids (zm)</th><th class="num">Chance it is glass</th></tr>
      </thead>
      <tbody>
        {#each colors() as { color, gems, glassChance }}
          <tr>
            <td class="name">{color}</td>
            <td>
              <span class="chips">
                {#each gems as gem}
                  {@const hard = gem.hardness! >= HARD_MOHS}
                  <span class="chip">{gem.name}<small class="mute">{gem.cost} zm{hard ? ", hard" : ""}</small></span>
                {/each}
              </span>
            </td>
            <td class="num">{glassChance}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
</div>
