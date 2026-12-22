(diagram_type) @keyword

(direction) @constant

[
  "title"
  "accTitle"
  "accDescr"
] @keyword

(title_statement
  text: (line_text) @string)

(accessibility_title_statement
  text: (line_text) @string)

(accessibility_description_statement
  text: (line_text) @string)

(accessibility_description_statement
  block: (brace_text) @string)

(directive) @attribute

(comment) @comment @spell

(frontmatter_delimiter) @keyword.directive

[
  "direction"
  "subgraph"
  "end"
  "classDef"
  "class"
  "state"
  "note"
  "for"
  "style"
  "linkStyle"
  "interpolate"
  "click"
  "href"
  "call"
] @keyword

(flow_node
  id: (identifier) @variable)

(standalone_flow_node
  id: (identifier) @variable)

(class_def_statement
  name: (identifier) @type)

(flow_diagram
  (flow_statement
    (class_statement
      targets: (identifier_list
        (identifier) @variable)
      class_name: (identifier) @type)))

(style_statement
  target: (identifier) @variable)

(link_style_statement
  target: (number_list
    (number) @number))

(link_style_statement
  target: "default" @constant)

(click_statement
  target: (identifier) @variable)

(subgraph_statement
  id: (identifier) @module)

(class_annotation
  ":::" @punctuation.special
  name: (identifier) @type)

(style_property
  name: (style_property_name) @property
  ":" @punctuation.delimiter
  value: (style_value) @string.special)

(flow_edge
  operator: (arrow) @operator)

(flow_edge
  operator: (arrow_start) @operator
  operator_end: (arrow) @operator)

(edge_id
  id: (identifier) @label)

(edge_label
  text: (_) @string)

(flow_edge_statement
  "&" @operator)

(label_text
  "\"" @string)

(shape_data) @attribute

[
  "["
  "]"
  "("
  ")"
  "{"
  "}"
  "[["
  "]]"
  "(("
  "))"
  "((("
  ")))"
  "(["
  "])"
  "[("
  ")]"
  "{{"
  "}}"
  "[/"
  "/]"
  "[\\"
  "\\]"
  ">"
] @punctuation.bracket

[
  "group"
  "service"
  "junction"
  "in"
  "complex"
  "complicated"
  "clear"
  "chaotic"
  "confusion"
  "entity"
  "data"
  "dateFormat"
  "section"
  "after"
  "gwt"
  "tf"
  "timeframe"
  "rf"
  "resetframe"
  "commit"
  "branch"
  "merge"
  "checkout"
  "switch"
  "cherry-pick"
  "showInfo"
  "showData"
  "quadrant"
  "axis"
  "curve"
  "showLegend"
  "ticks"
  "max"
  "min"
  "graticule"
  "size"
  "evolution"
  "anchor"
  "component"
  "label"
  "evolve"
  "pipeline"
  "note"
  "annotations"
  "annotation"
  "accelerator"
  "deaccelerator"
] @keyword

(architecture_group_statement
  id: (identifier) @module)

(architecture_group_statement
  parent: (identifier) @module)

(architecture_service_statement
  id: (identifier) @variable)

(architecture_service_statement
  parent: (identifier) @module)

(architecture_junction_statement
  id: (identifier) @variable)

(architecture_junction_statement
  parent: (identifier) @module)

(architecture_edge_statement
  source: (identifier) @variable
  edge: (architecture_arrow) @operator
  target: (identifier) @variable)

(architecture_icon) @attribute

(architecture_group_marker) @attribute

(architecture_title) @string

(architecture_alignment_statement
  "align" @keyword
  member: (identifier) @variable)

(architecture_alignment_direction) @constant

(architecture_port) @constant

(ishikawa_label) @string

(c4_statement
  function: (identifier) @function)

(c4_boundary
  function: (identifier) @function)

(c4_argument_list
  (identifier) @variable)

(c4_argument_list
  (number) @number)

(c4_argument_list
  (quoted_string) @string)

(c4_argument_text) @string

(c4_named_argument
  "$" @punctuation.special
  name: (identifier) @property
  "=" @operator
  value: (quoted_string) @string)

(cynefin_statement
  item: (quoted_string) @string)

(sankey_field) @string

(sankey_number) @number

(sankey_link_statement
  value: (sankey_quoted_field) @number)

(sankey_link_statement
  "," @punctuation.delimiter)

(xychart_orientation) @constant

(xychart_axis_name) @keyword

(xychart_plot_kind) @keyword

(xychart_text) @string

(xychart_number) @number

(xychart_range
  "-->" @operator)

