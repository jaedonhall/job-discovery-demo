export function initTextAreaAutosize(field) {
  const resize = () => {
    field.style.height = "auto";
    field.style.height = `${field.scrollHeight}px`;
  };

  field.addEventListener("input", resize);
  resize();
}
