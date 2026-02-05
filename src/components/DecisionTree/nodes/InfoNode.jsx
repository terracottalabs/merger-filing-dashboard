import React from 'react';
import { Handle, Position } from '@xyflow/react';

function InfoNode({ data, selected }) {
  const isDimmed = data?.isDimmed;
  const isHighlighted = data?.isHighlighted;

  return (
    <div className={`decision-node info-node ${selected ? 'selected' : ''} ${isDimmed ? 'dimmed' : ''} ${isHighlighted ? 'highlighted' : ''}`}>
      <Handle type="target" position={Position.Top} />
      <div className="node-header">
        <span className="node-icon">i</span>
        <span className="node-title">{data.label}</span>
      </div>
      {data.description && (
        <div className="node-description">{data.description}</div>
      )}
      {data.thresholds && (
        <div className="node-thresholds">
          {data.thresholds.map((t, i) => (
            <div key={i} className="threshold-row">
              <span className="threshold-condition">{t.condition}</span>
              <span className="threshold-arrow">→</span>
              <span className="threshold-requirement">{t.requirement}</span>
            </div>
          ))}
        </div>
      )}
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}

export default InfoNode;
