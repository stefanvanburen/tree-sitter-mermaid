const PREC = {
  unknown: -10,
  remainder: -5,
  flow_statement: 2,
};

const typeChoice = (types) => (types.length === 1 ? types[0] : choice(...types));
const bodyItem = ($, rule) => choice(prec(1, seq($.indentation, rule)), rule);
const terminated = ($, ...rules) => seq(...rules, $._terminator);
const keywordStatement = ($, keyword, ...rules) => terminated($, keyword, ...rules);
const keywordNameStatement = ($, keyword, nameRule) =>
  keywordStatement($, keyword, field('name', optional(nameRule)));
const lineRemainderStatement = ($, keyword, fieldName = 'keyword') =>
  terminated($, field(fieldName, keyword), optional($._line_remainder));
const bracketLabel = ($, labelRule) => seq('[', field('text', optional(labelRule)), ']');

const edgeText = ($, textRule) => choice(alias($._quoted_label_text, $.label_text), alias(textRule, $.label_text_fragment));

const SUPPORT = {
  baseline: 'baseline',
  structured: 'structured',
};

// Diagram support is intentionally tiered:
// - structured diagrams have diagram-scoped body rules;
// - baseline diagrams recognize the header and recover body lines through unknown_statement.
const diagramDefinitions = [
  {name: 'agentflow', types: ['agentflow-beta'], support: SUPPORT.baseline},
  {
    name: 'architecture',
    types: ['architecture-beta'],
    statements: ($) => [$.architecture_statement],
    topLevelStatements: ($) => [$.architecture_statement],
  },
  {name: 'block', types: ['block', 'block-beta'], support: SUPPORT.baseline},
  {name: 'c4', types: ['c4', 'C4Component', 'C4Container', 'C4Context', 'C4Deployment', 'C4Dynamic'], support: SUPPORT.baseline},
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
    topLevelStatements: ($) => [$.cynefin_statement],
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
    statements: ($) => [$.event_modeling_statement],
    topLevelStatements: ($) => [$.event_modeling_statement],
  },
  {
    name: 'flow',
    types: ['flowchart', 'flowchart-elk', 'flowchart-v2', 'graph'],
    header: {direction: true},
    statements: ($) => [
      $.flow_statement,
      alias($._bare_flow_node_statement, $.flow_node_statement),
      $.subgraph_block,
    ],
    strayStatements: ($) => [$.end_statement],
    topLevelStatements: ($) => [$.flow_statement, $.subgraph_block, $.end_statement],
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
    topLevelStatements: ($) => [$.git_graph_statement],
  },
  {
    name: 'info',
    types: ['info'],
    statements: ($) => [$.info_statement],
    topLevelStatements: ($) => [$.info_statement],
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
  {name: 'kanban', types: ['kanban', 'kanban-beta'], support: SUPPORT.baseline},
  {
    name: 'mindmap',
    types: ['mindmap'],
    statements: ($) => [$.mindmap_statement],
  },
  {
    name: 'packet',
    types: ['packet', 'packet-beta'],
    statements: ($) => [$.packet_statement],
    topLevelStatements: ($) => [$.packet_statement],
  },
  {
    name: 'pie',
    types: ['pie'],
    header: {showData: true},
    statements: ($) => [$.pie_statement],
    topLevelStatements: ($) => [$.pie_statement],
  },
  {
    name: 'quadrant',
    types: ['quadrantChart'],
    statements: ($) => [$.quadrant_axis_statement, $.quadrant_section_statement, $.quadrant_point_statement],
  },
  {
    name: 'radar',
    types: ['radar-beta'],
    statements: ($) => [$.radar_statement],
    topLevelStatements: ($) => [$.radar_statement],
  },
  {
    name: 'requirement',
    types: ['requirementDiagram'],
    statements: ($) => [$.requirement_statement],
  },
  {
    name: 'railroad',
    types: ['railroad-beta', 'railroad-abnf-beta', 'railroad-ebnf-beta', 'railroad-peg-beta'],
    support: SUPPORT.baseline,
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
    statements: ($) => [$.timeline_statement],
  },
  {name: 'swimlane', types: ['swimlane-beta'], support: SUPPORT.baseline},
  {
    name: 'tree',
    types: ['treeView-beta'],
    statements: ($) => [$.tree_statement],
    indentStatements: false,
    topLevelStatements: ($) => [$.tree_statement],
  },
  {name: 'treemap', types: ['treemap', 'treemap-beta'], support: SUPPORT.baseline},
  {name: 'usecase', types: ['usecase-beta'], support: SUPPORT.baseline},
  {name: 'venn', types: ['venn-beta'], support: SUPPORT.baseline},
  {
    name: 'wardley',
    types: ['wardley-beta'],
    statements: ($) => [$.wardley_statement],
    topLevelStatements: ($) => [$.wardley_statement],
  },
  {
    name: 'xychart',
    types: ['xychart', 'xychart-beta'],
    header: {orientation: true},
    statements: ($) => [$.xychart_axis_statement, $.xychart_plot_statement],
  },
  {name: 'zenuml', types: ['zenuml'], support: SUPPORT.baseline},
];

