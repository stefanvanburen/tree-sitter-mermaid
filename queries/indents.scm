; The body of a diagram, under its header
((diagram) @indent.begin
  (#set! indent.immediate 1))

([
  (subgraph_block)
  (agentflow_block)
  (block_group)
  (usecase_boundary)
  (sequence_block)
  (c4_boundary)
  (class_block)
  (class_namespace)
  (state_block)
  (state_note_block)
  (er_entity_block)
  (requirement_block)
  (wardley_pipeline)
  (zenuml_block)
] @indent.begin
  (#set! indent.immediate 1))

; Lines that start the next branch of a block, or close it
[
  (sequence_branch_statement)
  (end_statement)
  (state_note_end)
] @indent.branch

[
  (c4_boundary
    "}" @indent.branch)
  (class_block
    "}" @indent.branch)
  (class_namespace
    "}" @indent.branch)
  (state_block
    "}" @indent.branch)
  (er_entity_block
    "}" @indent.branch)
  (requirement_block
    "}" @indent.branch)
  (wardley_pipeline
    "}" @indent.branch)
  (zenuml_block
    "}" @indent.branch)
]

; A new line after a closed block belongs to the block's parent
[
  (end_statement)
  (state_note_end)
] @indent.dedent

[
  (c4_boundary
    "}" @indent.dedent)
  (class_block
    "}" @indent.dedent)
  (class_namespace
    "}" @indent.dedent)
  (state_block
    "}" @indent.dedent)
  (er_entity_block
    "}" @indent.dedent)
  (requirement_block
    "}" @indent.dedent)
  (wardley_pipeline
    "}" @indent.dedent)
  (zenuml_block
    "}" @indent.dedent)
]

; An unclosed class, entity, or note is an error, so keep the previous line's indent
(ERROR) @indent.auto
