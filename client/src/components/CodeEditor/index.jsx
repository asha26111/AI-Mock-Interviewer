import Editor from '@monaco-editor/react';

function CodeEditor({ value, onChange, language = 'javascript', readOnly = false }) {
  return (
    <div
      style={{
        border: '1px solid var(--border-strong)',
        borderRadius: '10px',
        overflow: 'hidden',
        background: '#1e1e1e',
      }}
    >
      <Editor
        height="260px"
        language={language}
        theme="vs-dark"
        value={value}
        onChange={(val) => onChange && onChange(val ?? '')}
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          lineNumbers: 'on',
          scrollBeyondLastLine: false,
          automaticLayout: true,
          readOnly,
          tabSize: 2,
        }}
      />
    </div>
  );
}

export default CodeEditor;
