# Vue + TypeScript + Vite — TanStack Table Datagrid

A virtualized datagrid built with [Vue 3](https://vuejs.org/), [TanStack Table](https://tanstack.com/table) and [TanStack Virtual](https://tanstack.com/virtual). Ported from the original React implementation.

## Features

- **10,000 rows** rendered with row **and** column virtualization (`@tanstack/vue-virtual`)
- **Column resizing** (drag the right edge of any header)
- **Fixed / pinned columns** — pin left or right from a header or the reorder modal
- **Global search** across all columns
- **Show / hide columns** via the toggle dropdown
- **Sorting** (click a header)
- **Column reordering** via drag & drop (`vue-draggable-plus`)
- **Inline editable cells** (click a cell to edit)

## Scripts

```bash
npm install      # install dependencies
npm run dev      # start the Vite dev server
npm run build    # type-check (vue-tsc) + production build
npm run preview  # preview the production build
npm run lint     # lint with ESLint (eslint-plugin-vue)
npm run deploy   # publish dist/ to GitHub Pages
```

## Project structure

```
src/
  main.ts                        app entry
  App.vue                        root component
  VirtualizedTable.vue           table shell: state, virtualizers, layout
  components/
    HeaderCell.vue               header: sort, pin buttons, resize handle
    BodyCell.vue                 a single body cell (renders the column's cell)
    EditableCell.vue             click-to-edit cell
    TableControls.vue            title, search, column toggle, stats
    ColumnReorderModal.vue       drag-and-drop column reordering + pinning
  composables/
    useTableColumns.ts           column definitions
    useColumnOrganization.ts     pinned-left / center / pinned-right + pin handlers
  types/Employee.ts              row data type
  utils/dataGenerator.ts         demo data generator
```

## Notes on the Vue port

- The TanStack table uses the controlled-state pattern: reactive `ref`s are exposed
  through `state` getters and written back in the `onXChange` handlers.
- `<FlexRender>` replaces React's `flexRender()` for rendering header/cell templates.
- Row and column virtualizers are driven by `computed()` option objects so they react
  to data, visibility and sizing changes.
