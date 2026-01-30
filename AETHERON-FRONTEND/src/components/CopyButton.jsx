import React, { useState } from 'react';
import './CopyButton.css';

/**
 * CopyButton Component - Provides easy copy functionality for admin users
 * Especially useful for copying JSON structures, course details, etc.
 */
const CopyButton = ({ text, label = "Copy", className = "" }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      // Fallback method
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (e) {
        console.error('Failed to copy:', e);
      }
      document.body.removeChild(textArea);
    }
  };

  return (
    <button
      onClick={handleCopy}
      className={`copy-button ${copied ? 'copied' : ''} ${className}`}
      title={copied ? 'Copied!' : 'Click to copy'}
    >
      {copied ? (
        <>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path d="M20 6L9 17L4 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Copied!
        </>
      ) : (
        <>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <rect x="9" y="9" width="13" height="13" rx="2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M5 15H4C2.89543 15 2 14.1046 2 13V4C2 2.89543 2.89543 2 4 2H13C14.1046 2 15 2.89543 15 4V5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          {label}
        </>
      )}
    </button>
  );
};

/**
 * CopyableJSON Component - Displays JSON with a copy button
 * Perfect for course structures, syllabus data, etc.
 */
export const CopyableJSON = ({ data, label = "JSON Data", className = "" }) => {
  const jsonString = typeof data === 'string' ? data : JSON.stringify(data, null, 2);

  return (
    <div className={`copyable-json-container ${className}`}>
      <div className="copyable-json-header">
        <span className="json-label">{label}</span>
        <CopyButton text={jsonString} label="Copy JSON" />
      </div>
      <pre className="copyable-json-content admin-editable">
        <code>{jsonString}</code>
      </pre>
    </div>
  );
};

/**
 * CopyableText Component - Displays text with a copy button
 */
export const CopyableText = ({ text, label = "Text", className = "" }) => {
  return (
    <div className={`copyable-text-container ${className}`}>
      <div className="copyable-text-header">
        <span className="text-label">{label}</span>
        <CopyButton text={text} label="Copy" />
      </div>
      <div className="copyable-text-content admin-editable">
        {text}
      </div>
    </div>
  );
};

export default CopyButton;