(class_note_statement
  target: (identifier) @type)

(class_note_text
  "\"" @punctuation.delimiter)

(class_note_text_fragment) @string

(class_relationship_statement
  source: (identifier) @type
  operator: (class_relationship_operator) @operator
  target: (identifier) @type)

(class_member_statement
  class: (identifier) @type)

(class_block
  name: (identifier) @type)

(class_entity_statement
  name: (identifier) @type)

(class_note_statement
  target: (class_literal_name) @type)

(class_literal_name) @type

(class_generic) @type

(class_array_suffix) @punctuation.bracket

(class_block
  label: (square_label
    (label_text) @string))

(class_entity_statement
  label: (square_label
    (label_text) @string))

(class_relationship_statement
  source_cardinality: (quoted_string) @string)

(class_relationship_statement
  target_cardinality: (quoted_string) @string)

(class_relationship_statement
  ":" @punctuation.delimiter)

(class_relationship_statement
  label: (line_text) @string)

(class_stereotype
  "<<" @punctuation.special
  name: (identifier) @attribute
  ">>" @punctuation.special)

(class_stereotype_statement
  class: (identifier) @type)

(class_namespace
  "namespace" @keyword
  name: (identifier) @module)

(class_link_statement
  [
    "callback"
    "link"
  ] @keyword
  target: (identifier) @type)

(class_link_statement
  link_target: _ @constant)

(class_css_class_statement
  "cssClass" @keyword
  class_name: (identifier) @type)

(class_member
  (class_visibility) @operator)

(class_classifier) @operator

(class_property
  visibility: (class_visibility) @operator)

(class_property
  type: (identifier) @type)

(class_property
  name: (identifier) @property)

(class_method
  visibility: (class_visibility) @operator)

(class_method
  type: (identifier) @type)

(class_method
  name: (identifier) @function)

(er_relationship_statement
  source: (identifier) @type)

(er_relationship_statement
  target: (identifier) @type)

