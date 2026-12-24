# Blocks

Renders Optimo and Live blocks in input order using the supplied
`componentsToRender` registry. Blocks without a matching renderer are skipped.
Renderers receive the block's position, type, preceding input block type and group
metadata, followed by the fields of the block's model.

Blocks add no surrounding markup unless `simorghMetadata.clear` is set, in which
case a `div` clears preceding floats. Leave clearance unset for inline content.
