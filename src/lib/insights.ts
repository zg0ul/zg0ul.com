type Insights = (name: string, props?: Record<string, string | number>) => void;

declare global {
  interface Window {
    insights?: Insights;
  }
}

/** Records a named result, such as a sent message. Does nothing until the script has loaded. */
export const insights: Insights = (name, props) =>
  window.insights?.(name, props);