const diagramParseOrder = [
  'flow',
  'architecture',
  'class',
  'cynefin',
  'er',
  'event_modeling',
  'gantt',
  'git_graph',
  'info',
  'journey',
  'ishikawa',
  'mindmap',
  'packet',
  'pie',
  'quadrant',
  'radar',
  'requirement',
  'sankey',
  'sequence',
  'state',
  'timeline',
  'tree',
  'wardley',
  'xychart',
];

const diagramSupport = (definition) => definition.support ?? SUPPORT.structured;
const scopedDiagramDefinitions = diagramParseOrder.map((name) =>
  diagramDefinitions.find((definition) => definition.name === name)
);
const baselineDiagramDefinitions = diagramDefinitions.filter((definition) => diagramSupport(definition) === SUPPORT.baseline);
const diagramTypes = diagramDefinitions.flatMap((definition) => definition.types);
const baselineDiagramTypes = baselineDiagramDefinitions.flatMap((definition) => definition.types);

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
    optional(':'),
    $._terminator,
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
    (_) => token(prec(20, typeChoice(definition.types))),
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
  block(seq(opening, '{'), item, seq(optional($.indentation), '}', $._terminator));

const topLevelStatementRules = ($) =>
  scopedDiagramDefinitions.flatMap((definition) => {
    if (!definition.topLevelStatements) return [];

    return definition.topLevelStatements($).map((rule) =>
      definition.indentStatements === false ? rule : bodyItem($, rule)
    );
  });

