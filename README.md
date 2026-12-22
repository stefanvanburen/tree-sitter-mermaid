# tree-sitter-mermaid

A tolerant Tree-sitter grammar for Mermaid diagrams, forked from [pappasam/tree-sitter-mermaid](https://github.com/pappasam/tree-sitter-mermaid).

The parser is designed for editor tooling first: highlighting, navigation, folding, and indentation should keep working when a diagram contains newer or partially-supported Mermaid syntax. Every diagram type in Mermaid 12.3.0 is parsed with structure, and unknown lines remain as `unknown_statement` nodes instead of poisoning the whole tree.

## Design

- Common Mermaid frontmatter, directives, comments, titles, and accessibility statements are shared across diagram types.
- Flowchart statements have explicit structure for headers, directions, subgraphs, node/edge chains, `classDef`, `class`, `style`, `linkStyle`, and `click`.
- Flowchart shape and edge metadata accepts multiline values and quoted braces, including current shape names and edge animation options such as `step`.
- Sankey CSV links, XY chart axes and series, and Ishikawa labels have diagram-scoped semantic nodes. XY charts support orientation, series names, and per-point labels.
- Architecture supports alignment statements and labeled edges. Sequence diagrams support participant metadata, numbered sequences, activation markers, half-arrows, and central connections.
- Class, state, ER, and Gantt diagrams have explicit structure for all of their statements. Text that Mermaid accepts freely, such as an unusual class member, is kept as text.
- Subgraphs, sequence blocks such as `loop` and `alt`, class bodies, composite states, and the other nesting constructs each have a node spanning the whole block, for folding and indentation.

## Upstream compatibility

Syntax was reviewed against Mermaid **12.3.0** and the upstream repository at [`e5fdf81d2`](https://github.com/mermaid-js/mermaid/commit/e5fdf81d222d9e011ca75d9e4363f3bd7bf99616) (2026-11-16). This is editor-oriented coverage, not a claim of full Mermaid validation or rendering compatibility.

CI checks that every example in Mermaid's docs parses completely, except for two that have mistakes in them. To run the check against a Mermaid checkout:

```sh
python3 scripts/check-docs.py ../mermaid/packages/mermaid/src/docs
```

Focused compatibility examples live in `test/corpus/current.txt`; `examples/all-diagram-types.mmd` exercises every recognized header and the highlight queries together.

## Development

```sh
make tests
```

This regenerates the checked-in parser, runs the corpus and highlight tests, and checks parsing and all queries against the example suite.

[`prek`](https://prek.j178.dev) can run the same checks, and check the queries with [`ts_query_ls`](https://github.com/ribru17/ts_query_ls), on each commit: `prek install`.

Neovim can consume the generated `src/parser.c` and the `queries/` directory.

## Usage in Neovim

To use this parser with [nvim-treesitter](https://github.com/nvim-treesitter/nvim-treesitter), add the following to your `init.lua`:

```lua
vim.api.nvim_create_autocmd("User", {
  pattern = "TSUpdate",
  callback = function()
    local parsers = require("nvim-treesitter.parsers")
    parsers.mermaid = {
      ---@diagnostic disable-next-line: missing-fields
      install_info = {
        url = "https://github.com/stefanvanburen/tree-sitter-mermaid",
        branch = "main",
        queries = "queries",
      },
      tier = 4,
    }
  end,
})
```

When you run `:TSUpdate`, your editor will install and use this parser for mermaid. You'll also need to call `vim.treesitter.start()` within your mermaid file. I do this with a `ftplugin`:

```lua
-- ftplugin/mermaid.lua
vim.bo.commentstring = "%% %s"
vim.bo.comments = ":%%"
vim.bo.indentexpr = "v:lua.require'nvim-treesitter'.indentexpr()"
vim.treesitter.start()
```
