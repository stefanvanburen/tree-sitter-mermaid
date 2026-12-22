(subgraph_statement) @fold

(er_entity_block) @fold

(class_block) @fold

(class_namespace) @fold

(state_block) @fold

(state_note_block) @fold

((unknown_statement) @fold
  (#match? @fold "^[[:space:]]*(loop|rect|opt|alt|par|critical|break|box|section|pipeline)\\b"))
