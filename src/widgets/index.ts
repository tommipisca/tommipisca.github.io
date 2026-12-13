type Widget = (typeof import("./papersieve/Widget.astro"))["default"];

const widgets = import.meta.glob<{ default: Widget }>("./*/Widget.astro", { eager: true });

// Loaded for their effect: the colors of every project.
import.meta.glob("./*/theme.css", { eager: true });

/** The widget of a project. A project without one stops the build. */
export function widgetFor(id: string): Widget {
  const widget = widgets[`./${id}/Widget.astro`];
  if (!widget) {
    throw new Error(`Project "${id}" has no widget: add src/widgets/${id}/Widget.astro`);
  }
  return widget.default;
}
