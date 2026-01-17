
import React, { useEffect } from 'react';

interface MathDisplayProps {
  formula: string;
  display?: boolean;
}

const MathDisplay: React.FC<MathDisplayProps> = ({ formula, display = false }) => {
  useEffect(() => {
    // Fix: Access MathJax safely via window type casting to avoid property existence error
    const mathJax = (window as any).MathJax;
    if (mathJax && mathJax.typeset) {
      mathJax.typeset();
    }
  }, [formula]);

  return (
    <span className={display ? "block my-4 text-center text-lg" : ""}>
      {display ? `\\[ ${formula} \\]` : `$${formula}$`}
    </span>
  );
};

export default MathDisplay;
