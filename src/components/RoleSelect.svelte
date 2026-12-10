<script lang="ts" module>
  import { ROLES } from "../lib/roles";

  // A saved run holds its role as the three-letter code in lower case
  const ROLE_OPTIONS = [...ROLES].sort((a, b) => (a.name < b.name ? -1 : 1)).map((role) => ({ id: role.code.toLowerCase(), name: role.name }));

  export function roleName(id: string): string | null {
    return ROLE_OPTIONS.find((option) => option.id === id)?.name ?? null;
  }
</script>

<script lang="ts">
  interface Props {
    value: string;
    label: string;
    onchange?: () => void;
  }

  let { value = $bindable(), label, onchange }: Props = $props();
</script>

<select aria-label={label} bind:value {onchange}>
  <option value="">No role chosen</option>
  {#each ROLE_OPTIONS as option}
    <option value={option.id}>{option.name}</option>
  {/each}
</select>
