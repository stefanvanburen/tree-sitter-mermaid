((comment) @injection.content
  (#set! injection.language "comment"))

((frontmatter
  (frontmatter_body) @injection.content)
  (#set! injection.language "yaml")
  (#set! injection.include-children))
