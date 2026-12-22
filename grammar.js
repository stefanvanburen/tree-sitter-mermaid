const PREC = {
  unknown: -10,
  remainder: -5,
  flow_statement: 2,
};

const typeChoice = (types) => (types.length === 1 ? types[0] : choice(...types));
const bodyItem = ($, rule) => choice(prec(1, seq($.indentation, rule)), rule);
const terminated = ($, ...rules) => seq(...rules, $._statement_end);
const keywordStatement = ($, keyword, ...rules) => terminated($, keyword, ...rules);
const keywordNameStatement = ($, keyword, nameRule) =>
  keywordStatement($, keyword, field('name', optional(nameRule)));
const bracketLabel = ($, labelRule) => seq('[', field('text', optional(labelRule)), ']');

const edgeText = ($, textRule) => choice(alias($._quoted_label_text, $.label_text), alias(textRule, $.label_text_fragment));

const diagramDefinitions = [
  {
    name: 'agentflow',
    types: ['agentflow-beta'],
    header: {direction: true},
    statements: ($) => [
      $.flow_statement,
      alias($._bare_flow_node_statement, $.flow_node_statement),
      $.agentflow_block,
      $.agentflow_connector_statement,
    ],
    strayStatements: ($) => [$.end_statement],
  },
  {
    name: 'architecture',
    types: ['architecture-beta'],
    statements: ($) => [$.architecture_statement],
  },
  {
    name: 'block',
    types: ['block', 'block-beta'],
    statements: ($) => [
      $.block_columns_statement,
      $.block_row_statement,
      $.block_group,
      $.class_def_statement,
      $.class_statement,
      $.style_statement,
    ],
    strayStatements: ($) => [$.end_statement],
  },
  {
    name: 'c4',
    types: ['c4', 'C4Component', 'C4Container', 'C4Context', 'C4Deployment', 'C4Dynamic'],
    statements: ($) => [$.c4_statement, $.c4_boundary],
  },
  {
    name: 'class',
    types: ['classDiagram', 'classDiagram-v2'],
    statements: ($) => [
      choice(
        $.class_note_statement,
        $.class_relationship_statement,
        $.class_member_statement,
        $.class_block,
        $.class_entity_statement,
        $.class_stereotype_statement,
        $.class_namespace,
        $.class_link_statement,
        $.class_css_class_statement,
        $.flow_direction_statement,
        $.class_def_statement,
        $.style_statement,
        $.click_statement,
      ),
    ],
  },
  {
    name: 'cynefin',
    types: ['cynefin-beta'],
    statements: ($) => [$.cynefin_statement],
  },
  {
    name: 'er',
    types: ['erDiagram'],
    statements: ($) => [
      choice(
        $.er_entity_block,
        $.er_entity_statement,
        $.er_relationship_statement,
        $.flow_direction_statement,
        alias($.er_subgraph_block, $.subgraph_block),
        $.class_def_statement,
        $.class_statement,
        $.style_statement,
      ),
    ],
    strayStatements: ($) => [$.end_statement],
  },
  {
    name: 'event_modeling',
    types: ['eventmodeling'],
    statements: ($) => [
      $.event_modeling_frame_statement,
      $.event_modeling_entity_statement,
      $.event_modeling_data_statement,
      $.event_modeling_note_statement,
      $.event_modeling_gwt_statement,
      $.event_modeling_gwt_step_statement,
      alias($._slash_comment, $.comment),
    ],
  },
  {
    name: 'flow',
    types: ['flowchart', 'flowchart-elk', 'flowchart-v2', 'graph', 'swimlane-beta'],
    header: {direction: true},
    statements: ($) => [
      $.flow_statement,
      alias($._bare_flow_node_statement, $.flow_node_statement),
      $.subgraph_block,
    ],
    strayStatements: ($) => [$.end_statement],
  },
  {
    name: 'gantt',
    types: ['gantt'],
    statements: ($) => [
      choice(
        $.gantt_date_format_statement,
        $.gantt_setting_statement,
        $.gantt_section_statement,
        $.gantt_task_statement,
        $.click_statement,
      ),
    ],
  },
  {
    name: 'git_graph',
    types: ['gitGraph'],
    header: {direction: true},
    statements: ($) => [$.git_graph_statement],
  },
  {
    name: 'info',
    types: ['info'],
    statements: ($) => [$.info_statement],
  },
  {
    name: 'journey',
    types: ['journey'],
    statements: ($) => [choice($.journey_section_statement, $.journey_task_statement)],
  },
  {
    name: 'ishikawa',
    types: ['ishikawa', 'ishikawa-beta'],
    statements: ($) => [$.ishikawa_statement],
  },
  {
    name: 'kanban',
    types: ['kanban', 'kanban-beta'],
    statements: ($) => [$.kanban_item_statement, $.mindmap_icon_statement, $.mindmap_class_statement],
  },
  {
    name: 'mindmap',
    types: ['mindmap'],
    statements: ($) => [$.mindmap_statement],
  },
  {
    name: 'packet',
    types: ['packet', 'packet-beta'],
    statements: ($) => [$.packet_statement],
  },
  {
    name: 'pie',
    types: ['pie'],
    header: {showData: true, titled: true},
    statements: ($) => [$.pie_statement],
  },
  {
    name: 'quadrant',
    types: ['quadrantChart'],
    statements: ($) => [
      $.quadrant_axis_statement,
      $.quadrant_section_statement,
      $.quadrant_point_statement,
      $.class_def_statement,
    ],
  },
  {
    name: 'radar',
    types: ['radar-beta'],
    statements: ($) => [$.radar_statement],
  },
  {
    name: 'requirement',
    types: ['requirementDiagram'],
    statements: ($) => [
      $.requirement_statement,
      $.flow_direction_statement,
      $.class_def_statement,
      $.class_statement,
      $.style_statement,
    ],
  },
  {
    name: 'railroad',
    types: ['railroad-beta'],
    statements: ($) => [
      alias($.railroad_function_rule, $.railroad_rule),
      alias($._railroad_comment, $.comment),
    ],
  },
  {
    name: 'railroad_syntax',
    types: ['railroad-abnf-beta', 'railroad-ebnf-beta', 'railroad-peg-beta'],
    statements: ($) => [$.railroad_rule, alias($._railroad_comment, $.comment)],
  },
  {
    name: 'sankey',
    types: ['sankey', 'sankey-beta'],
    statements: ($) => [$.sankey_link_statement, alias($._sankey_unknown_statement, $.unknown_statement)],
  },
  {
    name: 'sequence',
    types: ['sequenceDiagram'],
    statements: ($) => [
      choice(
        $.sequence_participant_statement,
        $.sequence_autonumber_statement,
        $.sequence_block,
        $.sequence_branch_statement,
        $.sequence_activation_statement,
        $.sequence_destroy_statement,
        $.sequence_link_statement,
        $.sequence_note_statement,
        $.sequence_message_statement,
      ),
    ],
    strayStatements: ($) => [$.end_statement],
  },
  {
    name: 'state',
    types: ['stateDiagram', 'stateDiagram-v2'],
    statements: ($) => [
      choice(
        $.flow_direction_statement,
        $.class_def_statement,
        $.class_statement,
        $.style_statement,
        $.click_statement,
        $.state_declaration_statement,
        $.state_block,
        $.state_statement,
        $.state_transition_statement,
        $.state_note_statement,
        $.state_note_block,
        $.state_concurrency_statement,
        $.state_setting_statement,
      ),
    ],
  },
  {
    name: 'timeline',
    types: ['timeline'],
    header: {direction: true},
    statements: ($) => [$.timeline_statement],
  },
  {
    name: 'tree',
    types: ['treeView-beta'],
    statements: ($) => [$.tree_statement],
    indentStatements: false,
  },
  {
    name: 'treemap',
    types: ['treemap', 'treemap-beta'],
    statements: ($) => [$.treemap_item_statement, $.class_def_statement],
  },
  {
    name: 'usecase',
    types: ['usecase-beta'],
    statements: ($) => [
      $.flow_direction_statement,
      $.usecase_actor_statement,
      $.usecase_statement,
      $.usecase_relationship_statement,
      $.usecase_boundary,
      $.usecase_json_statement,
      $.usecase_note_statement,
      $.class_def_statement,
      $.class_statement,
      $.style_statement,
    ],
    strayStatements: ($) => [$.end_statement],
  },
  {
    name: 'venn',
    types: ['venn-beta'],
    statements: ($) => [
      $.venn_set_statement,
      $.venn_union_statement,
      $.venn_text_statement,
      alias($.venn_style_statement, $.style_statement),
    ],
  },
  {
    name: 'wardley',
    types: ['wardley-beta'],
    statements: ($) => [$.wardley_statement],
  },
  {
    name: 'xychart',
    types: ['xychart', 'xychart-beta'],
    header: {orientation: true},
    statements: ($) => [$.xychart_axis_statement, $.xychart_plot_statement],
  },
  {
    name: 'zenuml',
    types: ['zenuml'],
    statements: ($) => [
      $.zenuml_participant_statement,
      $.zenuml_message_statement,
      $.zenuml_call_statement,
      $.zenuml_return_statement,
      $.zenuml_fragment_statement,
      alias($._slash_comment, $.comment),
    ],
  },
];

