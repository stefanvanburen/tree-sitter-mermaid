; Anything in a diagram from Mermaid's docs that the grammar does not cover

(ERROR) @error

(MISSING) @missing

(unknown_statement) @unknown

; A diagram ends early at a line that only another diagram type allows
(source_file
  (diagram)
  (_) @outside)
