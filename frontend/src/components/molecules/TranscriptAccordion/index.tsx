/**
 * Mirror AI — TranscriptAccordion (M8)
 * Implements: Component Library §M8
 */

import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import styles from './TranscriptAccordion.module.css';

export interface Highlight {
  id: string;
  type: 'filler' | 'pause' | 'repeated';
  start: number; // char index
  end: number;   // char index
}

export interface TranscriptAccordionProps {
  text: string;
  highlights?: Highlight[];
  className?: string;
}

export default function TranscriptAccordion({
  text,
  highlights = [],
  className = '',
}: TranscriptAccordionProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  // A simple function to render text with highlights.
  // In a robust implementation, this would sort highlights, check for overlaps,
  // and split the string into highlighted and unhighlighted segments.
  const renderHighlightedText = () => {
    if (!highlights || highlights.length === 0) return <>{text}</>;

    // Basic non-overlapping highlight implementation
    const sorted = [...highlights].sort((a, b) => a.start - b.start);
    const elements: React.ReactNode[] = [];
    let lastIndex = 0;

    sorted.forEach((h) => {
      // Add text before highlight
      if (h.start > lastIndex) {
        elements.push(text.slice(lastIndex, h.start));
      }
      
      // Add highlighted text
      const segmentText = text.slice(h.start, h.end);
      elements.push(
        <mark key={h.id} className={`${styles.highlight} ${styles[h.type]}`}>
          {segmentText}
        </mark>
      );
      
      lastIndex = h.end;
    });

    // Add remaining text
    if (lastIndex < text.length) {
      elements.push(text.slice(lastIndex));
    }

    return <>{elements}</>;
  };

  return (
    <div className={`${styles.accordion} ${isExpanded ? styles.expanded : ''} ${className}`}>
      <button 
        className={styles.header}
        onClick={() => setIsExpanded(!isExpanded)}
        aria-expanded={isExpanded}
      >
        <span className={styles.title}>Transcript</span>
        <div className={styles.controls}>
          {highlights.length > 0 && (
            <span className={styles.badge}>{highlights.length} flags</span>
          )}
          {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </div>
      </button>
      
      {isExpanded && (
        <div className={styles.body}>
          <p className={styles.text}>{renderHighlightedText()}</p>
        </div>
      )}
    </div>
  );
}