module.exports = grammar({
  name: 'mermaid',

  extras: ($) => [/[ \t\f]+/],

  word: ($) => $.identifier,

  conflicts: ($) => [
    [$.event_modeling_statement, $.wardley_keyword_statement],
    [$.standalone_flow_node, $.flow_node],
    [$.unknown_statement, $._node_id],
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
        ...topLevelStatementRules($),
        $.unknown_statement,
        $._terminator,
      ),

    diagram: ($) =>
      choice(
        ...scopedDiagramDefinitions.map((definition) => $[diagramRuleName(definition)]),
        $.baseline_diagram,
      ),

    frontmatter: ($) =>
      seq(
        $.frontmatter_delimiter,
        $._terminator,
        optional($.frontmatter_body),
        $.frontmatter_delimiter,
      ),

    frontmatter_delimiter: (_) => '---',

    frontmatter_body: ($) => repeat1(choice($.frontmatter_line, $._terminator)),

    frontmatter_line: ($) => seq(optional($.indentation), $.frontmatter_content),

    frontmatter_content: (_) => token(prec(-1, /[^\n\r]+/)),

    directive: (_) => token(seq('%%{', /[^%]*(%+[^}%][^%]*)*/, '}%%')),

    comment: (_) => token(seq('%%', /[^\n\r]*/)),

    diagram_type: (_) => token(prec(20, typeChoice(diagramTypes))),

    ...diagramRules,

    baseline_diagram: ($) => $.baseline_diagram_header,

    baseline_diagram_header: ($) =>
      seq(
        field('type', alias($.baseline_diagram_type, $.diagram_type)),
        optional(choice(field('direction', $.direction), 'showData')),
        optional(':'),
        $._terminator,
      ),

    baseline_diagram_type: (_) => token(prec(20, typeChoice(baselineDiagramTypes))),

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
        $._terminator,
      )),

    sequence_participant_statement: ($) =>
      seq(
        optional($.sequence_create_keyword),
        $.sequence_participant_keyword,
        field('name', $.sequence_actor),
        optional($.shape_data),
        optional(seq($.sequence_as_keyword, field('alias', $.sequence_message_text))),
        $._terminator,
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
        $._terminator,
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
        $._terminator,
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
        $._terminator,
        repeat(choice(field('text', $.state_note_text), $._terminator)),
        $.state_note_end,
        $._terminator,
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
        $._terminator,
      ),

    end_statement: ($) => terminated($, 'end'),

    class_def_statement: ($) =>
      seq(
        'classDef',
        field('name', $.identifier),
        repeat(seq(',', field('name', $.identifier))),
        optional($.style_list),
        $._terminator,
      ),

    class_statement: ($) =>
      seq(
        'class',
        field('targets', $.identifier_list),
        field('class_name', $.identifier),
        $._terminator,
      ),

    style_statement: ($) =>
      seq(
        'style',
        field('target', $._node_id),
        repeat(seq(',', field('target', $._node_id))),
        optional($.style_list),
        $._terminator,
      ),

    link_style_statement: ($) =>
      seq(
        'linkStyle',
        field('target', choice('default', $.number_list)),
        optional(seq('interpolate', field('interpolation', $.identifier))),
        optional($.style_list),
        $._terminator,
      ),

    click_statement: ($) =>
      seq(
        'click',
        field('target', $._node_id),
        optional(choice($.href_action, $.call_action, field('callback', $.identifier), $.quoted_string)),
        optional($.quoted_string),
        optional(field('link_target', choice('_self', '_blank', '_parent', '_top'))),
        $._terminator,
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
        $._terminator,
      )),

    flow_node_statement: ($) => prec(PREC.flow_statement, seq($.standalone_flow_node, $._terminator)),

    // A node ID alone on its line. It is only a statement inside a flowchart:
    // anywhere else, a single word is an unknown statement.
    _bare_flow_node_statement: ($) =>
      prec(PREC.flow_statement, seq(alias($._bare_flow_node, $.standalone_flow_node), $._terminator)),

    _bare_flow_node: ($) => field('id', $._node_id),

    _node_id: ($) =>
      choice(
        $.identifier,
        alias($._sequence_actor_word, $.identifier),
        alias($._compound_identifier, $.identifier),
        alias($.number, $.identifier),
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

    style_value: (_) => token(prec(PREC.remainder, /[^,\n\r;]+(,[ \t]*[0-9.]+)*/)),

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
        $._terminator,
      ),

    architecture_service_statement: ($) =>
      seq(
        'service',
        field('id', $.identifier),
        optional(choice(field('icon_text', $.quoted_string), field('icon', $.architecture_icon))),
        optional(field('label', $.architecture_title)),
        optional(seq('in', field('parent', $.identifier))),
        $._terminator,
      ),

    architecture_junction_statement: ($) =>
      seq('junction', field('id', $.identifier), optional(seq('in', field('parent', $.identifier))), $._terminator),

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
        $._terminator,
      ),

    architecture_arrow: ($) => choice(
      token(/:?[LRTB]?[<>]?--(?:[^-\n\r;]+-)?[<>]?[LRTB]?:?/),
      seq(':', $.architecture_port, optional('<'), '-', $.architecture_title, '-', optional('>'), $.architecture_port, ':'),
    ),
    architecture_port: (_) => choice('L', 'R', 'T', 'B'),
    architecture_group_marker: (_) => token('{group}'),
    architecture_icon: (_) => token(/\([\w:-]+\)/),
    architecture_title: ($) => seq('[', choice($.quoted_string, alias($._architecture_title_text, $.label_text)), ']'),

    _architecture_title_text: ($) => repeat1(choice($.html_tag, alias($._architecture_title_fragment, $.label_text_fragment))),
    _architecture_title_fragment: (_) => token(prec(PREC.remainder, /[^<\[\]\r\n]+|</)),

    class_note_statement: ($) =>
      seq(
        'note',
        optional(seq('for', field('target', $._class_name))),
        field('text', $.class_note_text),
        $._terminator,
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
        $._terminator,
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
        $._terminator,
      ),

    class_block: ($) =>
      seq(
        $._class_declaration,
        '{',
        repeat(choice($.class_block_member_statement, $.comment, $._terminator)),
        '}',
        $._terminator,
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
        seq(field('domain', $.cynefin_domain), $._terminator),
        seq(field('from', $.cynefin_domain), '-->', field('to', $.cynefin_domain), optional(seq(':', field('label', $.quoted_string))), $._terminator),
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
        $._terminator,
      ),

    er_entity_alias: ($) => seq('[', field('text', choice($.quoted_string, $.label_text)), ']'),

    er_entity_attribute_statement: ($) =>
      seq(
        field('type', $._er_attribute_word),
        optional('?'),
        field('name', $._er_attribute_word),
        optional(field('keys', $.er_attribute_key_list)),
        optional(field('comment', $.quoted_string)),
        $._terminator,
      ),

    // Types and names can hold brackets, as in `string[]` and `varchar(5)`.
    _er_attribute_word: ($) =>
      choice($.identifier, alias($._er_attribute_compound_word, $.identifier), $.class_literal_name),

    er_attribute_key_list: ($) => seq($.er_attribute_key, repeat(seq(',', $.er_attribute_key))),

    er_attribute_key: (_) => choice('PK', 'FK', 'UK'),

    event_modeling_statement: ($) =>
      lineRemainderStatement($, choice('entity', 'data', 'note', 'gwt', 'tf', 'timeframe', 'rf', 'resetframe')),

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
        seq('commit', repeat(choice($.git_option, $.quoted_string)), $._terminator),
        seq('branch', field('name', choice($.identifier, $.quoted_string)), optional($.git_option), $._terminator),
        seq('merge', field('branch', choice($.identifier, $.quoted_string)), repeat($.git_option), $._terminator),
        seq(choice('checkout', 'switch'), field('branch', choice($.identifier, $.quoted_string)), $._terminator),
        seq('cherry-pick', repeat($.git_option), $._terminator),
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
        $._terminator,
      ),

    journey_task_label: ($) => repeat1($.identifier),

    mindmap_statement: ($) =>
      choice(
        $.mindmap_node_statement,
        $.mindmap_icon_statement,
      ),

    mindmap_node_statement: ($) =>
      seq(
        optional($.mindmap_root_keyword),
        field('label', choice(
          $.mindmap_circle_label,
          $.mindmap_square_label,
          $.mindmap_round_label,
          $.mindmap_plain_label,
        )),
        $._terminator,
      ),

    mindmap_root_keyword: (_) => token(prec(2, 'root')),

    mindmap_circle_label: ($) => seq('((' , field('text', optional($.mindmap_label)), '))'),

    mindmap_square_label: ($) => bracketLabel($, $.mindmap_label),

    mindmap_round_label: ($) => seq('(', field('text', optional($.mindmap_label)), ')'),

    mindmap_plain_label: ($) => $.mindmap_label,

    mindmap_label: ($) => repeat1(choice($.html_tag, $.mindmap_label_fragment)),

    mindmap_label_fragment: (_) => token(prec(1, /[^<\[\]\(\)\n\r;]+|</)),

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

    packet_statement: ($) =>
      terminated(
        $,
        field('range', choice(seq($.number, optional(seq('-', $.number))), seq('+', $.number))),
        ':',
        field('label', $.quoted_string),
      ),

    pie_statement: ($) =>
      choice(
        seq('showData', $._terminator),
        seq(field('label', $.quoted_string), ':', field('value', $.number), $._terminator),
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
        ':',
        '[',
        field('x', $.number),
        ',',
        field('y', $.number),
        ']',
        $._terminator,
      ),

    quadrant_point_label: ($) => repeat1($.identifier),

    quadrant_axis_text: (_) => token(prec(PREC.remainder, /[^ \t\f\n\r;\[\],:-][^-\n\r;\[\],:]*/)),

    quadrant_text: (_) => token(prec(PREC.remainder, /[^ \t\f\n\r;\[\],:][^\n\r;\[\],:]*/)),

    radar_statement: ($) =>
      choice(
        seq('axis', $.radar_axis, repeat(seq(',', $.radar_axis)), $._terminator),
        seq('curve', $.radar_curve, repeat(seq(',', $.radar_curve)), $._terminator),
        seq($.radar_option, repeat(seq(',', $.radar_option)), $._terminator),
      ),

    radar_axis: ($) => seq(field('name', $.identifier), optional(field('label', $.square_label))),

    radar_curve: ($) => seq(field('name', $.identifier), optional(field('label', $.square_label)), $.brace_text),

    radar_option: ($) =>
      seq(
        field('name', $.radar_option_name),
        field('value', choice($.boolean, $.number, 'circle', 'polygon')),
      ),

    radar_option_name: (_) => choice('showLegend', 'ticks', 'max', 'min', 'graticule'),

    requirement_statement: ($) =>
      choice(
        $.requirement_block,
        $.requirement_relationship_statement,
      ),

    requirement_block: ($) =>
      seq(
        field('kind', $.requirement_kind),
        field('name', $.identifier),
        '{',
        $._terminator,
        repeat(choice(bodyItem($, $.requirement_property_statement), $.comment, $._terminator)),
        bodyItem($, '}'),
        $._terminator,
      ),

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
        $._terminator,
      ),

    requirement_property_name: (_) =>
      choice('id', 'text', 'risk', 'verifymethod', 'type', 'docRef'),

    requirement_id: (_) => token(/[0-9]+(?:\.[0-9]+)*/),

    requirement_property_value: (_) => token(prec(PREC.remainder, /[^ \t\f\n\r;][^\n\r;]*/)),

    requirement_relationship_statement: ($) =>
      seq(
        field('source', $.identifier),
        field('operator', $.requirement_relationship_operator),
        field('relationship', $.requirement_relationship_type),
        field('operator', $.requirement_relationship_operator),
        field('target', $.identifier),
        $._terminator,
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
      seq(
        optional(field('time', $.timeline_time)),
        ':',
        field('text', optional($.timeline_text)),
        $._terminator,
      ),

    timeline_time: (_) => token(/[0-9]+(?:\s+[A-Za-z]+)?/),

    timeline_text: ($) => repeat1(choice($.html_tag, $.timeline_text_fragment)),

    timeline_text_fragment: (_) => token(prec(PREC.remainder, /[^<\n\r;]+|</)),

    tree_statement: ($) => $.tree_item_statement,

    tree_item_statement: ($) =>
      prec(-1, seq(
        optional(field('indent', $.indentation)),
        field('name', $.quoted_string),
        repeat(choice($.class_annotation, $.tree_icon_annotation, $.tree_description_annotation)),
        optional(seq(choice(':', ','), field('value', $.number), optional($.class_annotation))),
        $._terminator,
      )),

    tree_icon_annotation: (_) => token(seq('icon(', /[\w-]*/, ')')),
    tree_description_annotation: (_) => token(seq('##', /[^\n\r]*/)),
    bare_tree_name: (_) => token(prec(PREC.remainder, /[^ \t\n\r"'#:,{][^\n\r:,{]*/)),

    wardley_statement: ($) =>
      choice(
        $.wardley_keyword_statement,
        $.wardley_edge_statement,
      ),

    wardley_keyword_statement: ($) =>
      seq(
        field(
          'keyword',
          choice(
            'size',
            'evolution',
            'anchor',
            'component',
            'label',
            'evolve',
            'pipeline',
            'note',
            'annotations',
            'annotation',
            'accelerator',
            'deaccelerator',
          ),
        ),
        optional($._line_remainder),
        $._terminator,
      ),

    wardley_edge_statement: ($) =>
      prec(PREC.flow_statement, seq(
        field('source', $.identifier),
        field('operator', $.wardley_arrow),
        field('target', $.identifier),
        optional($._line_remainder),
        $._terminator,
      )),

    wardley_arrow: (_) => choice('->', '-->'),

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

    argument_list: ($) => seq('(', optional(token(/[^)\n\r]*/)), ')'),

    brace_text: ($) => seq('{', optional(token(/[^}\n\r]*/)), '}'),

    _multiline_brace_text: (_) => seq('{', optional(token(/[^}]+/)), '}'),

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

    _terminator: (_) => choice(/\r?\n/, ';'),
  },
});