((er_relationship_statement
  source: (quoted_string) @type)
  (#set! priority 110))

((er_relationship_statement
  target: (quoted_string) @type)
  (#set! priority 110))

(er_relationship_operator) @operator

(er_cardinality) @keyword

(er_relationship_word) @keyword

(er_relationship_statement
  ":" @punctuation.delimiter)

(er_relationship_statement
  label: (_) @string)

(er_entity_statement
  name: (identifier) @type)

((er_entity_statement
  name: (quoted_string) @type)
  (#set! priority 110))

(er_entity_block
  name: (identifier) @type)

((er_entity_block
  name: (quoted_string) @type)
  (#set! priority 110))

(er_entity_alias
  text: (_) @string)

(er_entity_attribute_statement
  type: (identifier) @type)

(er_entity_attribute_statement
  "?" @operator)

(er_entity_attribute_statement
  name: (identifier) @property)

(er_attribute_key) @constant

(er_entity_attribute_statement
  comment: (quoted_string) @string)

(gantt_date_format_statement
  format: (gantt_date_format) @string.special)

(gantt_setting_statement
  setting: _ @keyword)

(gantt_setting_statement
  day: (identifier) @constant)

(gantt_setting_value) @string.special

(gantt_section_statement
  name: (gantt_section_name) @module)

(gantt_task_statement
  [
    ":"
    ","
  ] @punctuation.delimiter)

(gantt_task_statement
  "until" @keyword)

(gantt_task_statement
  label: (gantt_task_label) @string)

(gantt_task_statement
  status: (gantt_task_status) @keyword)

(gantt_task_statement
  id: (identifier) @label)

(gantt_task_statement
  date: (gantt_date) @number)

(gantt_task_statement
  duration: (gantt_duration) @number)

(gantt_task_statement
  dependency: (identifier) @label)

(git_option
  name: (git_option_name) @property)

(git_option
  ":" @punctuation.delimiter)

((git_option
  name: (git_option_name) @_git_option_name
  value: (quoted_string) @string)
  (#eq? @_git_option_name "msg"))

((git_option
  name: (git_option_name) @_git_option_name
  value: (number) @number)
  (#eq? @_git_option_name "order"))

((git_option
  name: (git_option_name) @_git_option_name
  value: [
    (identifier)
    (quoted_string)
  ] @label)
  (#any-of? @_git_option_name "id" "tag" "parent"))

((git_option
  name: (git_option_name) @_git_option_name
  value: (identifier) @constant)
  (#eq? @_git_option_name "type"))

((git_graph_statement
  name: (identifier) @label)
  (#set! priority 110))

((git_graph_statement
  name: (quoted_string) @label)
  (#set! priority 110))

((git_graph_statement
  branch: (identifier) @label)
  (#set! priority 110))

((git_graph_statement
  branch: (quoted_string) @label)
  (#set! priority 110))

(journey_section_statement
  name: (journey_section_name) @module)

(journey_task_statement
  label: (journey_task_label) @string)

(journey_task_statement
  score: (number) @number)

(journey_task_statement
  actor: (identifier) @variable)

(mindmap_root_keyword) @keyword

(mindmap_icon_marker) @keyword

(mindmap_icon_name) @attribute

(mindmap_label
  (mindmap_label_fragment) @string)

(mindmap_label
  (quoted_string) @string)

(mindmap_id) @variable

(mindmap_class_statement
  ":::" @punctuation.special
  class: (mindmap_class_name) @type)

(packet_statement
  label: (quoted_string) @string)

(pie_statement
  label: (quoted_string) @string
  value: (number) @number)

(quadrant_axis_statement
  axis: (quadrant_axis_name) @keyword
  from: (quadrant_axis_text) @string
  (quadrant_axis_arrow) @operator
  to: (quadrant_axis_text) @string)

(quadrant_section_statement
  number: (number) @constant
  label: (quadrant_text) @string)

(quadrant_point_statement
  label: (quadrant_point_label) @variable
  x: (number) @number
  y: (number) @number)

(radar_axis
  name: (identifier) @variable)

(radar_curve
  name: (identifier) @variable)

(radar_option
  name: (radar_option_name) @property)

(radar_option
  value: (number) @number)

(radar_option
  value: (boolean) @boolean)

(radar_option
  value: [
    "circle"
    "polygon"
  ] @constant)

((requirement_block
  kind: (requirement_kind) @keyword
  name: [
    (identifier)
    (quoted_string)
  ] @label)
  (#set! priority 110))

((requirement_property_statement
  name: (requirement_property_name) @property
  ":" @punctuation.delimiter
  value: [
    (requirement_property_value)
    (quoted_string)
  ] @string)
  (#set! priority 110))

((requirement_property_statement
  name: (requirement_property_name) @property
  value: (requirement_id) @label)
  (#set! priority 111))

((requirement_relationship_statement
  source: [
    (identifier)
    (quoted_string)
  ] @label
  operator: (requirement_relationship_operator) @operator
  relationship: (requirement_relationship_type) @keyword
  target: [
    (identifier)
    (quoted_string)
  ] @label)
  (#set! priority 110))

(sequence_message_statement
  source: (sequence_actor) @variable
  arrow: (sequence_arrow) @operator
  target: (sequence_actor) @variable)

(sequence_participant_keyword) @keyword

(sequence_participant_statement
  name: (sequence_actor) @variable)

(sequence_as_keyword) @keyword

(sequence_autonumber_keyword) @keyword

(sequence_autonumber_off) @keyword

(sequence_activation) @operator

(sequence_connection) @operator

(sequence_loop_keyword) @keyword

(sequence_block_keyword) @keyword

(sequence_branch_keyword) @keyword

(sequence_activation_keyword) @keyword

(sequence_create_keyword) @keyword

(sequence_destroy_keyword) @keyword

(sequence_link_keyword) @keyword

(sequence_activation_statement
  target: (sequence_actor) @variable)

(sequence_destroy_statement
  target: (sequence_actor) @variable)

(sequence_link_statement
  target: (sequence_actor) @variable)

(sequence_note_keyword) @keyword

(sequence_of_keyword) @keyword

(sequence_message_text_fragment) @string

(sequence_note_statement
  target: (sequence_actor_list
    (sequence_actor) @variable))

(sequence_note_side_position) @keyword

(sequence_note_over_position) @keyword

(state_declaration_statement
  name: (identifier) @type)

(state_block
  name: (identifier) @type)

(state_statement
  name: (identifier) @type)

(state_statement
  ":" @punctuation.delimiter)

(state_statement
  description: (state_transition_label) @string)

(state_kind) @attribute

(state_declaration_statement
  "as" @keyword)

(state_block
  "as" @keyword)

(state_note_statement
  "as" @keyword)

(state_note_statement
  target: (identifier) @type)

(state_note_statement
  name: (identifier) @type)

(state_note_statement
  ":" @punctuation.delimiter)

(state_note_block
  target: (identifier) @type)

(state_note_position) @keyword

(state_note_statement
  "of" @keyword)

(state_note_block
  "of" @keyword)

(state_note_text) @string

(state_note_end) @keyword

(state_concurrency_statement
  "--" @punctuation.special)

(state_setting_statement
  [
    "scale"
    "width"
    "hide"
    "empty"
    "description"
  ] @keyword)

(state_marker) @constant

(state_transition_statement
  source: (identifier) @type)

(state_transition_statement
  target: (identifier) @type)

(state_transition_statement
  label: (state_transition_label) @string)

(state_transition_statement
  arrow: (state_arrow) @operator)

(state_diagram
  (class_statement
    targets: (identifier_list
      (identifier) @type)
    class_name: (identifier) @type))

(timeline_section_statement
  name: (timeline_section_name) @module)

(timeline_event_statement
  time: (timeline_time) @variable)

(timeline_event_statement
  ":" @punctuation.delimiter)

(timeline_text_fragment) @string

(tree_item_statement
  name: [
    (quoted_string)
    (tree_name)
  ] @string)

(tree_branch) @punctuation.special

(treemap_item_statement
  name: (quoted_string) @string)

(treemap_item_statement
  value: (number) @number)

[
  "set"
  "union"
  "text"
] @keyword

(venn_set_statement
  set: (_) @variable)

(venn_union_statement
  set: (_) @variable)

(venn_text_statement
  set: (_) @variable)

(venn_text_statement
  text: (_) @string)

(style_statement
  set: (_) @variable)

(venn_set_statement
  size: (number) @number)

(venn_union_statement
  size: (number) @number)

(tree_icon_annotation) @attribute

(tree_description_annotation) @comment

[
  "flow"
  "global"
  "connector"
  "block"
  "columns"
  "space"
] @keyword

(agentflow_flow_statement
  id: (identifier) @module)

(agentflow_connector_statement
  id: (identifier) @module)

(block_columns_statement
  count: "auto" @constant)

(block_node
  id: (identifier) @variable)

(block_arrow_direction) @constant

(event_modeling_frame) @label

(event_modeling_type) @keyword

(event_modeling_name) @type

(event_modeling_frame_statement
  "->>" @operator)

(event_modeling_frame_statement
  data: (identifier) @label)

(event_modeling_frame_statement
  value: (brace_text) @string)

(event_modeling_data_statement
  name: (identifier) @label
  value: (brace_text) @string)

(event_modeling_note_statement
  value: (brace_text) @string)

(event_modeling_data_type) @attribute

[
  "given"
  "when"
  "then"
] @keyword

(railroad_rule
  name: (identifier) @type)

(railroad_rule
  operator: _ @operator)

(railroad_rule
  (identifier) @variable)

(railroad_operator) @operator

(railroad_function) @function

(railroad_special) @string.special

(railroad_code) @number

"actor" @keyword

(usecase_node
  id: (identifier) @variable)

(usecase_actor_statement
  id: (identifier) @variable)

(usecase_boundary_statement
  "systemBoundary" @keyword
  (usecase_node
    id: (identifier) @module)
  (#set! priority 110))

(usecase_stereotype) @attribute

(usecase_arrow) @operator

(usecase_relationship_statement
  kind: _ @keyword)

(usecase_edge_text) @string

(usecase_json_statement
  "json" @keyword
  id: (identifier) @variable
  value: (brace_text) @string)

(usecase_note_statement
  target: (identifier) @variable)

(wardley_name) @variable

(wardley_stage
  name: (wardley_name) @constant
  (#set! priority 110))

(wardley_arrow) @operator

(wardley_link_label) @string

(wardley_strategy) @attribute

(zenuml_participant_statement
  name: (identifier) @variable)

(zenuml_participant_statement
  alias: (identifier) @variable)

(zenuml_annotation) @attribute

(zenuml_message_statement
  source: (identifier) @variable
  "->" @operator
  target: (identifier) @variable)

(zenuml_message_statement
  text: (line_text) @string)

(zenuml_call_statement
  type: (identifier) @type)

(zenuml_call_statement
  variable: (identifier) @variable
  "=" @operator)

(zenuml_call_statement
  source: (identifier) @variable
  "->" @operator)

(zenuml_call_statement
  target: (identifier) @variable)

(zenuml_call_statement
  method: (identifier) @function)

(zenuml_call_statement
  "new" @keyword)

(zenuml_arguments) @variable.parameter

(zenuml_return_statement) @keyword

(zenuml_return_statement
  value: (line_text) @string
  (#set! priority 110))

(zenuml_fragment_keyword) @keyword

(quoted_string) @string

(number) @number

(boolean) @boolean

(label_text_fragment) @string

(html_tag) @tag

[
  ":"
  ","
  ";"
  "@"
  "|"
] @punctuation.delimiter