const diagramParseOrder = [
  'flow',
  'agentflow',
  'architecture',
  'block',
  'c4',
  'class',
  'cynefin',
  'er',
  'event_modeling',
  'gantt',
  'git_graph',
  'info',
  'journey',
  'ishikawa',
  'kanban',
  'mindmap',
  'packet',
  'pie',
  'quadrant',
  'radar',
  'railroad',
  'railroad_syntax',
  'requirement',
  'sankey',
  'sequence',
  'state',
  'timeline',
  'tree',
  'treemap',
  'usecase',
  'venn',
  'wardley',
  'xychart',
  'zenuml',
];

const scopedDiagramDefinitions = diagramParseOrder.map((name) =>
  diagramDefinitions.find((definition) => definition.name === name)
);

// A type that reads as a word is a keyword, so that `graphA` or `blocked` can name a
// node. The others need a precedence over the hyphenated names they also match.
const diagramType = (type) => (/^\w+$/.test(type) ? type : token(prec(20, type)));

const diagramRuleName = (definition) => `${definition.name}_diagram`;
const diagramHeaderRuleName = (definition) => `${definition.name}_diagram_header`;
const diagramItemRuleName = (definition) => `_${definition.name}_diagram_item`;
const diagramTypeRuleName = (definition) => `${definition.name}_diagram_type`;

const diagramHeader = ($, typeRule, options = {}) =>
  seq(
    field('type', alias(typeRule, $.diagram_type)),
    ...(options.direction ? [optional(field('direction', $.direction))] : []),
    ...(options.showData ? [optional('showData')] : []),
    ...(options.orientation ? [optional(field('orientation', $.xychart_orientation))] : []),
    ...(options.titled
      ? [choice(seq(optional(':'), $._statement_end), $.title_statement)]
      : [optional(':'), $._statement_end]),
  );

const diagramItem = ($, definition) => {
  const statementRules = definition.statements($);
  const bodyRules = definition.indentStatements === false
    ? statementRules
    : statementRules.map((rule) => bodyItem($, rule));

  return choice(
    $.directive,
    bodyItem($, $.comment),
    bodyItem($, $.common_statement),
    ...bodyRules,
    $._terminator,
  );
};

const diagramRules = Object.fromEntries(scopedDiagramDefinitions.flatMap((definition) => [
  [
    diagramRuleName(definition),
    ($) => prec.right(seq($[diagramHeaderRuleName(definition)], repeat(choice(
      $[diagramItemRuleName(definition)],
      ...(definition.strayStatements?.($) ?? []).map((rule) => bodyItem($, rule)),
    )))),
  ],
  [
    diagramHeaderRuleName(definition),
    ($) => diagramHeader($, $[diagramTypeRuleName(definition)], definition.header),
  ],
  [
    diagramTypeRuleName(definition),
    (_) => typeChoice(definition.types.map(diagramType)),
  ],
  [
    diagramItemRuleName(definition),
    ($) => diagramItem($, definition),
  ],
]));

// The closing line of a block is optional, so that a block still being typed is not
// an error. It then runs to the end of its parent. This only suits a block holding the
// same statements as its parent. A class member can be named `note`, for example, so
// without a required `}` it could also start a note.
const block = (opening, item, closing) => prec.right(seq(opening, repeat(item), optional(closing)));

const endedBlock = ($, opening, item) => block(opening, item, bodyItem($, $.end_statement));

const bracedBlock = ($, opening, item) =>
  block(seq(opening, '{'), item, seq(optional($.indentation), '}', $._statement_end));

const vennLabel = ($) => [
  optional(field('label', $.square_label)),
  optional(seq(':', field('size', $.number))),
];

