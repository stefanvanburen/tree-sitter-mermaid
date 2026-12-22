; The body of a diagram, under its header
((diagram) @indent.begin
  (#set! indent.immediate 1))

([
  (subgraph_block)
  (sequence_block)
  (class_block)
  (class_namespace)
  (state_block)
  (state_note_block)
  (er_entity_block)
] @indent.begin
  (#set! indent.immediate 1))

; Lines that start the next branch of a block, or close it
[
  (sequence_branch_statement)
  (end_statement)
  (state_note_end)
] @indent.branch

[
  (class_block
    "}" @indent.branch)
  (class_namespace
    "}" @indent.branch)
  (state_block
    "}" @indent.branch)
  (er_entity_block
    "}" @indent.branch)
]

; A new line after a closed block belongs to the block's parent
[
  (end_statement)
  (state_note_end)
] @indent.dedent

[
  (class_block
    "}" @indent.dedent)
  (class_namespace
    "}" @indent.dedent)
  (state_block
    "}" @indent.dedent)
  (er_entity_block
    "}" @indent.dedent)
]

; An unclosed class, entity, or note is an error, so keep the previous line's indent
(ERROR) @indent.auto
