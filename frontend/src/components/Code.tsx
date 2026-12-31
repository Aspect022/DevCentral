import { Highlight, themes } from "prism-react-renderer";

export const LANGUAGES = ["bash", "c", "cpp", "css", "go", "graphql", "html", "java", "javascript", "json", "jsx", "kotlin", "markdown", "python", "ruby", "rust", "sql", "swift", "tsx", "typescript", "yaml", "text"];

export function Code({ code, language }: { code: string; language: string }) {
  return (
    <Highlight code={code} language={language === "html" ? "markup" : language} theme={themes.oneLight}>
      {({ tokens, getLineProps, getTokenProps }) => (
        <pre className="code" tabIndex={0}><code>{tokens.map((line, i) => (
          <span key={i} {...getLineProps({ line })}>{line.map((token, j) => <span key={j} {...getTokenProps({ token })} />)}{"\n"}</span>
        ))}</code></pre>
      )}
    </Highlight>
  );
}
