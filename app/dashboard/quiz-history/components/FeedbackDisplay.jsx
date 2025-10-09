import ReactMarkdown from 'react-markdown';
import React from 'react';
import { isValidElement } from 'react';

const FeedbackDisplay = ({ markdown }) => {
  return (
    <div className="prose max-w-none prose-h2:text-xl prose-h3:text-lg prose-h2:border-b prose-h2:pb-2 prose-h3:mt-4 prose-ul:list-disc prose-ul:pl-5 text-gray-700">
      <ReactMarkdown
        components={{
          // Custom renderers for ShadCN UI aesthetics
          h2: ({ node, ...props }) => (
            <h2 className="text-2xl font-bold tracking-tight text-gray-900 mt-6 mb-3 border-b pb-2" {...props} />
          ),
          h3: ({ node, ...props }) => (
            <h3 className="text-xl font-semibold text-primary mt-4 mb-2" {...props} />
          ),
          p: ({ node, children, ...props }) => {
            // FIX for Hydration Error: Check if the paragraph node contains exactly one child, 
            // and that child is a 'code' element. 
            // The 'code' element in the markdown AST corresponds to a block code fence, 
            // which our custom 'code' renderer turns into a <pre> block.
            const isCodeBlock = 
                node.children.length === 1 &&
                node.children[0].type === 'element' &&
                node.children[0].tagName === 'code';

            if (isCodeBlock) {
                // If the content is ONLY a code block, return a neutral div instead of <p>.
                // This resolves the illegal <p><pre> nesting.
                return <div className="mb-4 leading-relaxed" {...props}>{children}</div>;
            }

            // Otherwise, render a standard paragraph
            return (
              <p className="mb-4 leading-relaxed" {...props}>{children}</p>
            );
          },
          li: ({ node, ...props }) => (
            // Keep li simple. React-markdown will handle the children structure.
            <li className="mb-2" {...props} />
          ),
          code: ({ node, inline, ...props }) => {
            if (inline) {
              return (
                <code className="px-1 py-0.5 rounded-md bg-gray-200 font-mono text-sm text-red-600" {...props} />
              );
            }
            // For block code, return the <pre> tag itself, which is a block-level element.
            return (
              <pre className="p-4 rounded-lg bg-gray-800 text-white overflow-x-auto text-sm">
                <code {...props} />
              </pre>
            );
          },
        }}
      >
        {markdown}
      </ReactMarkdown>
    </div>
  );
};

export default FeedbackDisplay;