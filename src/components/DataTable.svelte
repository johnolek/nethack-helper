<script lang="ts" generics="Row">
  import type { Snippet } from "svelte";
  import { cellText, sortedRows, type Column, type SortOrder } from "../lib/table";

  interface Props {
    columns: Column<Row>[];
    rows: Row[];
    /** The order the table starts in */
    sort?: SortOrder;
    rowId?: (row: Row) => string;
    /** Draws every cell, for a table whose cells are more than text */
    cell?: Snippet<[Row, Column<Row>]>;
    /** A full-width row under each row hasBelow picks */
    below?: Snippet<[Row]>;
    hasBelow?: (row: Row) => boolean;
  }

  let { columns, rows, sort, rowId, cell, below, hasBelow }: Props = $props();

  // svelte-ignore state_referenced_locally
  let order: SortOrder | null = $state(sort ?? null);

  const ordered = $derived(sortedRows(rows, columns, order));

  function sortBy(column: Column<Row>): void {
    if (order?.key === column.key) order = { key: column.key, direction: order.direction === 1 ? -1 : 1 };
    else order = { key: column.key, direction: column.numeric ? -1 : 1 };
  }

  function sortOnKey(event: KeyboardEvent, column: Column<Row>): void {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    sortBy(column);
  }

  function ariaSort(column: Column<Row>): "ascending" | "descending" | undefined {
    if (order?.key !== column.key) return undefined;
    return order.direction > 0 ? "ascending" : "descending";
  }
</script>

<div class="table-wrap">
  <table class="rows">
    <thead>
      <tr>
        {#each columns as column (column.key)}
          {#if column.sortable === false}
            <th class={{ num: column.numeric }} scope="col">{column.label}</th>
          {:else}
            <!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
            <th
              class={["sortable", { num: column.numeric }]}
              scope="col"
              aria-sort={ariaSort(column)}
              tabindex="0"
              onclick={() => sortBy(column)}
              onkeydown={(event) => sortOnKey(event, column)}>{column.label}</th
            >
          {/if}
        {/each}
      </tr>
    </thead>
    <tbody>
      {#each ordered as row}
        {@const rowHasBelow = !!below && (!hasBelow || hasBelow(row))}
        <tr id={rowId?.(row)} class={{ "has-below": rowHasBelow }}>
          {#each columns as column (column.key)}
            <td class={[column.cellClass, { num: column.numeric }]}>
              {#if cell}{@render cell(row, column)}{:else}{cellText(column, row)}{/if}
            </td>
          {/each}
        </tr>
        {#if rowHasBelow}
          <tr class="below"><td colspan={columns.length}>{@render below!(row)}</td></tr>
        {/if}
      {:else}
        <tr><td colspan={columns.length} class="empty">Nothing matches.</td></tr>
      {/each}
    </tbody>
  </table>
</div>
