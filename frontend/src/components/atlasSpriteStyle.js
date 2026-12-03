// Keep sprite proportions while allowing wide gestures to use their own crop.
export default function atlasSpriteStyle(name, appearance, cell) {
  const columns = appearance.columns || 4;
  const rows = appearance.rows || 3;
  const [offsetX, offsetY] = appearance.offsets?.[name] || [0, 0];
  const crop = appearance.crops?.[name];
  let widthScale = appearance.widthScale || 1;
  let backgroundSize = columns * 100 + "% " + rows * 100 + "%";
  let backgroundPosition = cell[0] / (columns - 1) * 100 + "% " + cell[1] / (rows - 1) * 100 + "%";
  if (crop) {
    const [left, top, width, height] = crop.rect;
    const [imageWidth, imageHeight] = appearance.dimensions;
    widthScale = (width / height) / (2 / 3);
    backgroundSize = imageWidth / width * 100 + "% " + imageHeight / height * 100 + "%";
    backgroundPosition = left / (imageWidth - width) * 100 + "% " + top / (imageHeight - height) * 100 + "%";
  }
  return {
    transform: "scale(" + appearance.zoom + ") scaleX(" + widthScale + ") translate(" + offsetX + "%, " + offsetY + "%)",
    backgroundImage: 'url("' + appearance.image + '")',
    backgroundSize, backgroundPosition,
    clipPath: crop?.clipPath || appearance.clipPaths?.[name],
  };
}