module.exports = grammar({
  name: 'mermaid',

  extras: ($) => [/[ \t\f]+/],

  word: ($) => $.identifier,

  conflicts: ($) => [
    [$.standalone_flow_node, $.flow_node],
  ],

  rules: {
    source_file: ($) => repeat($._item),

    _item: ($) =>
      choice(
        $.frontmatter,
        $.directive,
        bodyItem($, $.comment),
        bodyItem($, $.diagram),
        bodyItem($, $.common_statement),
        $.unknown_statement,
        $._terminator,
      ),

    diagram: ($) =>
      choice(
        ...scopedDiagramDefinitions.map((definition) => $[diagramRuleName(definition)]),
      ),

    frontmatter: ($) =>
      seq(
        $.frontmatter_delimiter,
        $._statement_end,
        optional($.frontmatter_body),
        $.frontmatter_delimiter,
      ),

    frontmatter_delimiter: (_) => '---',

    frontmatter_body: ($) => repeat1(choice($.frontmatter_line, $._terminator)),

    frontmatter_line: ($) => seq(optional($.indentation), $.frontmatter_content),

    frontmatter_content: (_) => token(prec(-1, /[^\n\r]+/)),

    directive: (_) => token(seq('%%{', /[^%]*(%+[^}%][^%]*)*/, '}%%')),

    comment: (_) => token(seq('%%', /[^\n\r]*/)),

    ...diagramRules,

    direction: (_) => choice('TB', 'TD', 'BT', 'RL', 'LR', 'BR', '<', '>', '^', 'v'),

    common_statement: ($) =>
      choice(
        $.title_statement,
        $.accessibility_title_statement,
        $.accessibility_description_statement,
      ),

    title_statement: ($) =>
      keywordStatement($, 'title', optional(':'), optional(field('text', alias($._line_remainder, $.line_text)))),

    accessibility_title_statement: ($) =>
      keywordStatement($, 'accTitle', ':', optional(field('text', alias($._line_remainder, $.line_text)))),

    accessibility_description_statement: ($) =>
      terminated(
        $,
        'accDescr',
        choice(
          seq(':', optional(field('text', alias($._line_remainder, $.line_text)))),
          field('block', alias($._multiline_brace_text, $.brace_text)),
        ),
      ),

    flow_statement: ($) =>
      choice(
        $.flow_direction_statement,
        $.class_def_statement,
        $.class_statement,
        $.style_statement,
        $.link_style_statement,
        $.click_statement,
        $.flow_edge_statement,
        $.flow_node_statement,
      ),

    sequence_message_statement: ($) =>
      prec(5, seq(
        field('source', $.sequence_actor),
        optional($.sequence_connection),
        field('arrow', $.sequence_arrow),
        optional(field('activation', $.sequence_activation)),
        optional($.sequence_connection),
        field('target', $.sequence_actor),
        optional(seq(':', field('message', optional($.sequence_message_text)))),
        $._statement_end,
      )),

    sequence_participant_statement: ($) =>
      seq(
        optional($.sequence_create_keyword),
        $.sequence_participant_keyword,
        field('name', $.sequence_actor),
        optional($.shape_data),
        optional(seq($.sequence_as_keyword, field('alias', $.sequence_message_text))),
        $._statement_end,
      ),

    sequence_autonumber_statement: ($) => terminated($, $.sequence_autonumber_keyword,
      optional(choice($.sequence_autonumber_off, seq(field('start', $.number), optional(field('step', $.number)))))),

    sequence_autonumber_off: (_) => token(prec(5, 'off')),

    sequence_block: ($) =>
      endedBlock($, choice($.sequence_loop_statement, $.sequence_block_statement), $._sequence_diagram_item),

    sequence_loop_statement: ($) =>
      terminated($, $.sequence_loop_keyword, field('label', optional($.sequence_message_text))),

    sequence_block_statement: ($) =>
      terminated($, $.sequence_block_keyword, field('label', optional($.sequence_message_text))),

    sequence_branch_statement: ($) =>
      terminated($, $.sequence_branch_keyword, field('label', optional($.sequence_message_text))),

    sequence_activation_statement: ($) =>
      terminated($, $.sequence_activation_keyword, field('target', $.sequence_actor)),

    sequence_destroy_statement: ($) =>
      terminated($, $.sequence_destroy_keyword, field('target', $.sequence_actor)),

    sequence_link_statement: ($) =>
      terminated($,
        $.sequence_link_keyword,
        field('target', $.sequence_actor),
        ':',
        field('value', optional($.sequence_message_text)),
      ),

    sequence_note_statement: ($) =>
      seq(
        $.sequence_note_keyword,
        choice(
          seq(field('position', $.sequence_note_side_position), $.sequence_of_keyword),
          field('position', $.sequence_note_over_position),
        ),
        field('target', $.sequence_actor_list),
        ':',
        field('message', optional($.sequence_message_text)),
        $._statement_end,
      ),

    sequence_autonumber_keyword: (_) => token(prec(5, 'autonumber')),

    sequence_participant_keyword: (_) => token(prec(5, choice('participant', 'actor'))),

    sequence_as_keyword: (_) => 'as',

    sequence_loop_keyword: (_) => token(prec(5, 'loop')),

    sequence_block_keyword: (_) =>
      choice('alt', 'box', 'break', 'critical', 'opt', 'par', 'par_over', 'rect'),

    sequence_branch_keyword: (_) => choice('and', 'else', 'option'),

    sequence_activation_keyword: (_) => choice('activate', 'deactivate'),

    sequence_create_keyword: (_) => 'create',

    sequence_destroy_keyword: (_) => 'destroy',

    sequence_link_keyword: (_) => choice('details', 'link', 'links', 'properties'),

    sequence_note_keyword: (_) => choice('Note', 'note'),

    sequence_of_keyword: (_) => token(prec(5, 'of')),

    sequence_note_side_position: (_) => choice('left', 'right'),

    sequence_note_over_position: (_) => 'over',

    sequence_actor_list: ($) => seq($.sequence_actor, repeat(seq(',', $.sequence_actor))),

    // Names can be several words, and contain dashes that do not start an arrow.
    sequence_actor: ($) =>
      repeat1(choice($.identifier, alias($.number, $.identifier), alias($._sequence_actor_word, $.identifier))),

    sequence_arrow: (_) =>
      choice(
        '<<->>',
        '<<-->>',
        '->>',
        '-->>',
        '-x',
        '--x',
        '-X',
        '--X',
        '-)',
        '--)',
        '->',
        '-->',
        '-|\\',
        '-|/',
        '-\\\\',
        '-//',
        '--|\\',
        '--|/',
        '--\\\\',
        '--//',
        '/|-',
        '\\|-',
        '//-',
        '\\\\-',
        '/|--',
        '\\|--',
        '//--',
        '\\\\--',
      ),

    sequence_activation: (_) => choice('+', '-'),

    sequence_connection: (_) => '()',

    sequence_message_text: ($) => repeat1(choice($.html_tag, $.sequence_message_text_fragment)),

    sequence_message_text_fragment: (_) => token(prec(PREC.remainder, /([^<\n\r;#]|#(\w+;)?)+|</)),

    state_declaration_statement: ($) => terminated($, $._state_declaration),

    state_block: ($) =>
      bracedBlock($, $._state_declaration, $._state_diagram_item),

    _state_declaration: ($) =>
      seq(
        'state',
        optional(seq(field('description', $.quoted_string), 'as')),
        field('name', $._node_id),
        optional(field('kind', $.state_kind)),
      ),

    state_kind: (_) => choice('<<choice>>', '<<fork>>', '<<join>>', '[[choice]]', '[[fork]]', '[[join]]'),

    // A state on its own line, with an optional description.
    state_statement: ($) =>
      terminated($,
        field('name', $._state_reference),
        optional(seq(':', field('description', optional($.state_transition_label)))),
      ),

    _state_reference: ($) => seq(choice($.state_marker, $._node_id), optional($.class_annotation)),

    state_transition_statement: ($) =>
      seq(
        field('source', $._state_reference),
        field('arrow', $.state_arrow),
        field('target', $._state_reference),
        optional(seq(':', field('label', optional($.state_transition_label)))),
        $._statement_end,
      ),

    state_note_statement: ($) =>
      terminated($,
        'note',
        choice(
          seq($._state_note_position, ':', field('text', optional($.state_note_text))),
          seq(field('text', $.quoted_string), 'as', field('name', $._node_id)),
        ),
      ),

    state_note_block: ($) =>
      seq(
        'note',
        $._state_note_position,
        $._statement_end,
        repeat(choice(field('text', $.state_note_text), $._terminator)),
        $.state_note_end,
        $._statement_end,
      ),

    _state_note_position: ($) =>
      seq(field('position', $.state_note_position), 'of', field('target', $._node_id)),

    state_note_position: (_) => choice('left', 'right'),

    state_note_text: (_) => token(prec(PREC.remainder, /[^ \t\f\n\r;][^\n\r;]*/)),

    state_note_end: (_) => token(/end[ \t]+note/),

    state_concurrency_statement: ($) => terminated($, '--'),

    state_setting_statement: ($) =>
      terminated($, choice(seq('scale', $.number, 'width'), seq('hide', 'empty', 'description'))),

    state_marker: (_) => token('[*]'),

    state_arrow: (_) => choice('-->', '->'),

    state_transition_label: (_) => token(prec(PREC.remainder, /[^ \t\f\n\r;][^\n\r;]*/)),

    flow_direction_statement: ($) => keywordStatement($, 'direction', field('direction', $.direction)),

    subgraph_block: ($) => endedBlock($, $.subgraph_statement, $._flow_diagram_item),

    er_subgraph_block: ($) => endedBlock($, $.subgraph_statement, $._er_diagram_item),

    subgraph_statement: ($) =>
      seq(
        'subgraph',
        optional(field('id', $.identifier)),
        optional(field('label', choice($.square_label, $.quoted_string, $._line_remainder))),
        $._statement_end,
      ),

    end_statement: ($) => terminated($, 'end'),

    class_def_statement: ($) =>
      seq(
        'classDef',
        field('name', $.identifier),
        repeat(seq(',', field('name', $.identifier))),
        optional($.style_list),
        $._statement_end,
      ),

    class_statement: ($) =>
      seq(
        'class',
        field('targets', $.identifier_list),
        field('class_name', $.identifier),
        repeat(seq(',', field('class_name', $.identifier))),
        $._statement_end,
      ),

    style_statement: ($) =>
      seq(
        'style',
        field('target', $._node_id),
        repeat(seq(',', field('target', $._node_id))),
        optional($.style_list),
        $._statement_end,
      ),

    link_style_statement: ($) =>
      seq(
        'linkStyle',
        field('target', choice('default', $.number_list)),
        optional(seq('interpolate', field('interpolation', $.identifier))),
        optional($.style_list),
        $._statement_end,
      ),

    click_statement: ($) =>
      seq(
        'click',
        field('target', $._node_id),
        optional(choice($.href_action, $.call_action, field('callback', $.identifier), $.quoted_string)),
        optional($.quoted_string),
        optional(field('link_target', choice('_self', '_blank', '_parent', '_top'))),
        $._statement_end,
      ),

    href_action: ($) => seq('href', field('url', $.quoted_string)),

    call_action: ($) =>
      seq(
        optional('call'),
        field('function', $.identifier),
        field('arguments', $.argument_list),
      ),

    flow_edge_statement: ($) =>
      prec(PREC.flow_statement, seq(
        field('source', $.flow_node),
        repeat(seq('&', field('source', $.flow_node))),
        repeat1(seq(
          field('edge', $.flow_edge),
          field('target', $.flow_node),
          repeat(seq('&', field('target', $.flow_node))),
        )),
        $._statement_end,
      )),

    flow_node_statement: ($) => prec(PREC.flow_statement, seq($.standalone_flow_node, $._statement_end)),

    // A node ID alone on its line. It is only a statement inside a flowchart:
    // anywhere else, a single word is an unknown statement.
    _bare_flow_node_statement: ($) =>
      prec(PREC.flow_statement, seq(alias($._bare_flow_node, $.standalone_flow_node), $._statement_end)),

    _bare_flow_node: ($) => field('id', $._node_id),

    agentflow_block: ($) =>
      endedBlock($, choice($.agentflow_flow_statement, $.agentflow_global_statement), $._agentflow_diagram_item),

    agentflow_flow_statement: ($) =>
      keywordStatement($, 'flow', field('id', $._node_id), optional(field('label', $.square_label))),

    agentflow_global_statement: ($) => terminated($, 'global'),

    agentflow_connector_statement: ($) =>
      keywordStatement($, 'connector', field('id', $._node_id), optional(field('label', $.square_label))),

    block_columns_statement: ($) =>
      keywordStatement($, 'columns', field('count', choice($.number, 'auto'))),

    // The blocks on one line, some of them joined by edges
    block_row_statement: ($) =>
      terminated(
        $,
        choice($.block_node, $.block_space),
        repeat(choice(
          $.block_node,
          $.block_space,
          seq(field('edge', $.flow_edge), $.block_node),
        )),
      ),

    block_node: ($) =>
      seq(
        field('id', $._node_id),
        optional(field('shape', choice($.flow_shape, $.block_arrow))),
        optional($._block_width),
      ),

    block_space: ($) => seq('space', optional($._block_width)),

    _block_width: ($) => seq(':', field('width', $.number)),

    block_arrow: ($) =>
      seq(
        '<[',
        field('text', optional($.label_text)),
        ']>',
        '(',
        $.block_arrow_direction,
        repeat(seq(optional(','), $.block_arrow_direction)),
        ')',
      ),

    block_arrow_direction: (_) => choice('right', 'left', 'up', 'down', 'x', 'y'),

    block_group: ($) => endedBlock($, $.block_group_statement, $._block_diagram_item),

    block_group_statement: ($) => keywordStatement($, 'block', optional(seq(':', $.block_node))),

    _node_id: ($) =>
      choice(
        $.identifier,
        alias($._sequence_actor_word, $.identifier),
        alias($._compound_identifier, $.identifier),
        alias($.number, $.identifier),
      ),

    _hyphenated_name: ($) =>
      choice(
        $.identifier,
        alias($._sequence_actor_word, $.identifier),
        alias($._compound_identifier, $.identifier),
      ),

    standalone_flow_node: ($) =>
      seq(
        field('id', $._node_id),
        choice(
          field('shape', $.flow_shape),
          $.shape_data,
          $.class_annotation,
        ),
        repeat(choice(field('shape', $.flow_shape), $.shape_data, $.class_annotation)),
      ),

    flow_node: ($) =>
      seq(
        field('id', $._node_id),
        optional(field('shape', $.flow_shape)),
        optional($.shape_data),
        optional($.class_annotation),
      ),

    flow_shape: ($) =>
      choice(
        $.square_label,
        $.round_label,
        $.circle_label,
        $.stadium_label,
        $.subroutine_label,
        $.cylinder_label,
        $.diamond_label,
        $.hexagon_label,
        $.trapezoid_label,
        $.lean_right_label,
        $.lean_left_label,
        $.double_circle_label,
        $.asymmetric_label,
      ),

    square_label: ($) => bracketLabel($, $.label_text),
    round_label: ($) => seq('(', field('text', optional($.label_text)), ')'),
    circle_label: ($) => seq('((', field('text', optional($.label_text)), '))'),
    stadium_label: ($) => seq('([', field('text', optional($.label_text)), '])'),
    subroutine_label: ($) => seq('[[', field('text', optional($.label_text)), ']]'),
    cylinder_label: ($) => seq('[(', field('text', optional($.label_text)), ')]'),
    diamond_label: ($) => seq('{', field('text', optional($.label_text)), '}'),
    hexagon_label: ($) => seq('{{', field('text', optional($.label_text)), '}}'),
    trapezoid_label: ($) => seq('[/', field('text', optional(alias($._slanted_label_text, $.label_text))), '/]'),
    lean_right_label: ($) => seq('[/', field('text', optional(alias($._slanted_label_text, $.label_text))), '\\]'),
    lean_left_label: ($) => seq('[\\', field('text', optional(alias($._slanted_label_text, $.label_text))), choice('/]', '\\]')),
    double_circle_label: ($) => seq('(((', field('text', optional($.label_text)), ')))'),

    asymmetric_label: ($) => seq('>', field('text', optional($.label_text)), ']'),

    flow_edge: ($) =>
      choice(
        seq(optional($.edge_id), field('operator', $.arrow), optional($.edge_label)),
        seq(optional($.edge_id), $._labeled_flow_edge),
      ),

    edge_id: ($) => seq(field('id', $.identifier), '@'),

    edge_label: ($) => seq('|', field('text', optional($.label_text)), '|'),

    // `A -- text --> B`. The text runs up to the next repeated `-`, repeated
    // `=`, or `.-`, whichever matches the link's opening.
    _labeled_flow_edge: ($) =>
      choice(
        seq(
          field('operator', alias($._arrow_start_normal, $.arrow_start)),
          alias($._edge_label_normal, $.edge_label),
          field('operator_end', $.arrow),
        ),
        seq(
          field('operator', alias($._arrow_start_thick, $.arrow_start)),
          alias($._edge_label_thick, $.edge_label),
          field('operator_end', $.arrow),
        ),
        seq(
          field('operator', alias($._arrow_start_dotted, $.arrow_start)),
          alias($._edge_label_dotted, $.edge_label),
          field('operator_end', $.arrow),
        ),
      ),

    _arrow_start_normal: (_) => token(/[ox<]?--/),
    _arrow_start_thick: (_) => token(/[ox<]?==/),
    _arrow_start_dotted: (_) => token(/[ox<]?-\./),

    _edge_label_normal: ($) => field('text', edgeText($, $._edge_text_normal)),
    _edge_label_thick: ($) => field('text', edgeText($, $._edge_text_thick)),
    _edge_label_dotted: ($) => field('text', edgeText($, $._edge_text_dotted)),

    _edge_text_normal: (_) => token(prec(PREC.remainder, /[^\s"|-]([^\n\r-]|-[^\n\r-])*/)),
    _edge_text_thick: (_) => token(prec(PREC.remainder, /[^\s"|=]([^\n\r=]|=[^\n\r=])*/)),
    _edge_text_dotted: (_) => token(prec(PREC.remainder, /[^\s"|.]([^\n\r.]|\.[^\n\r.-])*/)),

    arrow: (_) => token(/[ox<]?(--+[-ox>]|==+[=ox>]|-?\.+-[ox>]?)|~~~+/),

    class_annotation: ($) => seq(':::', field('name', $.identifier)),

    shape_data: ($) => seq('@', alias($._shape_data_body, $.brace_text)),

    // Metadata is YAML-like and may span lines or contain braces in strings.
    // Keep it opaque so new shape/edge options do not require grammar changes.
    _shape_data_body: ($) => seq('{', repeat(choice($.quoted_string, $._shape_data_text, "'")), '}'),

    _shape_data_text: (_) => token(choice(/\s+/, /[^}"'\s]+(?:'[^}"'\s]+)*/)),

    style_list: ($) => repeat1(seq($.style_property, optional(','))),

    style_property: ($) =>
      seq(
        field('name', $.style_property_name),
        ':',
        field('value', $.style_value),
      ),

    style_property_name: (_) => token(/[A-Za-z_-][A-Za-z0-9_-]*/),

    style_value: (_) => token(prec(PREC.remainder, /[^,\n\r;]+(,[ \t]*[0-9.]+\)?)*/)),

    architecture_statement: ($) =>
      choice(
        $.architecture_group_statement,
        $.architecture_service_statement,
        $.architecture_junction_statement,
        $.architecture_edge_statement,
        $.architecture_alignment_statement,
      ),

    architecture_group_statement: ($) =>
      seq(
        'group',
        field('id', $.identifier),
        optional(field('icon', $.architecture_icon)),
        optional(field('label', $.architecture_title)),
        optional(seq('in', field('parent', $.identifier))),
        $._statement_end,
      ),

    architecture_service_statement: ($) =>
      seq(
        'service',
        field('id', $.identifier),
        optional(choice(field('icon_text', $.quoted_string), field('icon', $.architecture_icon))),
        optional(field('label', $.architecture_title)),
        optional(seq('in', field('parent', $.identifier))),
        $._statement_end,
      ),

    architecture_junction_statement: ($) =>
      seq('junction', field('id', $.identifier), optional(seq('in', field('parent', $.identifier))), $._statement_end),

    architecture_alignment_statement: ($) =>
      keywordStatement($, 'align', field('direction', $.architecture_alignment_direction),
        field('member', $.identifier), repeat1(field('member', $.identifier))),

    architecture_alignment_direction: (_) => choice('row', 'column'),

    architecture_edge_statement: ($) =>
      seq(
        field('source', $.identifier),
        optional($.architecture_group_marker),
        field('edge', $.architecture_arrow),
        field('target', $.identifier),
        optional($.architecture_group_marker),
        $._statement_end,
      ),

    architecture_arrow: ($) =>
      seq(
        ':',
        $.architecture_port,
        choice(
          choice('--', '-->', '<--', '<-->'),
          seq(optional('<'), '-', $.architecture_title, '-', optional('>')),
        ),
        $.architecture_port,
        ':',
      ),

    architecture_port: (_) => choice('L', 'R', 'T', 'B'),
    architecture_group_marker: (_) => token('{group}'),
    architecture_icon: (_) => token(/\([\w:-]+\)/),
    architecture_title: ($) => seq('[', choice($.quoted_string, alias($._architecture_title_text, $.label_text)), ']'),

    c4_statement: ($) => terminated($, $._c4_call),

    c4_boundary: ($) => bracedBlock($, $._c4_call, $._c4_diagram_item),

    _c4_call: ($) => seq(field('function', $.identifier), field('arguments', $.c4_argument_list)),

    c4_argument_list: ($) =>
      seq('(', optional($._c4_argument), repeat(seq(',', optional($._c4_argument))), ')'),

    _c4_argument: ($) =>
      choice($.identifier, $.number, $.quoted_string, $.c4_named_argument, $.c4_argument_text),

    c4_named_argument: ($) => seq('$', field('name', $.identifier), '=', field('value', $.quoted_string)),

    c4_argument_text: (_) => token(prec(PREC.remainder, /[^\s"$,()][^"\n\r,()]*/)),

    _architecture_title_text: ($) => repeat1(choice($.html_tag, alias($._architecture_title_fragment, $.label_text_fragment))),
    _architecture_title_fragment: (_) => token(prec(PREC.remainder, /[^<\[\]\r\n]+|</)),

    class_note_statement: ($) =>
      seq(
        'note',
        optional(seq('for', field('target', $._class_name))),
        field('text', $.class_note_text),
        $._statement_end,
      ),

    class_note_text: ($) => seq('"', optional($.class_note_label), '"'),

    class_note_label: ($) => repeat1(choice($.html_tag, $.class_note_text_fragment)),

    class_note_text_fragment: (_) => token(prec(PREC.remainder, /[^<"]+|</)),

    class_relationship_statement: ($) =>
      seq(
        field('source', $._class_name),
        optional(field('source_cardinality', $.quoted_string)),
        field('operator', $.class_relationship_operator),
        optional(field('target_cardinality', $.quoted_string)),
        field('target', $._class_name),
        optional(seq(':', field('label', alias($._line_remainder, $.line_text)))),
        $._statement_end,
      ),

    class_relationship_operator: (_) =>
      token(/(<\|?|\|>|>|\*|o|\(\))?(--|\.\.)(\|>|<\|?|>|\*|o|\(\))?/),

    // A name can carry type parameters, as in `Map~K, V~`.
    _class_name: ($) =>
      seq(choice($._node_id, $.class_literal_name), optional($.class_generic)),

    class_literal_name: (_) => token(/`[^`\n\r]+`/),

    class_generic: (_) => token(/~([^~\s<>{}()|*:-]|,[ \t]*|~[^~\s<>{}()|*:-]+~)+~/),

    class_member_statement: ($) =>
      seq(
        field('class', $._class_name),
        ':',
        field('member', $.class_member),
        $._statement_end,
      ),

    class_block: ($) =>
      seq(
        $._class_declaration,
        '{',
        repeat(choice($.class_block_member_statement, $.comment, $._terminator)),
        '}',
        $._statement_end,
      ),

    _class_declaration: ($) =>
      seq(
        'class',
        field('name', $._class_name),
        optional(field('label', $.square_label)),
        optional($.class_annotation),
        optional($.class_stereotype),
      ),

    class_stereotype: ($) => seq('<<', field('name', $._node_id), '>>'),

    class_stereotype_statement: ($) =>
      terminated($, $.class_stereotype, field('class', $._class_name)),

    class_block_member_statement: ($) =>
      terminated($, choice($.class_stereotype, field('member', $.class_member))),

    // Mermaid accepts any text as a member, so whatever follows the parts known
    // here is kept as `class_member_text`.
    class_member: ($) =>
      choice(
        $.class_property,
        $.class_method,
        seq(optional($.class_visibility), alias($._class_member_symbols, $.class_member_text)),
      ),

    class_property: ($) =>
      seq(
        optional(field('visibility', $.class_visibility)),
        optional($._class_type),
        field('name', $.identifier),
        optional(field('classifier', $.class_classifier)),
        optional(choice(seq(':', optional($._class_type), optional($.class_member_text)), $.class_member_text)),
      ),

    class_method: ($) =>
      seq(
        optional(field('visibility', $.class_visibility)),
        optional($._class_type),
        field('name', $.identifier),
        field('parameters', $.class_parameter_list),
        optional(field('classifier', $.class_classifier)),
        optional(seq(optional(':'), $._class_type)),
        optional(field('classifier', $.class_classifier)),
        optional($.class_member_text),
      ),

    class_member_text: (_) => token(prec(PREC.remainder, /[^\s{}][^\n\r{}]*/)),

    // The same at the start of a member, where a word is a type or a name.
    _class_member_symbols: (_) => token(prec(PREC.remainder, /[^\s{}A-Za-z0-9_][^\n\r{}]*/)),

    _class_type: ($) =>
      seq(field('type', $.identifier), optional($.class_generic), optional($.class_array_suffix)),

    class_array_suffix: (_) => token(/(\[\])+/),

    // `*` marks a member as abstract, and `$` as static.
    class_classifier: (_) => choice('*', '$'),

    class_visibility: (_) => choice('+', '-', '#', '~'),

    class_parameter_list: ($) => seq('(', optional(token(/[^)\n\r]*/)), ')'),

    class_entity_statement: ($) =>
      terminated($, choice($._class_declaration, field('name', $._class_name))),

    class_namespace: ($) =>
      bracedBlock($,
        seq(
          'namespace',
          field('name', choice($._node_id, $.class_literal_name)),
          optional(field('label', $.square_label)),
        ),
        $._class_diagram_item,
      ),

    class_link_statement: ($) =>
      terminated($,
        choice('callback', 'link'),
        field('target', $._class_name),
        $.quoted_string,
        optional($.quoted_string),
        optional(field('link_target', choice('_self', '_blank', '_parent', '_top'))),
      ),

    class_css_class_statement: ($) =>
      terminated($, 'cssClass', field('targets', $.quoted_string), field('class_name', $.identifier)),

    cynefin_statement: ($) =>
      choice(
        seq(field('domain', $.cynefin_domain), $._statement_end),
        seq(field('item', $.quoted_string), $._statement_end),
        seq(field('from', $.cynefin_domain), '-->', field('to', $.cynefin_domain), optional(seq(':', field('label', $.quoted_string))), $._statement_end),
      ),

    cynefin_domain: (_) => choice('complex', 'complicated', 'clear', 'chaotic', 'confusion'),

    er_relationship_statement: ($) =>
      terminated($,
        field('source', $._er_entity_reference),
        choice(
          field('operator', $.er_relationship_operator),
          seq(
            field('source_cardinality', $.er_cardinality),
            field('operator', $.er_relationship_word),
            field('target_cardinality', $.er_cardinality),
          ),
        ),
        field('target', $._er_entity_reference),
        optional(seq(':', field('label', $.er_relationship_text))),
      ),

    er_relationship_operator: (_) =>
      token(/(\|\||\|o|o\||\}o|o\{|\}\||\|\{|u)(--|\.\.|\.-|-\.)(\|\||\|o|o\||\}o|o\{|\}\||\|\{)/),

    er_cardinality: (_) =>
      token(/(one|zero)[ \t]+or[ \t]+(zero|one|more|many)|(only[ \t]+)?one|many(\([01]\))?|[01]\+|1/),

    er_relationship_word: (_) => token(/(optionally[ \t]+)?to/),

    er_relationship_text: (_) => token(prec(PREC.remainder, /[^ \t\f\n\r;][^\n\r;]*/)),

    _er_entity_name: ($) => choice($._node_id, $.quoted_string),

    _er_entity_reference: ($) =>
      seq($._er_entity_name, optional(alias($._er_class_annotation, $.class_annotation))),

    _er_class_annotation: ($) =>
      seq(':::', field('name', $.identifier), repeat(seq(',', field('name', $.identifier)))),

    _er_entity_declaration: ($) =>
      seq(
        field('name', $._er_entity_name),
        optional(field('alias', $.er_entity_alias)),
        optional(alias($._er_class_annotation, $.class_annotation)),
      ),

    er_entity_statement: ($) => terminated($, $._er_entity_declaration),

    er_entity_block: ($) =>
      seq(
        $._er_entity_declaration,
        '{',
        repeat(choice(bodyItem($, $.er_entity_attribute_statement), bodyItem($, $.comment), $._terminator)),
        optional($.indentation),
        '}',
        $._statement_end,
      ),

    er_entity_alias: ($) => seq('[', field('text', choice($.quoted_string, $.label_text)), ']'),

    er_entity_attribute_statement: ($) =>
      seq(
        field('type', $._er_attribute_word),
        optional('?'),
        field('name', $._er_attribute_word),
        optional(field('keys', $.er_attribute_key_list)),
        optional(field('comment', $.quoted_string)),
        $._statement_end,
      ),

    // Types and names can hold brackets, as in `string[]` and `varchar(5)`.
    _er_attribute_word: ($) =>
      choice($.identifier, alias($._er_attribute_compound_word, $.identifier), $.class_literal_name),

    er_attribute_key_list: ($) => seq($.er_attribute_key, repeat(seq(',', $.er_attribute_key))),

    er_attribute_key: (_) => choice('PK', 'FK', 'UK'),

    event_modeling_frame_statement: ($) =>
      terminated(
        $,
        field('keyword', choice('tf', 'timeframe', 'rf', 'resetframe')),
        field('frame', $.event_modeling_frame),
        $._event_modeling_reference,
        repeat(seq('->>', field('source', $.event_modeling_frame))),
        optional(seq('[[', field('data', $.identifier), ']]')),
        optional($.event_modeling_data_type),
        optional(field('value', choice($.quoted_string, alias($._nested_brace_text, $.brace_text)))),
      ),

    event_modeling_frame: (_) => token(/[0-9]+/),

    _event_modeling_reference: ($) =>
      seq(field('type', $.event_modeling_type), field('name', $.event_modeling_name)),

    event_modeling_type: (_) =>
      choice('rmo', 'readmodel', 'ui', 'cmd', 'command', 'evt', 'event', 'pcr', 'processor'),

    event_modeling_name: ($) => seq($.identifier, repeat(seq('.', $.identifier))),

    event_modeling_entity_statement: ($) =>
      keywordStatement($, 'entity', field('name', $.event_modeling_name)),

    event_modeling_data_statement: ($) =>
      keywordStatement($, 'data', field('name', $.identifier), $._event_modeling_value),

    event_modeling_note_statement: ($) =>
      keywordStatement($, 'note', field('frame', $.event_modeling_frame), $._event_modeling_value),

    _event_modeling_value: ($) =>
      seq(optional($.event_modeling_data_type), field('value', alias($._nested_brace_text, $.brace_text))),

    event_modeling_data_type: (_) => token(/`[a-z]+`/),

    // The steps may follow on the same line or on lines of their own.
    event_modeling_gwt_statement: ($) =>
      keywordStatement($, 'gwt', field('frame', $.event_modeling_frame), repeat($.event_modeling_gwt_step)),

    event_modeling_gwt_step_statement: ($) => terminated($, repeat1($.event_modeling_gwt_step)),

    event_modeling_gwt_step: ($) => choice('given', 'when', 'then', $._event_modeling_reference),

    gantt_date_format_statement: ($) =>
      keywordStatement($, 'dateFormat', field('format', $.gantt_date_format)),

    gantt_date_format: (_) => token(prec(PREC.remainder, /[^ \t\f\n\r;#][^\n\r;#]*/)),

    gantt_section_statement: ($) => keywordNameStatement($, 'section', $.gantt_section_name),

    gantt_section_name: (_) => token(prec(PREC.remainder, /[^ \t\f\n\r;][^\n\r;]*/)),

    gantt_setting_statement: ($) =>
      terminated($,
        choice(
          seq(
            field('setting', choice('axisFormat', 'tickInterval', 'includes', 'excludes', 'todayMarker')),
            field('value', $.gantt_setting_value),
          ),
          seq(field('setting', choice('weekday', 'weekend')), field('day', $.identifier)),
          field('setting', choice('inclusiveEndDates', 'topAxis')),
        ),
      ),

    gantt_setting_value: (_) => token(prec(PREC.remainder, /[^ \t\f\n\r;][^\n\r;]*/)),

    gantt_task_statement: ($) =>
      terminated($,
        field('label', $.gantt_task_label),
        ':',
        optional($._gantt_task_item),
        repeat(seq(',', optional($._gantt_task_item))),
      ),

    _gantt_task_item: ($) =>
      choice(
        field('status', $.gantt_task_status),
        field('id', $._node_id),
        field('date', $.gantt_date),
        field('duration', $.gantt_duration),
        seq(choice('after', 'until'), repeat1(field('dependency', $._node_id))),
      ),

    gantt_task_label: ($) => repeat1(choice($._node_id, $.gantt_task_label_fragment)),

    gantt_task_label_fragment: (_) => token(prec(PREC.remainder, /[^\s:;#A-Za-z0-9_][^\s:;#]*/)),

    gantt_task_status: (_) => choice('active', 'crit', 'done', 'milestone', 'vert'),

    gantt_date: (_) => token(/[0-9]+([-\/:.][0-9]+)+([ T][0-9]+(:[0-9]+)+)?/),

    gantt_duration: (_) => token(/[0-9]+(\.[0-9]+)?(ms|[smhdwMy])/),

    git_graph_statement: ($) =>
      choice(
        seq('commit', repeat(choice($.git_option, $.quoted_string)), $._statement_end),
        seq('branch', field('name', choice($.identifier, $.quoted_string)), optional($.git_option), $._statement_end),
        seq('merge', field('branch', choice($.identifier, $.quoted_string)), repeat($.git_option), $._statement_end),
        seq(choice('checkout', 'switch'), field('branch', choice($.identifier, $.quoted_string)), $._statement_end),
        seq('cherry-pick', repeat($.git_option), $._statement_end),
      ),

    git_option: ($) =>
      seq(
        field('name', $.git_option_name),
        ':',
        field('value', choice($.quoted_string, $.identifier, $.number)),
      ),

    git_option_name: (_) => choice('id', 'msg', 'tag', 'type', 'order', 'parent'),

    info_statement: ($) => terminated($, 'showInfo'),

    journey_section_statement: ($) => keywordNameStatement($, 'section', $.journey_section_name),

    journey_section_name: (_) => token(prec(PREC.remainder, /[^ \t\f\n\r;][^\n\r;]*/)),

    journey_task_statement: ($) =>
      seq(
        field('label', $.journey_task_label),
        optional(':'),
        field('score', $.number),
        optional(':'),
        repeat1(seq(field('actor', $.identifier), optional(','))),
        $._statement_end,
      ),

    journey_task_label: ($) => repeat1($.identifier),

    mindmap_statement: ($) =>
      choice(
        $.mindmap_node_statement,
        $.mindmap_icon_statement,
        $.mindmap_class_statement,
      ),

    mindmap_node_statement: ($) =>
      seq(
        choice(
          field('label', $.mindmap_plain_label),
          seq(
            optional(choice($.mindmap_root_keyword, field('id', alias($.mindmap_label_fragment, $.mindmap_id)))),
            field('label', choice(
              $.mindmap_circle_label,
              $.mindmap_square_label,
              $.mindmap_round_label,
              $.mindmap_hexagon_label,
              $.mindmap_bang_label,
              $.mindmap_cloud_label,
            )),
          ),
        ),
        $._statement_end,
      ),

    mindmap_root_keyword: (_) => token(prec(2, 'root')),

    mindmap_circle_label: ($) => seq('((' , field('text', optional($.mindmap_label)), '))'),

    mindmap_square_label: ($) => bracketLabel($, $.mindmap_label),

    mindmap_round_label: ($) => seq('(', field('text', optional($.mindmap_label)), ')'),

    mindmap_hexagon_label: ($) => seq('{{', field('text', optional($.mindmap_label)), '}}'),

    mindmap_bang_label: ($) => seq('))', field('text', optional($.mindmap_label)), '(('),

    mindmap_cloud_label: ($) => seq(')', field('text', optional($.mindmap_label)), '('),

    mindmap_plain_label: ($) => $.mindmap_label,

    mindmap_label: ($) =>
      choice(
        alias($._mindmap_quoted_text, $.quoted_string),
        repeat1(choice($.html_tag, $.mindmap_label_fragment)),
      ),

    // Quotes allow brackets and line breaks in the text.
    _mindmap_quoted_text: (_) => token(prec(2, /"[^"]*"/)),

    mindmap_label_fragment: (_) => token(prec(1, /[^<\[\](){}\n\r;@]+|</)),

    mindmap_icon_statement: ($) =>
      terminated(
        $,
        $.mindmap_icon_marker,
        '(',
        field('name', $.mindmap_icon_name),
        ')',
      ),

    mindmap_icon_marker: (_) => token(prec(3, '::icon')),

    mindmap_icon_name: (_) => token(/[^)\n\r;]+/),

    mindmap_class_statement: ($) =>
      terminated($, token(prec(3, ':::')), field('class', repeat1($.mindmap_class_name))),

    mindmap_class_name: (_) => token(prec(2, /[A-Za-z_][\w-]*/)),

    kanban_item_statement: ($) =>
      terminated(
        $,
        choice(
          field('label', $.mindmap_plain_label),
          seq(
            optional(field('id', alias($.mindmap_label_fragment, $.mindmap_id))),
            field('label', $.mindmap_square_label),
          ),
        ),
        optional($.shape_data),
      ),

    packet_statement: ($) =>
      terminated(
        $,
        field('range', choice(seq($.number, optional(seq('-', $.number))), seq('+', $.number))),
        ':',
        field('label', $.quoted_string),
      ),

    pie_statement: ($) =>
      choice(
        seq('showData', $._statement_end),
        seq(field('label', $.quoted_string), ':', field('value', $.number), $._statement_end),
      ),

    quadrant_axis_statement: ($) =>
      terminated(
        $,
        field('axis', $.quadrant_axis_name),
        field('from', $.quadrant_axis_text),
        $.quadrant_axis_arrow,
        field('to', $.quadrant_axis_text),
      ),

    quadrant_axis_name: (_) => choice('x-axis', 'y-axis'),

    quadrant_axis_arrow: (_) => '-->',

    quadrant_section_statement: ($) =>
      terminated(
        $,
        'quadrant',
        '-',
        field('number', $.number),
        field('label', optional($.quadrant_text)),
      ),

    quadrant_point_statement: ($) =>
      seq(
        field('label', $.quadrant_point_label),
        optional($.class_annotation),
        ':',
        '[',
        field('x', $.number),
        ',',
        field('y', $.number),
        ']',
        optional($.style_list),
        $._statement_end,
      ),

    quadrant_point_label: ($) => choice($.quoted_string, $._words),

    quadrant_axis_text: (_) => token(prec(PREC.remainder, /[^ \t\f\n\r;\[\],:-][^-\n\r;\[\],:]*/)),

    quadrant_text: (_) => token(prec(PREC.remainder, /[^ \t\f\n\r;\[\],:][^\n\r;\[\],:]*/)),

    radar_statement: ($) =>
      choice(
        seq('axis', $.radar_axis, repeat(seq(',', $.radar_axis)), $._statement_end),
        seq('curve', $.radar_curve, repeat(seq(',', $.radar_curve)), $._statement_end),
        seq($.radar_option, repeat(seq(',', $.radar_option)), $._statement_end),
      ),

    radar_axis: ($) => seq(field('name', $.identifier), optional(field('label', $.square_label))),

    radar_curve: ($) => seq(field('name', $.identifier), optional(field('label', $.square_label)), $.brace_text),

    radar_option: ($) =>
      seq(
        field('name', $.radar_option_name),
        field('value', choice($.boolean, $.number, 'circle', 'polygon')),
      ),

    radar_option_name: (_) => choice('showLegend', 'ticks', 'max', 'min', 'graticule'),

    railroad_rule: ($) =>
      seq(
        field('name', $._hyphenated_name),
        field('operator', choice('=', '::=', '<-')),
        repeat1(choice(
          $._railroad_item,
          $.railroad_special,
          $.railroad_code,
          $.number,
          $.railroad_operator,
          '[',
          ']',
          '{',
          '}',
        )),
        ';',
      ),

    railroad_function_rule: ($) =>
      seq(
        field('name', $._hyphenated_name),
        field('operator', '='),
        repeat1(choice($._railroad_item, $.railroad_function, ',')),
        ';',
      ),

    _railroad_item: ($) =>
      choice(
        $._hyphenated_name,
        $.quoted_string,
        '(',
        ')',
        alias($._railroad_comment, $.comment),
        $.comment,
        $._line_break,
      ),

    railroad_function: (_) =>
      choice('sequence', 'choice', 'optional', 'oneOrMore', 'zeroOrMore', 'terminal', 'nonterminal', 'special'),

    // `? text ?`, with the spaces that tell it from two optional items
    railroad_special: (_) => token(/\?[ \t][^?;\n\r]*[ \t]\?/),

    // A character range such as `%x41-5A`
    railroad_code: (_) => token(/%[xXdDbB][0-9A-Fa-f]+([.-][0-9A-Fa-f]+)*/),

    railroad_operator: (_) => choice('|', '/', ',', '?', '*', '+', '-', '.', '&', '!'),

    _railroad_comment: (_) =>
      token(choice(
        /\(\*([^*]|\*+[^*)])*\*+\)/,
        /\/\*([^*]|\*+[^*\/])*\*+\//,
        /#[^\n\r]*/,
      )),

    requirement_statement: ($) =>
      choice(
        $.requirement_block,
        $.requirement_relationship_statement,
      ),

    requirement_block: ($) =>
      seq(
        field('kind', $.requirement_kind),
        field('name', $._requirement_name),
        optional($.class_annotation),
        '{',
        $._statement_end,
        repeat(choice(bodyItem($, $.requirement_property_statement), $.comment, $._terminator)),
        bodyItem($, '}'),
        $._statement_end,
      ),

    _requirement_name: ($) => choice($.identifier, $.quoted_string),

    requirement_kind: (_) =>
      choice(
        'requirement',
        'functionalRequirement',
        'performanceRequirement',
        'interfaceRequirement',
        'physicalRequirement',
        'designConstraint',
        'element',
      ),

    requirement_property_statement: ($) =>
      seq(
        field('name', $.requirement_property_name),
        ':',
        field('value', choice($.quoted_string, $.requirement_id, $.requirement_property_value)),
        $._statement_end,
      ),

    requirement_property_name: (_) =>
      choice('id', 'text', 'risk', 'verifymethod', 'type', 'docRef'),

    requirement_id: (_) => token(/[0-9]+(?:\.[0-9]+)*/),

    requirement_property_value: (_) => token(prec(PREC.remainder, /[^ \t\f\n\r;][^\n\r;]*/)),

    requirement_relationship_statement: ($) =>
      seq(
        field('source', $._requirement_name),
        field('operator', $.requirement_relationship_operator),
        field('relationship', $.requirement_relationship_type),
        field('operator', $.requirement_relationship_operator),
        field('target', $._requirement_name),
        $._statement_end,
      ),

    requirement_relationship_operator: (_) => choice('-', '->', '<-'),

    requirement_relationship_type: (_) =>
      choice('contains', 'copies', 'derives', 'refines', 'satisfies', 'traces', 'verifies'),

    timeline_statement: ($) =>
      choice(
        $.timeline_section_statement,
        $.timeline_event_statement,
      ),

    timeline_section_statement: ($) => keywordNameStatement($, 'section', $.timeline_section_name),

    timeline_section_name: (_) => token(prec(PREC.remainder, /[^ \t\f\n\r;][^\n\r;]*/)),

    timeline_event_statement: ($) =>
      terminated(
        $,
        choice(
          seq(field('time', $.timeline_time), repeat($._timeline_event)),
          repeat1($._timeline_event),
        ),
      ),

    _timeline_event: ($) => seq(':', field('text', optional($.timeline_text))),

    timeline_time: ($) => $._words,

    timeline_text: ($) => repeat1(choice($.html_tag, $.timeline_text_fragment)),

    // A colon starts another event only before a space.
    timeline_text_fragment: (_) => token(prec(PREC.remainder, /([^\s<:;]|:[^\s])([^<\n\r:;]|:[^\s])*|</)),

    tree_statement: ($) => $.tree_item_statement,

    tree_item_statement: ($) =>
      prec(-1, seq(
        optional(field('indent', $.indentation)),
        optional($.tree_branch),
        field('name', choice($.quoted_string, $.tree_name)),
        repeat(choice($.class_annotation, $.tree_icon_annotation, $.tree_description_annotation)),
        optional(seq(choice(':', ','), field('value', $.number), optional($.class_annotation))),
        $._statement_end,
      )),

    tree_icon_annotation: (_) => token(prec(1, seq('icon(', /[\w:-]*/, ')'))),

    tree_description_annotation: (_) => token(prec(1, seq('##', /[^\n\r]*/))),

    // The lines that the `tree` command draws before a name
    tree_branch: (_) => token(prec(1, /([│├└─┃┣┗━╰][ \t\u00a0]*)+/)),

    tree_name: ($) => repeat1(choice($.identifier, $._tree_word)),

    _tree_word: (_) => token(/[^\s"':#│├└─┃┣┗━╰][^\s]*/),

    treemap_item_statement: ($) =>
      terminated(
        $,
        field('name', $.quoted_string),
        optional(seq(choice(':', ','), field('value', $.number))),
        optional($.class_annotation),
      ),

    usecase_actor_statement: ($) =>
      keywordStatement($, 'actor', field('id', $._node_id), repeat($._usecase_modifier)),

    usecase_statement: ($) => terminated($, $.usecase_node),

    usecase_node: ($) =>
      seq(field('id', choice($._node_id, $.quoted_string)), repeat($._usecase_modifier)),

    _usecase_modifier: ($) =>
      choice(
        field('shape', choice($.round_label, $.square_label)),
        $.shape_data,
        $.usecase_stereotype,
        $.class_annotation,
      ),

    usecase_stereotype: (_) => token(/<<[^>\n\r]*>>/),

    usecase_relationship_statement: ($) =>
      terminated(
        $,
        field('source', $.usecase_node),
        optional($.edge_id),
        choice(
          seq(
            field('operator', $.usecase_arrow),
            optional(seq(field('label', $.usecase_edge_text), field('operator', $.usecase_arrow))),
            field('target', $.usecase_node),
          ),
          seq(
            field('operator', alias('..>', $.usecase_arrow)),
            ':',
            field('kind', choice('include', 'extend')),
            field('target', $.usecase_node),
          ),
        ),
      ),

    usecase_arrow: (_) => token(/([ox<]?--+|--+[>ox]|--+\|>)/),

    usecase_edge_text: ($) => repeat1(choice($._node_id, $.quoted_string, $._usecase_word)),

    _usecase_word: (_) => token(prec(PREC.remainder, /[^\s"'(\[@:<-][^\s-]*|-/)),

    usecase_boundary: ($) => endedBlock($, $.usecase_boundary_statement, $._usecase_diagram_item),

    usecase_boundary_statement: ($) => keywordStatement($, 'systemBoundary', $.usecase_node),

    usecase_json_statement: ($) =>
      keywordStatement(
        $,
        'json',
        field('id', $._node_id),
        '@',
        field('value', alias($._nested_brace_text, $.brace_text)),
        optional($.class_annotation),
      ),

    usecase_note_statement: ($) =>
      keywordStatement($, 'note', 'for', field('target', $._node_id), field('text', $.quoted_string)),

    venn_set_statement: ($) => terminated($, 'set', field('set', $._venn_name), ...vennLabel($)),

    venn_union_statement: ($) => terminated($, 'union', $._venn_names, ...vennLabel($)),

    // The set can be left out when the line is indented under it.
    venn_text_statement: ($) =>
      terminated(
        $,
        'text',
        $._venn_names,
        optional(field('text', choice($.identifier, $.quoted_string, $.number))),
        optional(field('label', $.square_label)),
      ),

    venn_style_statement: ($) => terminated($, 'style', $._venn_names, $.style_list),

    _venn_names: ($) => seq(field('set', $._venn_name), repeat(seq(',', field('set', $._venn_name)))),

    _venn_name: ($) => choice($._node_id, $.quoted_string),

    wardley_statement: ($) =>
      seq(
        choice(
          $.wardley_size_statement,
          $.wardley_evolution_statement,
          $.wardley_component_statement,
          $.wardley_link_statement,
          $.wardley_evolve_statement,
          $.wardley_pipeline,
          $.wardley_note_statement,
          $.wardley_annotation_statement,
          $.wardley_force_statement,
        ),
        $._statement_end,
      ),

    wardley_size_statement: ($) => seq('size', field('size', $.wardley_coordinates)),

    wardley_evolution_statement: ($) =>
      seq('evolution', $.wardley_stage, repeat1(seq('->', $.wardley_stage))),

    wardley_stage: ($) =>
      seq(
        field('name', $.wardley_name),
        optional(seq('@', field('boundary', $.number))),
        optional(seq('/', field('name', $.wardley_name))),
      ),

    wardley_component_statement: ($) =>
      seq(
        field('kind', choice('anchor', 'component')),
        field('name', $.wardley_name),
        field('position', $.wardley_coordinates),
        optional(seq('label', field('label_offset', $.wardley_coordinates))),
        repeat(choice(
          seq('(', field('strategy', $.wardley_strategy), ')'),
          field('strategy', $.wardley_strategy),
        )),
      ),

    wardley_strategy: (_) => choice('build', 'buy', 'outsource', 'market', 'inertia'),

    wardley_link_statement: ($) =>
      seq(
        field('source', $.wardley_name),
        repeat1(field('operator', $.wardley_arrow)),
        field('target', $.wardley_name),
        optional(field('operator', $.wardley_arrow)),
        optional(field('label', $.wardley_link_label)),
      ),

    wardley_arrow: (_) =>
      choice('->', token(choice('-->', '-.->', '>', '+>', '+<', '+<>', /\+'[^'\n\r]*'(<>|<|>)/))),

    wardley_link_label: (_) => token(/;[ \t]*[^\s;][^\n\r]*/),

    wardley_evolve_statement: ($) =>
      seq('evolve', field('name', $.wardley_name), field('target', $.number)),

    wardley_pipeline: ($) =>
      seq(
        'pipeline',
        field('name', $.wardley_name),
        '{',
        repeat(choice(
          bodyItem($, seq($.wardley_component_statement, $._statement_end)),
          bodyItem($, $.comment),
          $._terminator,
        )),
        optional($.indentation),
        '}',
      ),

    wardley_note_statement: ($) =>
      seq('note', field('text', $.quoted_string), field('position', $.wardley_coordinates)),

    wardley_annotation_statement: ($) =>
      choice(
        seq('annotations', field('position', $.wardley_coordinates)),
        seq(
          'annotation',
          field('number', $.number),
          ',',
          field('position', $.wardley_coordinates),
          field('text', $.quoted_string),
        ),
      ),

    wardley_force_statement: ($) =>
      seq(
        field('kind', choice('accelerator', 'deaccelerator')),
        field('name', $.wardley_name),
        field('position', $.wardley_coordinates),
      ),

    wardley_coordinates: ($) => seq('[', $.number, optional(seq(',', $.number)), ']'),

    // A name may hold spaces and hyphens. A hyphen before `>` or another hyphen
    // starts an arrow instead.
    wardley_name: ($) => choice($.quoted_string, repeat1(choice($._hyphenated_name, $._wardley_word))),

    _wardley_word: (_) => token(prec(PREC.remainder, /[^\s\[\]"'+@\/;<>{}-]+|-/)),

    ishikawa_statement: ($) => terminated($, field('label', $.ishikawa_label)),
    ishikawa_label: (_) => token(/[^\s;][^\r\n;]*/),

    sankey_link_statement: ($) => terminated($,
      field('source', $.sankey_field), ',', field('target', $.sankey_field), ',',
      field('value', choice($.sankey_number, $.sankey_quoted_field))),

    _sankey_unknown_statement: ($) => terminated($, alias($.sankey_unquoted_field, $.unknown_token)),

    sankey_field: ($) => choice($.sankey_quoted_field, $.sankey_unquoted_field),
    sankey_quoted_field: (_) => token(seq('"', repeat(choice(/[^"\r\n]+/, '""', /\r?\n/)), '"')),
    sankey_unquoted_field: (_) => token(/[^\s,";][^,\r\n;]*/),
    sankey_number: (_) => token(/[+-]?(?:[0-9]+(?:\.[0-9]*)?|\.[0-9]+)(?:[eE][+-]?[0-9]+)?/),

    xychart_orientation: (_) => choice('horizontal', 'vertical'),

    xychart_axis_statement: ($) => terminated($,
      field('axis', $.xychart_axis_name),
      choice(
        seq(field('label', $.xychart_text), optional(choice($.xychart_range, $.xychart_categories))),
        $.xychart_range,
        $.xychart_categories,
      )),
    xychart_axis_name: (_) => choice('x-axis', 'y-axis'),
    xychart_range: ($) => seq(field('min', $.xychart_number), '-->', field('max', $.xychart_number)),
    xychart_categories: ($) => seq('[', $.xychart_text, repeat(seq(',', $.xychart_text)), ']'),

    xychart_plot_statement: ($) => terminated($,
      field('kind', $.xychart_plot_kind), optional(field('label', $.xychart_text)),
      '[', $.xychart_point, repeat(seq(',', $.xychart_point)), ']'),
    xychart_plot_kind: (_) => choice('line', 'bar'),
    xychart_point: ($) => seq(field('value', $.xychart_number), optional(field('label', $.quoted_string))),
    xychart_number: (_) => token(/[+-]?(?:[0-9]+(?:\.[0-9]+)?|\.[0-9]+)/),
    xychart_text: ($) => choice($.quoted_string, $.xychart_label),
    xychart_label: (_) => token(prec(PREC.remainder, /[A-Za-z0-9_&+#.*=-]+/)),

    zenuml_participant_statement: ($) =>
      terminated(
        $,
        optional(field('kind', $.zenuml_annotation)),
        optional($.usecase_stereotype),
        field('name', $._zenuml_name),
        optional(seq('as', field('alias', $._zenuml_name))),
      ),

    zenuml_annotation: (_) => token(/@[A-Za-z]\w*/),

    zenuml_message_statement: ($) =>
      terminated(
        $,
        field('source', $._zenuml_name),
        '->',
        field('target', $._zenuml_name),
        ':',
        optional(field('text', alias($._line_remainder, $.line_text))),
      ),

    zenuml_call_statement: ($) =>
      terminated(
        $,
        optional(seq(
          optional(field('type', $.identifier)),
          field('variable', $.identifier),
          '=',
        )),
        choice(
          seq(
            optional(seq(field('source', $._zenuml_name), '->')),
            field('target', $._zenuml_name),
            repeat1($._zenuml_method),
          ),
          seq('new', field('target', $._zenuml_name), optional(field('arguments', $.zenuml_arguments))),
        ),
        optional($.zenuml_block),
      ),

    _zenuml_method: ($) =>
      seq('.', field('method', $.identifier), optional(field('arguments', $.zenuml_arguments))),

    zenuml_return_statement: ($) =>
      terminated(
        $,
        choice(
          seq('return', optional(field('value', alias($._line_remainder, $.line_text)))),
          token(prec(1, choice('@return', '@reply'))),
        ),
      ),

    // One or more fragments, as in `if (…) { … } else { … }`
    zenuml_fragment_statement: ($) => terminated($, repeat1($.zenuml_fragment)),

    zenuml_fragment: ($) =>
      seq(
        field('keyword', $.zenuml_fragment_keyword),
        optional(field('condition', $.zenuml_arguments)),
        $.zenuml_block,
      ),

    zenuml_fragment_keyword: (_) =>
      choice(
        token(/else[ \t]+if/),
        'if', 'else', 'while', 'for', 'forEach', 'foreach', 'loop', 'opt', 'par',
        'critical', 'section', 'try', 'catch', 'finally',
      ),

    zenuml_block: ($) => seq('{', repeat($._zenuml_diagram_item), optional($.indentation), '}'),

    zenuml_arguments: ($) =>
      seq('(', repeat(choice($.quoted_string, $._zenuml_argument_text, $.zenuml_arguments)), ')'),

    _zenuml_argument_text: (_) => token(prec(PREC.remainder, /[^()"'\n\r]+/)),

    _zenuml_name: ($) =>
      choice($.identifier, $.quoted_string),

    unknown_statement: ($) =>
      terminated($, optional($.indentation), repeat1(choice(
        $.identifier,
        $.number,
        $.quoted_string,
        $.unknown_token,
        alias($._sequence_actor_word, $.unknown_token),
        alias($._compound_identifier, $.unknown_token),
      ))),

    identifier_list: ($) => seq($._node_id, repeat(seq(',', $._node_id))),

    number_list: ($) => seq($.number, repeat(seq(',', $.number))),

    // Free text up to a colon
    _words: ($) => repeat1(choice($.identifier, $._word)),

    _word: (_) => token(prec(PREC.remainder, /[^\s:;"\[\]]+/)),

    argument_list: ($) => seq('(', optional(token(/[^)\n\r]*/)), ')'),

    brace_text: ($) => seq('{', optional(token(/[^}\n\r]*/)), '}'),

    _multiline_brace_text: (_) => seq('{', optional(token(/[^}]+/)), '}'),

    _nested_brace_text: ($) =>
      seq('{', repeat(choice($.quoted_string, $._nested_brace_fragment, '"', $._nested_brace_text)), '}'),

    _nested_brace_fragment: (_) => token(prec(PREC.remainder, /[^{}"]+/)),

    quoted_string: (_) => token(choice(seq('"', /([^"\\]|\\.)*/, '"'), seq("'", /([^'\\]|\\.)*/, "'"))),

    label_text: ($) =>
      choice(
        $._quoted_label_text,
        repeat1(choice($.html_tag, $.label_text_fragment)),
      ),

    // Quotes allow brackets, semicolons, and line breaks in the text.
    _quoted_label_text: ($) =>
      seq('"', repeat(choice($.html_tag, alias($._quoted_label_text_fragment, $.label_text_fragment))), '"'),

    _quoted_label_text_fragment: (_) => token(prec(PREC.remainder, /[^<"]+|</)),

    // Text between slashes, where a slash only ends the label before `]`.
    _slanted_label_text: ($) =>
      choice(
        $._quoted_label_text,
        repeat1(choice($.html_tag, alias($._slanted_label_text_fragment, $.label_text_fragment))),
      ),

    _slanted_label_text_fragment: (_) =>
      token(prec(PREC.remainder, /[^\s<"\[\](){}|;\/\\]([^<\[\](){}|\n\r;\/\\]|[\/\\][^\]\n\r])*|</)),

    html_tag: (_) => token(prec(1, /<\/?[A-Za-z][A-Za-z0-9-]*(?:[ \t\f]+[^<>\n\r;]*)?[ \t\f]*\/?>/)),

    label_text_fragment: (_) => token(prec(PREC.remainder, /[^<\]\)\}\|\n\r;]+|</)),

    identifier: (_) => token(/[A-Za-z_][A-Za-z0-9_]*/),

    // An actor name word that `identifier` does not cover: with inner dashes or
    // dots, with letters outside ASCII, or starting with digits. A `-x` starts an
    // arrow. It comes after `identifier`, so that keywords still win a tie.
    _sequence_actor_word: (_) =>
      token(/([\p{L}_]|[0-9]+[\p{L}_])[\p{L}\p{N}_.]*(-[A-WYZa-wyz0-9_][\p{L}\p{N}_.]*)*/),

    // The same for the words of an entity's attributes.
    _er_attribute_compound_word: (_) =>
      token(/[*\p{L}_][\p{L}\p{N}_\[\]().,*-]*(~[^~\n\r]+~+[^\s~]*)?/),

    // The same for flowchart node IDs, where `-x` has no meaning.
    _compound_identifier: (_) => token(/([\p{L}_]|[0-9]+[\p{L}_])[\p{L}\p{N}_]*([.-][\p{L}\p{N}_]+)*/),

    number: (_) => token(/-?(0|[1-9][0-9]*)(\.[0-9]+)?/),

    boolean: (_) => choice('true', 'false'),

    indentation: (_) => token(prec(1, /[ \t]+/)),

    _line_remainder: (_) => token(prec(PREC.remainder, /[^\n\r;]+/)),

    unknown_token: (_) => token(prec(PREC.unknown, /[^A-Za-z_0-9"'+ \t\n\r;][^ \t\n\r;]*/)),

    _slash_comment: (_) => token(seq('//', /[^\n\r]*/)),

    // A line ending, and any indentation after it, inside a statement
    _line_break: (_) => token(/\r?\n[ \t\r\n]*/),

    _statement_end: ($) => seq(optional($.comment), $._terminator),

    _terminator: (_) => choice(/\r?\n/, ';'),
  },
});
