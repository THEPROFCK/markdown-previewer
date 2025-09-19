import React, { useState } from 'react';
import './App.css';

const MarkdownPreviewer = () => {
  const [markdown, setMarkdown] = useState(`# Welcome to my React Markdown Previewer!

## This is a sub-heading...
### And here's some other cool stuff:

Heres some code, \`<div></div>\`, between 2 backticks.

\`\`\`
// this is multi-line code:

function anotherExample(firstLine, lastLine) {
  if (firstLine == '\`\`\`' && lastLine == '\`\`\`') {
    return multiLineCode;
  }
}
\`\`\`

You can also make text **bold**... whoa!
Or _italic_.
Or... wait for it... **_both!_**
And feel free to go crazy ~~crossing stuff out~~.

There's also [links](https://www.freecodecamp.org), and
> Block Quotes!

And if you want to get really crazy, even tables:

Wild Header | Crazy Header | Another Header?
------------ | ------------- | -------------
Your content can | be here, and it | can be here....
And here. | Okay. | I think we get it.

- And of course there are lists.
  - Some are bulleted.
     - With different indentation levels.
        - That look like this.


1. And there are numbered lists too.
1. Use just 1s if you want!
1. And last but not least, let's not forget embedded images:
`);

  // Simple markdown parser
  const parseMarkdown = (text) => {
    let html = text;

    // Headers (must be first to avoid conflicts)
    html = html.replace(/^### (.*$)/gm, '<h3>$1</h3>');
    html = html.replace(/^## (.*$)/gm, '<h2>$1</h2>');
    html = html.replace(/^# (.*$)/gm, '<h1>$1</h1>');

    // Code blocks (must be before inline code)
    html = html.replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>');

    // Inline code
    html = html.replace(/`([^`]+)`/g, '<code>$1</code>');

    // Bold and italic (order matters)
    html = html.replace(/\*\*\*(.*?)\*\*\*/g, '<strong><em>$1</em></strong>');
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
    html = html.replace(/_(.*?)_/g, '<em>$1</em>');

    // Strikethrough
    html = html.replace(/~~(.*?)~~/g, '<del>$1</del>');

    // Links
    html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank">$1</a>');

    // Images
    html = html.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img alt="$1" src="$2" />');

    // Block quotes
    html = html.replace(/^> (.*)$/gm, '<blockquote>$1</blockquote>');

    // Tables
    html = html.replace(/\|(.+)\|/g, (match, content) => {
      const cells = content.split('|').map(cell => cell.trim());
      return '<tr>' + cells.map(cell => `<td>${cell}</td>`).join('') + '</tr>';
    });
    html = html.replace(/(<tr>.*<\/tr>)/gs, '<table>$1</table>');
    html = html.replace(/\s*-+\s*\|\s*-+.*$/gm, ''); // Remove separator rows

    // Lists (numbered and bulleted)
    const lines = html.split('\n');
    const processed = [];
    let inOrderedList = false;
    let inUnorderedList = false;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const orderedMatch = line.match(/^\d+\.\s(.*)$/);
      const unorderedMatch = line.match(/^[-*+]\s(.*)$/) || line.match(/^\s+[-*+]\s(.*)$/);

      if (orderedMatch) {
        if (!inOrderedList) {
          processed.push('<ol>');
          inOrderedList = true;
        }
        if (inUnorderedList) {
          processed.push('</ul>');
          inUnorderedList = false;
        }
        processed.push(`<li>${orderedMatch[1]}</li>`);
      } else if (unorderedMatch) {
        if (!inUnorderedList) {
          processed.push('<ul>');
          inUnorderedList = true;
        }
        if (inOrderedList) {
          processed.push('</ol>');
          inOrderedList = false;
        }
        const indent = line.search(/\S/);
        const content = unorderedMatch[1];
        processed.push(`<li style="margin-left: ${Math.max(0, indent - 2) * 20}px">${content}</li>`);
      } else {
        if (inOrderedList) {
          processed.push('</ol>');
          inOrderedList = false;
        }
        if (inUnorderedList) {
          processed.push('</ul>');
          inUnorderedList = false;
        }
        processed.push(line);
      }
    }

    if (inOrderedList) processed.push('</ol>');
    if (inUnorderedList) processed.push('</ul>');

    html = processed.join('\n');

    // Line breaks
    html = html.replace(/\n\n/g, '</p><p>');
    html = html.replace(/\n/g, '<br>');
    html = '<p>' + html + '</p>';

    // Clean up empty paragraphs and fix block elements
    html = html.replace(/<p><\/p>/g, '');
    html = html.replace(/<p>(<h[1-6]>.*<\/h[1-6]>)<\/p>/g, '$1');
    html = html.replace(/<p>(<blockquote>.*<\/blockquote>)<\/p>/g, '$1');
    html = html.replace(/<p>(<pre><code>[\s\S]*?<\/code><\/pre>)<\/p>/g, '$1');
    html = html.replace(/<p>(<table>[\s\S]*?<\/table>)<\/p>/g, '$1');
    html = html.replace(/<p>(<[ou]l>[\s\S]*?<\/[ou]l>)<\/p>/g, '$1');

    return html;
  };

  return (
    <div className="app-container">
      <div className="panel">
        <div className="panel-header" id="editor-header">
          Editor
        </div>
        <textarea
          id="editor"
          className="editor"
          value={markdown}
          onChange={(e) => setMarkdown(e.target.value)}
          placeholder="Enter your markdown here..."
        />
      </div>
      
      <div className="panel">
        <div className="panel-header" id="preview-header">
          Preview
        </div>
        <div
          id="preview"
          className="preview"
          dangerouslySetInnerHTML={{ 
            __html: parseMarkdown(markdown)
          }}
        />
      </div>
    </div>
  );
};

export default MarkdownPreviewer;